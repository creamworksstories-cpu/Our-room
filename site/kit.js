// 搭东西的积木盒。每样家具都用这里的形状拼出来。
// 这里只算形状，不依赖 3D 引擎，所以检查工具也能用它量尺寸。
//
// 坐标：x 左右、y 上下、z 前后（z 越大越靠前）。1 = 一格。
// 位置 [x, y, z] 指形状底部的中心，所以 y = 0 就是贴着地面。

import palette from '../room/palette.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function hex(color) {
  const h = palette[color] ?? color;
  if (typeof h !== 'string' || !/^#[0-9a-f]{6}$/i.test(h)) {
    throw new Error(`没有「${color}」这个颜色。用 room/palette.js 里的名字，或写成 #rrggbb`);
  }
  return h;
}

const rgb = (color) => {
  const n = parseInt(hex(color).slice(1), 16);
  return [toLinear((n >> 16) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
};

// 先左右歪(z)，再前后倒(x)，最后转身(y)
function rotator(tilt) {
  if (!tilt) return (p) => p;
  const [cx, cy, cz] = tilt.map((d) => Math.cos(d * DEG));
  const [sx, sy, sz] = tilt.map((d) => Math.sin(d * DEG));
  return ([x, y, z]) => {
    [x, y] = [x * cz - y * sz, x * sz + y * cz];
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    return [x, y, z];
  };
}

const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

class Buf {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.line = []; this.idx = []; }
}

export class Kit {
  constructor() {
    this.groups = {};   // solid 普通、glow 一直发光、lamp 晚上才发光、glass 半透明
    this.parts = {};    // 会动的部分
    this.pictures = []; // 平面图画
    this.lights = [];
  }

  // ---- 内部：把一个形状放进去 ----
  add(color, shape, at, o = {}, size = null) {
    const kind = o.glow ? 'glow' : o.lamp ? 'lamp' : o.glass ? 'glass' : 'solid';
    const b = (this.groups[kind] ??= new Buf());
    const c = rgb(color);
    const rot = rotator(o.tilt);
    const lift = size ? size[1] / 2 : 0;
    const base = b.pos.length / 3;
    const pos = shape.pos.map((p) => {
      const q = rot(o.warp ? o.warp(p) : p);
      return [q[0] + at[0], q[1] + at[1] + lift, q[2] + at[2]];
    });
    const nor = shape.nor.map((n) => norm(rot(n)));
    const line = (shape.line ?? shape.nor).map((n) => norm(rot(n)));
    let lo = Infinity;
    let hi = -Infinity;
    for (const p of pos) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    const dark = kind === 'glow' ? 0 : o.shade ?? 0.14; // 底部稍暗，看起来更立体
    pos.forEach((p, i) => {
      const k = 1 - dark * (1 - (hi - lo > 0.02 ? (p[1] - lo) / (hi - lo) : 1));
      b.pos.push(...p);
      b.nor.push(...nor[i]);
      const w = o.line === false ? 0 : 1;
      b.line.push(line[i][0] * w, line[i][1] * w, line[i][2] * w);
      b.col.push(c[0] * k, c[1] * k, c[2] * k);
    });
    for (let i = 0; i < shape.idx.length; i += 3) {
      const [i0, i1, i2] = [shape.idx[i], shape.idx[i + 1], shape.idx[i + 2]];
      const [p0, p1, p2] = [pos[i0], pos[i1], pos[i2]];
      const u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      const v = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (Math.hypot(...n) < 1e-9) continue;
      const m = [0, 1, 2].map((a) => nor[i0][a] + nor[i1][a] + nor[i2][a]);
      const flip = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0;
      b.idx.push(base + i0, base + (flip ? i2 : i1), base + (flip ? i1 : i2));
    }
    return this;
  }

  // 方块。round 圆角大小；taper 顶部缩小到几倍 [左右, 前后]
  box(color, [w, h, d], at = [0, 0, 0], o = {}) {
    const r = clamp(o.round ?? 0.04, 0.001, Math.min(w, h, d) * 0.48);
    const [X, Y, Z] = [w / 2, h / 2, d / 2];
    const [tx, tz] = o.taper ?? [1, 1];
    const pos = [];
    const nor = [];
    const id = (sx, sy, sz, a) => (((sx + 1) / 2) * 4 + ((sy + 1) / 2) * 2 + (sz + 1) / 2) * 3 + a;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const kx = sy > 0 ? tx : 1;
      const kz = sy > 0 ? tz : 1;
      pos.push(
        [sx * X * kx, sy * (Y - r), sz * (Z - r) * kz],
        [sx * (X - r) * kx, sy * Y, sz * (Z - r) * kz],
        [sx * (X - r) * kx, sy * (Y - r), sz * Z * kz],
      );
      nor.push([sx, 0, 0], [0, sy, 0], [0, 0, sz]);
    }
    const idx = [];
    const quad = (a, b, c, e) => idx.push(a, b, c, a, c, e);
    const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const s of [-1, 1]) {
      quad(...S.map(([a, b]) => id(s, a, b, 0)));
      quad(...S.map(([a, b]) => id(a, s, b, 1)));
      quad(...S.map(([a, b]) => id(a, b, s, 2)));
      for (const u of [-1, 1]) {
        quad(id(s, u, -1, 0), id(s, u, 1, 0), id(s, u, 1, 1), id(s, u, -1, 1));
        quad(id(s, -1, u, 0), id(s, 1, u, 0), id(s, 1, u, 2), id(s, -1, u, 2));
        quad(id(-1, s, u, 1), id(1, s, u, 1), id(1, s, u, 2), id(-1, s, u, 2));
        for (const v of [-1, 1]) idx.push(id(s, u, v, 0), id(s, u, v, 1), id(s, u, v, 2));
      }
    }
    return this.add(color, { pos, nor, idx }, at, o, [w, h, d]);
  }

  // 圆柱或圆锥：[底半径, 顶半径, 高]
  tube(color, [r0, r1, h], at = [0, 0, 0], o = {}) {
    const b = Math.min(o.round ?? 0.025, h * 0.45);
    const b0 = Math.min(b, r0 * 0.6);
    const b1 = Math.min(b, r1 * 0.6);
    const l = Math.hypot(h, r0 - r1) || 1;
    const side = [h / l, (r0 - r1) / l];
    const rows = [
      [0, -h / 2, 0, -1], [Math.max(0, r0 - b0), -h / 2, 0, -1], [r0, -h / 2 + b0, ...side],
      [r1, h / 2 - b1, ...side], [Math.max(0, r1 - b1), h / 2, 0, 1], [0, h / 2, 0, 1],
    ];
    return this.add(color, spin(rows, o.sides ?? 20), at, o, [0, h, 0]);
  }

  // 旋转体：给一串 [半径, 高度]，从下到上，转一圈。做花瓶、灯罩、碗
  lathe(color, points, at = [0, 0, 0], o = {}) {
    const rows = [];
    const seg = points.slice(1).map((p, i) => {
      const [dr, dy] = [p[0] - points[i][0], p[1] - points[i][1]];
      const l = Math.hypot(dr, dy) || 1;
      return [dy / l, -dr / l];
    });
    const mean = (a, b) => { const x = a[0] + b[0]; const y = a[1] + b[1]; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    points.forEach(([r, y], i) => {
      const a = seg[i - 1] ?? seg[i];
      const b = seg[i] ?? seg[i - 1];
      const m = mean(a, b);
      if (a[0] * b[0] + a[1] * b[1] > 0.6) rows.push([r, y, ...m, ...m]);
      else rows.push([r, y, ...a, ...m], [r, y, ...b, ...m]);
    });
    return this.add(color, spin(rows, o.sides ?? 20), at, o);
  }

  // 椭球：[宽, 高, 深]
  ball(color, [w, h, d], at = [0, 0, 0], o = {}) {
    const lat = o.detail ? 18 : 10;
    const lon = o.detail ? 30 : 16;
    const pos = [];
    const nor = [];
    const idx = [];
    for (let i = 0; i <= lat; i++) {
      const v = (i / lat - 0.5) * Math.PI;
      for (let j = 0; j <= lon; j++) {
        const u = (j / lon) * Math.PI * 2;
        const p = [Math.cos(v) * Math.sin(u), Math.sin(v), Math.cos(v) * Math.cos(u)];
        pos.push([(p[0] * w) / 2, (p[1] * h) / 2, (p[2] * d) / 2]);
        nor.push([p[0] / w, p[1] / h, p[2] / d]);
        if (i < lat && j < lon) {
          const a = i * (lon + 1) + j;
          idx.push(a, a + 1, a + lon + 2, a, a + lon + 2, a + lon + 1);
        }
      }
    }
    return this.add(color, { pos, nor, idx }, at, o, [w, h, d]);
  }

  // 圆环，平放：[圈半径, 粗细半径]。竖起来用 tilt: [90, 0, 0]
  ring(color, [R, r], at = [0, 0, 0], o = {}) {
    const pos = [];
    const nor = [];
    const idx = [];
    const [m, n] = [24, 8];
    const arc = (o.arc ?? 360) * DEG;
    for (let i = 0; i <= m; i++) {
      const u = (i / m) * arc;
      for (let j = 0; j <= n; j++) {
        const v = (j / n) * Math.PI * 2;
        nor.push([Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)]);
        pos.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]);
        if (i < m && j < n) {
          const a = i * (n + 1) + j;
          idx.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1);
        }
      }
    }
    return this.add(color, { pos, nor, idx }, at, o, [0, 2 * r, 0]);
  }

  // 从一点到另一点的圆棍：桌脚、树枝、电线
  bar(color, from, to, r = 0.04, o = {}) {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const len = Math.hypot(...d) || 1e-6;
    const y = norm(d);
    const x = norm(Math.abs(y[1]) > 0.9 ? [1, 0, 0].map((v, i) => v - y[0] * y[i]) : [y[2], 0, -y[0]]);
    const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const rows = [];
    const r1 = o.end ?? r; // 末端可以更细
    for (let i = 0; i <= 3; i++) { const a = (-90 + i * 30) * DEG; rows.push([r * Math.cos(a), r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    for (let i = 0; i <= 3; i++) { const a = i * 30 * DEG; rows.push([r1 * Math.cos(a), len + r1 * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    const s = spin(rows, o.sides ?? 10);
    const map = (p) => [0, 1, 2].map((i) => x[i] * p[0] + y[i] * p[1] + z[i] * p[2]);
    return this.add(color, { pos: s.pos.map(map), nor: s.nor.map(map), idx: s.idx }, from, { ...o, tilt: undefined });
  }

  // 平面形状：给一圈 [x, y] 点，做成有厚度的板。做叶子、星星、立牌
  flat(color, points, thick = 0.04, at = [0, 0, 0], o = {}) {
    let area = 0;
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const pts = area < 0 ? [...points].reverse() : points;
    const n = pts.length;
    const pos = [];
    const nor = [];
    const line = [];
    const idx = [];
    const edge = pts.map((p, i) => { const q = pts[(i + 1) % n]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; });
    const out = pts.map((_, i) => { const a = edge[(i + n - 1) % n]; const b = edge[i]; const x = a[0] + b[0]; const y = a[1] + b[1]; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
    for (const s of [1, -1]) {
      const base = pos.length;
      pts.forEach((p, i) => { pos.push([p[0], p[1], (s * thick) / 2]); nor.push([0, 0, s]); line.push([out[i][0], out[i][1], s * 0.4]); });
      for (const t of earcut(pts)) idx.push(base + t[0], base + t[1], base + t[2]);
    }
    pts.forEach((p, i) => {
      const j = (i + 1) % n;
      const base = pos.length;
      for (const [k, s] of [[i, 1], [i, -1], [j, 1], [j, -1]]) {
        pos.push([pts[k][0], pts[k][1], (s * thick) / 2]);
        nor.push([edge[i][0], edge[i][1], 0]);
        line.push([out[k][0], out[k][1], s * 0.4]);
      }
      idx.push(base, base + 1, base + 3, base, base + 3, base + 2);
    });
    return this.add(color, { pos, nor, line, idx }, at, o);
  }

  // 图画：draw(c, 宽, 高, 秒, 是不是晚上)，c 是画布，1 格 = 100
  // at 是底部中心；every 是几秒重画一次（会动的才要写）
  picture({ size, at = [0, 0, 0], tilt, draw, every = 0, glow = false }) {
    if (typeof draw !== 'function') throw new Error('picture 要有 draw 函数');
    this.pictures.push({ size, at, tilt, draw, every, glow });
    return this;
  }

  // 晚上会亮的光
  light({ at, color = 'warm', reach = 3 }) {
    this.lights.push({ at, color: hex(color), reach });
    return this;
  }

  // 会动的部分：之后画的形状以 at 为转轴。在 live 里用 parts.名字 转动它
  part(name, at = [0, 0, 0]) {
    const p = new Kit();
    p.pivot = at;
    this.parts[name] = p;
    return p;
  }

  bounds(off = [0, 0, 0], box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }) {
    const eat = (p) => p.forEach((v, i) => { box.min[i] = Math.min(box.min[i], v + off[i]); box.max[i] = Math.max(box.max[i], v + off[i]); });
    for (const g of Object.values(this.groups)) for (let i = 0; i < g.pos.length; i += 3) eat([g.pos[i], g.pos[i + 1], g.pos[i + 2]]);
    for (const p of this.pictures) {
      const rot = rotator(p.tilt);
      for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) {
        const q = rot([x * p.size[0], y * p.size[1], 0]);
        eat([q[0] + p.at[0], q[1] + p.at[1] + p.size[1] / 2, q[2] + p.at[2]]);
      }
    }
    for (const p of Object.values(this.parts)) p.bounds(off.map((v, i) => v + p.pivot[i]), box);
    return box;
  }

  count() {
    let n = 0;
    for (const g of Object.values(this.groups)) n += g.pos.length / 3;
    for (const p of Object.values(this.parts)) n += p.count();
    return n;
  }
}

// rows: [半径, 高, 法线r, 法线y, 描边r, 描边y]
function spin(rows, sides) {
  const pos = [];
  const nor = [];
  const line = [];
  const idx = [];
  rows.forEach(([r, y, nr, ny, lr = nr, ly = ny], i) => {
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const [c, s] = [Math.sin(a), Math.cos(a)];
      pos.push([r * c, y, r * s]);
      nor.push([nr * c, ny, nr * s]);
      line.push([lr * c, ly, lr * s]);
      if (i < rows.length - 1 && j < sides) {
        const k = i * (sides + 1) + j;
        idx.push(k, k + 1, k + sides + 2, k, k + sides + 2, k + sides + 1);
      }
    }
  });
  return { pos, nor, line, idx };
}

// 把多边形切成三角形（点按逆时针）
function earcut(pts) {
  const left = pts.map((_, i) => i);
  const out = [];
  const cross = (a, b, c) => (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]);
  let guard = pts.length * pts.length;
  while (left.length > 2 && guard-- > 0) {
    let cut = false;
    for (let i = 0; i < left.length; i++) {
      const [a, b, c] = [left[(i + left.length - 1) % left.length], left[i], left[(i + 1) % left.length]];
      if (cross(a, b, c) <= 1e-12) continue;
      if (left.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0)) continue;
      out.push([a, b, c]);
      left.splice(i, 1);
      cut = true;
      break;
    }
    if (!cut) { left.splice(0, 1); }
  }
  return out;
}

// 常用的平面形状
export const shapes = {
  star(r = 0.2, inner = 0.45, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI + Math.PI / 2; const k = i % 2 ? r * inner : r; return [Math.cos(a) * k, Math.sin(a) * k]; });
  },
  heart(s = 0.2) {
    return Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [(s * 16 * Math.sin(a) ** 3) / 16, (s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 16]; });
  },
  leaf(len = 0.4, wide = 0.2) {
    const side = [0.05, 0.3, 0.55, 0.8].map((t) => [Math.sin(t ** 0.8 * Math.PI) * wide * 0.5, t * len]);
    return [[0, 0], ...side, [0, len], ...side.reverse().map(([x, y]) => [-x, y])];
  },
  round(w, h, r = 0.1) {
    const out = [];
    [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sy, a0]) => {
      for (let i = 0; i <= 4; i++) { const a = (a0 + i * 22.5) * DEG; out.push([sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r]); }
    });
    return out;
  },
};
