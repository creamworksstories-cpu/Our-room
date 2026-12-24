// 摆放规则：每样东西占哪里、有没有重叠、小人能走哪里。
// 网站和检查工具共用。

const EPS = 0.011;
const DEG90 = Math.PI / 2;

// 自己的坐标转 turn 个 90 度后变成房间的方向
export function rotate(x, z, turn) {
  const a = turn * DEG90;
  return [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
}

export function spread(w, d, turn) {
  const a = turn * DEG90;
  const [c, s] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  return [w * c + d * s, w * s + d * c];
}

const overlap = (a, b) => a.x0 < b.x1 - EPS && b.x0 < a.x1 - EPS && a.y0 < b.y1 - EPS && b.y0 < a.y1 - EPS;

// 这个人在某个房间里的样子：客厅就是本来的写法，地下室看 below，其他房间看和文件夹同名的那一段。没写就是不在那里
export function inRoom(def, id) {
  const more = id === 'room' ? {} : id === 'basement' ? def.below : def[id];
  return more ? { ...def, ...more } : null;
}

// 把每样东西的写法算成房间里的实际位置。things: [{ id, def }]
export function placeAll(things) {
  const byId = new Map(things.map((t) => [t.id, t.def]));
  const cache = new Map();
  const base = (id, trail) => {
    if (trail.includes(id)) return null; // 互相放在对方上面
    if (!cache.has(id)) {
      const def = byId.get(id);
      cache.set(id, def ? place(id, def, def, id, [...trail, id]) : null);
    }
    return cache.get(id);
  };
  function place(id, def, spot, key, trail) {
    const [w, a] = def.size; // 地上的东西：宽、深、高；墙上的：宽、高、突出多少
    const turn = spot.turn ?? 0;
    if (def.wall) {
      const [u, v] = spot.at;
      const p = { id, key, def, kind: 'wall', wall: spot.wall ?? def.wall, rect: { x0: u, x1: u + w, y0: v, y1: v + a }, z: v };
      if (p.wall === 'left') Object.assign(p, { x: 0, y: u + w / 2, turn: 1 });
      else Object.assign(p, { x: u + w / 2, y: 0, turn: 0 });
      return p;
    }
    const on = spot.on ?? def.on;
    if (on) {
      const under = base(on, trail);
      if (!under || under.lost || under.kind === 'wall') return { id, key, def, kind: 'on', on, lost: true };
      const [ox, oy] = rotate(spot.at[0], spot.at[1], under.turn);
      const t = under.turn + turn;
      const [fw, fd] = spread(w, a, t);
      const [x, y] = [under.x + ox, under.y + oy];
      return { id, key, def, kind: 'on', on, x, y, z: under.z + (under.def.top ?? 0), turn: t, rect: { x0: x - fw / 2, x1: x + fw / 2, y0: y - fd / 2, y1: y + fd / 2 } };
    }
    const [fw, fd] = spread(w, a, turn);
    const [x0, y0] = spot.at;
    return { id, key, def, kind: def.rug ? 'rug' : 'floor', x: x0 + fw / 2, y: y0 + fd / 2, z: 0, turn, rect: { x0, x1: x0 + fw, y0, y1: y0 + fd } };
  }
  const out = [];
  for (const { id, def } of things) {
    const first = base(id, []);
    if (first) out.push(first);
    (def.more ?? []).forEach((spot, i) => out.push(place(id, def, spot, `${id}#${i + 2}`, [id])));
  }
  return out;
}

const n2 = (v) => String(Math.round(v * 100) / 100);
const where = (r) => `[${n2(r.x0)}, ${n2(r.y0)}] 到 [${n2(r.x1)}, ${n2(r.y1)}]`;
export const nameOf = (p) => `${p.def.name}（${p.key}）`;

// 找出摆放上的问题，返回一串中文说明
export function problems(placed, room) {
  const [W, D] = room.size;
  const bad = [];
  const door = room.door && { wall: room.door.wall, rect: { x0: room.door.at, x1: room.door.at + 1.7, y0: 0, y1: 2.6 } };
  for (const p of placed) {
    if (p.lost) { bad.push(`${nameOf(p)} 要放在「${p.on}」上面，可是没有这样东西，或者它们互相叠在一起`); continue; }
    const r = p.rect;
    if (p.kind === 'wall') {
      const len = p.wall === 'left' ? D : W;
      if (r.x0 < -EPS || r.x1 > len + EPS || r.y0 < -EPS || r.y1 > room.height + EPS) bad.push(`${nameOf(p)} 超出墙面了：占 ${where(r)}，墙是宽 ${len}、高 ${room.height}`);
      if (door && door.wall === p.wall && overlap(r, door.rect)) bad.push(`${nameOf(p)} 挡住门了，换个位置`);
    } else if (p.kind === 'on') {
      const under = placed.find((q) => q.key === p.on);
      if (under.def.top === undefined) bad.push(`${nameOf(p)} 不能放在 ${nameOf(under)} 上，因为它没有写 top（桌面高度）`);
      const u = under.rect;
      if (r.x0 < u.x0 - EPS || r.x1 > u.x1 + EPS || r.y0 < u.y0 - EPS || r.y1 > u.y1 + EPS) bad.push(`${nameOf(p)} 伸出 ${nameOf(under)} 的边缘了，at 往 0 靠一点`);
    } else if (r.x0 < -EPS || r.y0 < -EPS || r.x1 > W + EPS || r.y1 > D + EPS) {
      bad.push(`${nameOf(p)} 放到房间外面了：占 ${where(r)}，房间是 ${W} × ${D}`);
    }
  }
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const [a, b] = [placed[i], placed[j]];
      if (a.lost || b.lost || a.kind !== b.kind || !overlap(a.rect, b.rect)) continue;
      if (a.kind === 'wall' && a.wall !== b.wall) continue;
      if (a.kind === 'on' && a.on !== b.on) continue;
      bad.push(`${nameOf(a)} 和 ${nameOf(b)} 重叠了：前者占 ${where(a.rect)}，后者占 ${where(b.rect)}`);
    }
  }
  return bad;
}

