// 房间的壳：地板、两面墙、门、地基。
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
  const shell = toObject(k);
  shell.object.traverse((o) => { o.castShadow = false; o.raycast = () => {}; });
  root.add(shell.object);

  if (room.door) {
    const d = new Kit();
    d.box(edge, [1.7, 2.58, 0.1], [0, 0, 0.04], { round: 0.04 });
    d.box(room.door.color, [1.44, 2.42, 0.1], [0, 0, 0.07], { round: 0.03 });
    for (const y of [0.22, 1.28]) d.box(room.door.color, [1.06, 0.88, 0.05], [0, y, 0.12], { round: 0.03 });
    d.ball('gold', [0.13, 0.13, 0.13], [0.55, 1.02, 0.17]);
    const door = toObject(d);
    const mid = room.door.at + 0.85;
    if (room.door.wall === 'left') { door.object.position.set(0, 0, mid); door.object.rotation.y = Math.PI / 2; } else door.object.position.set(mid, 0, 0);
    door.object.traverse((o) => { o.raycast = () => {}; });
    root.add(door.object);
  }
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
