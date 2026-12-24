// 房间的壳：地板、两面墙、地基。门在 door.js。
import * as THREE from 'three';
import { Kit } from './kit.js';
import { toObject, painterlyToon } from './draw.js';

const PX = 100;

function sheet(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w * PX;
  c.height = h * PX;
  paint(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function tile(ctx, x, y, w, h, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  draw();
  ctx.restore();
}

const SNOW = '#e6f0ff'; // 偏蓝的白，白天的阳光下才不会发黄
// 积雪：墙头一条、前面两边的地基下面一堆一堆的
function drifts(k, W, D, H, T) {
  const r = (n) => { const s = Math.sin(n * 91.7 + 4.3) * 9241.7; return s - Math.floor(s); };
  k.box(SNOW, [T + 0.12, 0.13, D + T + 0.1], [-T / 2, H + 0.03, (D - T) / 2], { round: 0.05 });
  k.box(SNOW, [W + T + 0.1, 0.13, T + 0.12], [(W - T) / 2, H + 0.03, -T / 2], { round: 0.05 });
  for (const [side, len] of [['left', D], ['right', W]]) {
    for (let a = 0.5, i = 0; a < len - 0.4; a += 0.9 + r(i) * 1.3, i++) {
      const [long, tall] = [0.9 + r(i + 30) * 0.9, 0.2 + r(i + 60) * 0.12];
      if (side === 'left') k.ball(SNOW, [T + 0.1, tall, long], [-T / 2, H + 0.04, a]); else k.ball(SNOW, [long, tall, T + 0.1], [a, H + 0.04, -T / 2]);
    }
    for (let a = 0.5, i = side === 'left' ? 0 : 40; a < len - 0.6; a += 0.8 + r(i + 90) * 0.8, i++) {
      const [long, tall, out] = [1.3 + r(i + 120) * 0.9, 0.3 + r(i + 150) * 0.34, 0.55 + r(i + 180) * 0.4];
      if (side === 'left') k.ball(SNOW, [out, tall, long], [W + 0.05, -0.64, a]); else k.ball(SNOW, [long, tall, out], [a, -0.64, D + 0.05]);
    }
  }
  k.ball(SNOW, [1.3, 0.62, 1.3], [W - 0.05, -0.66, D - 0.05]); // 最前面的墙角
}

export function buildShell(room, patterns) {
  const [W, D] = room.size;
  const H = room.height;
  const root = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), painterlyToon(sheet(W, D, (c) => {
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < W; x++) {
        const area = (room.areas ?? []).findLast((a) => x >= a.at[0] && y >= a.at[1] && x < a.at[0] + a.size[0] && y < a.at[1] + a.size[1]);
        const p = patterns.get(area?.pattern ?? room.floor);
        if (p) tile(c, x * PX, y * PX, PX, PX, () => p.draw(c, PX, x, y));
      }
    }
  })));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(W / 2, 0, D / 2);
  floor.receiveShadow = true;
  floor.name = 'floor';
  root.add(floor);

  for (const side of ['left', 'right']) {
    const len = side === 'left' ? D : W;
    const p = patterns.get(room.walls[side]);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(len, H), painterlyToon(sheet(len, H, (c) => {
      for (let i = 0; i < len; i++) if (p) tile(c, i * PX, 0, PX, H * PX, () => p.draw(c, PX, H * PX, i));
    })));
    if (side === 'left') { wall.position.set(0.002, H / 2, D / 2); wall.rotation.y = Math.PI / 2; } else wall.position.set(W / 2, H / 2, 0.002);
    wall.receiveShadow = true;
    root.add(wall);
  }

  const T = 0.26;
  const edge = room.edge ?? 'white';
  const k = new Kit();
  k.box(room.base, [W + T, 0.5, D + T], [(W - T) / 2, -0.505, (D - T) / 2], { round: 0.05, shade: 0.3 });
  k.box(edge, [T, H + 0.07, D + T], [-T / 2, 0, (D - T) / 2], { round: 0.03, shade: 0.05 });
  k.box(edge, [W + T, H + 0.07, T], [(W - T) / 2, 0, -T / 2], { round: 0.03, shade: 0.05 });
  const doorAt = room.door ? [room.door.at, room.door.at + 1.7] : null;
  const skirt = (from, to, side) => {
    if (to - from < 0.05) return;
    const mid = (from + to) / 2;
    if (side === 'left') k.box(room.trim, [0.07, 0.17, to - from], [0.035, 0, mid], { round: 0.02, line: false });
    else k.box(room.trim, [to - from, 0.17, 0.07], [mid, 0, 0.035], { round: 0.02, line: false });
  };
  for (const [side, len] of [['left', D], ['right', W]]) {
    if (room.door?.wall === side) { skirt(0, doorAt[0], side); skirt(doorAt[1], len, side); } else skirt(0, len, side);
  }
  if (room.snow) drifts(k, W, D, H, T);
  const shell = toObject(k);
  shell.object.traverse((o) => { o.castShadow = false; o.raycast = () => {}; });
  root.add(shell.object);

  return { root, floor };
}

// 「显示格子」：线和坐标，方便告诉 Claude 要放在哪一格
export function buildGrid(room) {
  const [W, D] = room.size;
  const g = new THREE.Group();
  const pts = [];
  for (let x = 0; x <= W; x++) pts.push(x, 0.045, 0, x, 0.045, D);
  for (let y = 0; y <= D; y++) pts.push(0, 0.045, y, W, 0.045, y);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#3a1f35', transparent: true, opacity: 0.4 })));
  g.traverse((o) => { o.raycast = () => {}; });
  g.visible = false;
  return g;
}