// ---- 小人走路：每格再分成 2 × 2 ----

const FINE = 2;
const BODY = 0.2;

export function walkMap(placed, room) {
  const [w, d] = [Math.round(room.size[0] * FINE), Math.round(room.size[1] * FINE)];
  const block = new Uint8Array(w * d);
  for (let j = 0; j < d; j++) {
    for (let i = 0; i < w; i++) {
      const [x, y] = [(i + 0.5) / FINE, (j + 0.5) / FINE];
      if (placed.some((p) => p.kind === 'floor' && !p.lost && x > p.rect.x0 - BODY && x < p.rect.x1 + BODY && y > p.rect.y0 - BODY && y < p.rect.y1 + BODY)) block[j * w + i] = 1;
    }
  }
  return { w, d, block };
}

export const cellAt = (m, x, y) => Math.min(m.d - 1, Math.max(0, Math.floor(y * FINE))) * m.w + Math.min(m.w - 1, Math.max(0, Math.floor(x * FINE)));
export const cellPos = (m, c) => [((c % m.w) + 0.5) / FINE, (Math.floor(c / m.w) + 0.5) / FINE];

export function nearestFree(m, x, y) {
  let best = -1;
  let bd = Infinity;
  for (let c = 0; c < m.block.length; c++) {
    if (m.block[c]) continue;
    const [cx, cy] = cellPos(m, c);
    const d = Math.hypot(cx - x, cy - y);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}

// 从 a 走到 b 的路线；走不到返回 null
export function route(m, a, b) {
  if (a < 0 || b < 0 || m.block[b]) return null;
  const n = m.block.length;
  const cost = new Float32Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const open = [a];
  cost[a] = 0;
  const guess = (c) => Math.hypot((c % m.w) - (b % m.w), Math.floor(c / m.w) - Math.floor(b / m.w));
  while (open.length) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (cost[open[i]] + guess(open[i]) < cost[open[k]] + guess(open[k])) k = i;
    const c = open.splice(k, 1)[0];
    if (c === b) break;
    const [cx, cy] = [c % m.w, Math.floor(c / m.w)];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const [x, y] = [cx + dx, cy + dy];
        if ((!dx && !dy) || x < 0 || y < 0 || x >= m.w || y >= m.d) continue;
        const i = y * m.w + x;
        if (m.block[i] || (dx && dy && (m.block[cy * m.w + x] || m.block[y * m.w + cx]))) continue;
        const g = cost[c] + (dx && dy ? 1.414 : 1);
        if (g < cost[i] - 1e-6) { cost[i] = g; prev[i] = c; if (!open.includes(i)) open.push(i); }
      }
    }
  }
  if (cost[b] === Infinity) return null;
  const path = [];
  for (let c = b; c >= 0; c = prev[c]) path.unshift(cellPos(m, c));
  return path;
}

// 所有能做事的位置：写了 work 的东西，小人会走过去，面向它忙一阵子
export function jobsOf(placed) {
  return placed.filter((p) => !p.lost && (p.kind === 'floor' || p.kind === 'rug')).flatMap((p) => (p.def.work ?? []).map((w, i) => {
    const [ox, oy] = rotate(w[0], w[1], p.turn);
    return { key: `${p.key}/${i}`, of: p.key, x: p.x + ox, y: p.y + oy, face: Math.atan2(-ox, -oy) };
  }));
}

// 写了 cage 的东西把谁关在里面：回传那个人要待的位置和朝向，没有就是 null
export function cageOf(placed, who) {
  const p = placed.find((q) => !q.lost && q.def.cage?.who === who);
  if (!p) return null;
  const { at = [0, 0, 0], face = 0 } = p.def.cage;
  const [ox, oy] = rotate(at[0], at[2], p.turn);
  return { ...p.def.cage, key: p.key, x: p.x + ox, y: p.y + oy, h: p.z + at[1], face: p.turn * DEG90 + (face * Math.PI) / 180 };
}

// 有人被植入幻觉（写了 dream 的东西）：同一层分成两个版本，没有就是 null
// imagined 是他脑袋里看到的；truth 是真相：他坐在机器上，被关的人其实在外面，hides 里的东西根本没有
export function dreamOf(placed) {
  const m = placed.find((p) => !p.lost && p.def.dream);
  if (!m) return null;
  const { dream } = m.def;
  const hides = dream.hides ?? [];
  const change = (p, more) => ({ ...p, def: { ...p.def, ...more } });
  return {
    ...dream, hides, key: m.key,
    imagined: placed.map((p) => (p === m ? change(p, { work: undefined }) : p)),
    truth: placed.map((p) => (p === m ? change(p, { cage: { ...dream, sit: true } }) : hides.includes(p.id) ? change(p, { resets: undefined, work: undefined }) : p.def.cage ? change(p, { cage: undefined }) : p)),
  };
}

// 每隔 every 秒电一次，一次 1.2 秒。没在电就是 null；bones 是看得到骨头的瞬间
// 骨头一秒最多闪两下，免得刺眼
export function shock(t, every) {
  const s = (t % every) - (every - 1.2);
  return s < 0 ? null : { s, bones: (s > 0.2 && s < 0.48) || (s > 0.72 && s < 1) };
}

// 从开始电到现在过了 since 秒：正在电吗、烧黑了几下（会慢慢加）、是不是已经烧焦
// burns：电几次烧焦，没写就永远不会黑
export function fry(since, every, burns) {
  if (since < 0) return { zap: null, burn: 0, done: false };
  const n = Math.floor(since / every);
  if (n >= burns) return { zap: null, burn: burns, done: true };
  const zap = shock(since, every);
  return { zap, burn: burns ? n + (zap ? zap.s / 1.2 : 0) : 0, done: false };
}

// 写了 resets 的按钮：按了会把那样东西里的人复原。回传按的人要站在哪里
export function resetOf(placed, key) {
  const p = placed.find((q) => !q.lost && q.def.resets === key);
  if (!p) return null;
  const [ox, oy] = rotate(...(p.def.stand ?? [0, 1]), p.turn);
  return { key: p.key, x: p.x + ox, y: p.y + oy, face: Math.atan2(-ox, -oy), call: p.def.call };
}

// 只有他看得见的人（lurker.js）：每天站在哪里，写成占房间宽和深的几成。从盆栽后面，一天一步走到最前面
export const LURK = [[0.13, 0.46], [0.24, 0.52], [0.33, 0.58], [0.41, 0.64], [0.45, 0.72], [0.48, 0.82], [0.53, 0.91]];
// 第一次看到算第 0 天；走完以后空一天，再从头来
export const lurkDay = (now, first) => Math.max(0, Math.floor((now - first) / 86400e3)) % (LURK.length + 1);
export function lurkSpot(day, map, [w, d]) {
  const [x, y] = LURK[Math.min(day, LURK.length - 1)];
  return cellPos(map, nearestFree(map, w * x, d * y));
}

// 所有能坐的位置
export function seatsOf(placed) {
  const out = [];
  for (const p of placed) {
    if (p.lost || p.kind === 'wall') continue;
    (p.def.seats ?? []).forEach((s, i) => {
      const [ox, oy] = rotate(s[0], s[2], p.turn);
      const [x, y] = [p.x + ox, p.y + oy];
      const taken = placed.some((q) => q.kind === 'on' && q.on === p.key && x > q.rect.x0 - 0.15 && x < q.rect.x1 + 0.15 && y > q.rect.y0 - 0.15 && y < q.rect.y1 + 0.15);
      if (!taken) out.push({ key: `${p.key}:${i}`, x, y, h: p.z + s[1], face: p.turn * DEG90, reserved: !!p.def.reserved });
    });
  }
  return out;
}
