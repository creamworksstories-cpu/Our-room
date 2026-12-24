// Q 版小人：按 room/people/ 里写的外观拼出来，并让他动。

import { Kit } from './kit.js';

export const OPTIONS = {
  hair: { short: '短发', spiky: '刺猬头', bob: '波波头', long: '长直发', twintails: '双马尾', bun: '丸子头', ponytail: '马尾', curly: '卷发' },
  top: { tee: 'T 恤', hoodie: '卫衣', dress: '连衣裙', overalls: '背带裤' },
  hat: { none: '不戴', glasses: '眼镜', cap: '鸭舌帽', headphones: '耳机', catears: '猫耳', bow: '蝴蝶结', santa: '圣诞帽' },
  eyes: { round: '圆眼', cat: '猫眼', smile: '眯眯眼' },
};

const D = Math.PI / 180;

// 头是椭球，把左右角度、上下角度换成头表面的位置
const HEAD = { w: 0.78, h: 0.72, d: 0.74, y: 0.34 };
function onHead(yaw, pitch, out = 1) {
  const [a, b] = [yaw * D, pitch * D];
  return [
    (HEAD.w / 2) * out * Math.sin(a) * Math.cos(b),
    HEAD.y + (HEAD.h / 2) * out * Math.sin(b),
    (HEAD.d / 2) * out * Math.cos(a) * Math.cos(b),
  ];
}

// 在头表面贴一个扁椭球
function stick(k, color, [w, h, d], yaw, pitch, o = {}) {
  const [x, y, z] = onHead(yaw, pitch, o.out ?? 1);
  k.ball(color, [w, h, d], [x, y - h / 2, z], { ...o, tilt: [-pitch, yaw, o.roll ?? 0] });
}

export function buildPerson(def) {
  const L = {
    skin: '#ffdcc2', hair: 'short', hairColor: '#4a3340', eyes: 'round', eyeColor: '#5a3b2e',
    top: 'tee', topColor: 'sky', bottomColor: 'indigo', shoeColor: 'white', hat: 'none', hatColor: 'berry',
    ...def.look,
  };
  const k = new Kit();
  const body = k.part('body');

  // 腿
  for (const [name, x] of [['legL', 0.105], ['legR', -0.105]]) {
    const leg = body.part(name, [x, 0.35, 0]);
    const bare = L.top === 'dress';
    leg.bar(bare ? L.skin : L.bottomColor, [0, 0, 0], [0, -0.22, 0], bare ? 0.068 : 0.09);
    leg.ball(L.shoeColor, [0.17, 0.13, 0.25], [0, -0.35, 0.035]);
  }

  // 身体
  if (L.top === 'dress') {
    body.lathe(L.topColor, [[0, 0.24], [0.3, 0.24], [0.31, 0.28], [0.17, 0.56], [0.14, 0.74], [0, 0.76]]);
    body.tube('white', [0.185, 0.18, 0.05], [0, 0.5, 0]);
  } else {
    body.lathe(L.bottomColor, [[0, 0.29], [0.17, 0.3], [0.205, 0.36], [0.2, 0.44], [0, 0.44]]);
    body.lathe(L.topColor, [[0, 0.4], [0.2, 0.4], [0.215, 0.44], [0.175, 0.66], [0.12, 0.76], [0, 0.77]]);
  }
  if (L.top === 'hoodie') {
    body.ring(L.topColor, [0.13, 0.065], [0, 0.68, -0.03], { tilt: [12, 0, 0] });
    body.box(L.topColor, [0.22, 0.11, 0.05], [0, 0.45, 0.18], { round: 0.03 });
    for (const x of [-0.045, 0.045]) body.bar('white', [x, 0.69, 0.155], [x, 0.58, 0.19], 0.011, { line: false });
  }
  if (L.top === 'overalls') {
    body.box(L.bottomColor, [0.24, 0.2, 0.06], [0, 0.43, 0.165], { round: 0.02, tilt: [-8, 0, 0] });
    for (const x of [-0.1, 0.1]) {
      body.bar(L.bottomColor, [x, 0.62, 0.165], [x * 1.1, 0.74, 0.04], 0.025);
      body.ball('gold', [0.045, 0.045, 0.03], [x, 0.58, 0.19]);
    }
  }

  // 手
  for (const [name, s] of [['armL', 1], ['armR', -1]]) {
    const arm = body.part(name, [s * 0.165, 0.69, 0]);
    arm.bar(L.topColor, [0, 0, 0], [s * 0.075, -0.15, 0], 0.066);
    arm.bar(L.skin, [s * 0.08, -0.16, 0], [s * 0.105, -0.25, 0.01], 0.05);
  }

  // 头和脸
  const head = body.part('head', [0, 0.72, 0]);
  head.ball(L.skin, [HEAD.w, HEAD.h, HEAD.d], [0, HEAD.y - HEAD.h / 2, 0], { detail: true, shade: 0.06 });
  for (const s of [-1, 1]) head.ball(L.skin, [0.1, 0.15, 0.1], [s * 0.385, 0.24, 0]);
  const eyes = head.part('eyes', [0, 0.3, 0]);
  const eye = new Kit();
  for (const s of [-1, 1]) {
    if (L.eyes === 'smile') {
      stick(eye, 'ink', [0.15, 0.036, 0.03], s * 24, -6, { line: false, roll: s * -14, out: 1.01 });
    } else {
      const roll = L.eyes === 'cat' ? s * 14 : 0;
      const h = L.eyes === 'cat' ? 0.15 : 0.18;
      stick(eye, 'ink', [0.128, h, 0.03], s * 23, -6, { line: false, roll, shade: 0 });
      stick(eye, L.eyeColor, [0.092, h * 0.62, 0.03], s * 23, -9.5, { line: false, roll, out: 1.02, shade: 0 });
      stick(eye, 'white', [0.046, 0.056, 0.03], s * 23 - 4, -0.5, { glow: true, out: 1.035 });
      stick(eye, 'white', [0.024, 0.026, 0.03], s * 23 + 4, -13, { glow: true, out: 1.035 });
      stick(eye, 'ink', [0.16, 0.034, 0.03], s * 23.5, 7.5, { line: false, roll: roll + s * 7, out: 1.02 });
    }
    stick(head, '#ff9d9d', [0.12, 0.066, 0.02], s * 41, -21, { line: false, shade: 0, out: 0.995 });
  }
  shift(eye, -0.3);
  Object.assign(eyes.groups, eye.groups);
  stick(head, '#b5484f', [0.075, 0.05, 0.02], 0, -26, { line: false, shade: 0 });

  hair(head, L);
  hat(head, L);
  def.wear?.({ head, body, kit: k }); // 自己加的配件
  return k;
}

function shift(kit, dy) {
  for (const g of Object.values(kit.groups)) for (let i = 1; i < g.pos.length; i += 3) g.pos[i] += dy;
}

function hair(k, L) {
  const c = L.hairColor;
  const at = [0, -0.06, -0.025];
  const [w, h, d] = [0.87, 0.83, 0.84];
  // 整颗头发，脸那一块往里收，自然露出脸
  k.ball(c, [w, h, d], at, {
    detail: true,
    warp: ([x, y, z]) => {
      const [nx, ny, nz] = [(2 * x) / w, (2 * y) / h, (2 * z) / d];
      const line = nz > -0.05 ? -0.62 + 1.12 * Math.max(0, nz) : -0.72;
      const s = ny < line ? 0.8 : 1;
      return [(nx * w * s) / 2, (ny * h * s) / 2, (nz * d * s) / 2];
    },
  });
  const lock = (size, yaw, pitch, roll) => stick(k, c, size, yaw, pitch, { roll, out: 1.04 });
  const fringe = {
    short: [[-46, 24, 26], [-20, 31, 14], [8, 32, -10], [36, 26, -24]],
    spiky: [[-40, 30, 34], [-14, 34, 20], [14, 34, -20], [40, 30, -34]],
    curly: [[-42, 32, 0], [-14, 38, 0], [14, 38, 0], [42, 32, 0]],
  }[L.hair] ?? [[-44, 22, 16], [-20, 27, 7], [2, 28, 0], [23, 27, -7], [46, 22, -16]];
  for (const [yaw, pitch, roll] of fringe) lock(L.hair === 'curly' ? [0.25, 0.22, 0.16] : [0.22, 0.32, 0.1], yaw, pitch, roll);

  switch (L.hair) {
    case 'spiky':
      for (const [x, y, z, rx, rz] of [[0, 0.62, 0.08, 24, 0], [-0.2, 0.55, 0.02, 8, 34], [0.2, 0.55, 0.02, 8, -34], [0, 0.6, -0.18, -34, 0], [-0.3, 0.36, -0.14, -20, 62], [0.3, 0.36, -0.14, -20, -62], [0, 0.4, -0.34, -72, 0]]) {
        k.tube(c, [0.17, 0.01, 0.32], [x, y, z], { tilt: [rx, 0, rz], sides: 8, round: 0.01 });
      }
      break;
    case 'bob':
      for (const s of [-1, 1]) k.ball(c, [0.24, 0.56, 0.46], [s * 0.34, -0.08, -0.03]);
      k.ball(c, [0.78, 0.56, 0.36], [0, -0.08, -0.22]);
      break;
    case 'long':
      for (const s of [-1, 1]) k.ball(c, [0.17, 0.72, 0.26], [s * 0.36, -0.28, 0.03], { tilt: [0, 0, s * 4] });
      k.ball(c, [0.74, 1.0, 0.32], [0, -0.42, -0.24]);
      break;
    case 'twintails':
      for (const s of [-1, 1]) {
        k.ball('white', [0.12, 0.12, 0.12], [s * 0.41, 0.36, -0.1]);
        k.ball(c, [0.26, 0.4, 0.27], [s * 0.53, 0.06, -0.1], { tilt: [0, 0, s * 20] });
        k.ball(c, [0.19, 0.36, 0.2], [s * 0.6, -0.18, -0.1], { tilt: [0, 0, s * 4] });
      }
      break;
    case 'bun':
      k.ball(c, [0.38, 0.35, 0.38], [0, 0.66, -0.1]);
      k.ring('white', [0.13, 0.03], [0, 0.67, -0.09]);
      break;
    case 'ponytail':
      k.ball('white', [0.14, 0.14, 0.14], [0, 0.44, -0.4]);
      k.ball(c, [0.3, 0.46, 0.28], [0, 0.1, -0.54], { tilt: [18, 0, 0] });
      k.ball(c, [0.2, 0.38, 0.2], [0, -0.14, -0.56]);
      break;
    case 'curly':
      for (let i = 0; i < 26; i++) {
        const y = 0.95 - (i / 25) * 1.35;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const a = i * 2.4;
        const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
        if (z > 0.3 && y < 0.45) continue;
        k.ball(c, [0.27, 0.25, 0.27], [x * 0.41, 0.22 + y * 0.39, z * 0.4 - 0.03]);
      }
      break;
    default:
      k.ball(c, [0.6, 0.3, 0.3], [0, 0.0, -0.27]);
  }
}

function hat(k, L) {
  const c = L.hatColor;
  switch (L.hat) {
    case 'glasses':
      for (const s of [-1, 1]) {
        const [x, y, z] = onHead(s * 23, -6, 1.1);
        k.ring(c, [0.115, 0.014], [x, y - 0.014, z], { tilt: [90, s * 18, 0] });
      }
      k.bar(c, onHead(-7, -3, 1.12), onHead(7, -3, 1.12), 0.013);
      break;
    case 'cap':
      k.ball(c, [0.92, 0.6, 0.9], [0, 0.28, -0.05], { warp: ([x, y, z]) => (y < 0 ? [x * 0.9, 0, z * 0.9] : [x, y, z]) });
      k.ball(c, [0.6, 0.06, 0.46], [0, 0.575, 0.38], { tilt: [-4, 0, 0] });
      k.ball('white', [0.1, 0.06, 0.1], [0, 0.85, -0.05]);
      break;
    case 'headphones':
      k.ring(c, [0.46, 0.035], [0, 0.31, -0.02], { tilt: [90, 0, 0], arc: 180, warp: ([x, y, z]) => [x, y, -Math.abs(z)] });
      for (const s of [-1, 1]) { k.ball(c, [0.15, 0.28, 0.28], [s * 0.44, 0.18, 0]); k.ball('white', [0.08, 0.16, 0.16], [s * 0.5, 0.24, 0]); }
      break;
    case 'catears':
      for (const s of [-1, 1]) {
        k.tube(c, [0.16, 0.01, 0.25], [s * 0.25, 0.6, 0], { sides: 4, tilt: [0, 0, s * -22], round: 0.01 });
        k.tube('pink', [0.09, 0.005, 0.17], [s * 0.255, 0.62, 0.05], { sides: 4, tilt: [0, 0, s * -22], round: 0.01, line: false });
      }
      break;
    case 'bow':
      for (const s of [-1, 1]) k.ball(c, [0.26, 0.2, 0.12], [0.2 + s * 0.13, 0.62, 0.08], { tilt: [0, 0, s * 24 - 16] });
      k.ball(c, [0.1, 0.11, 0.13], [0.2, 0.665, 0.09]);
      break;
    case 'santa':
      k.tube('berry', [0.4, 0.14, 0.34], [0, 0.5, -0.03], { round: 0.06 });
      k.tube('berry', [0.17, 0.04, 0.34], [0.1, 0.74, -0.05], { tilt: [0, 0, -52], round: 0.03 });
      k.ball('white', [0.16, 0.16, 0.16], [0.28, 0.76, -0.05]);
      k.ring('white', [0.39, 0.075], [0, 0.45, -0.03]);
      break;
  }
}

// 每一帧摆姿势。act: idle 站着、walk 走路、sit 坐着、wave 招手、work 低头忙、laugh 举手狂笑、sneak 偷偷跟着、stab 戳人、ouch 被戳到跳起来、raise 双手举牌、bow 举着牌鞠躬、caged 被关着拍玻璃、panic 被关着又受惊、zap 被电、charred 烧焦了呆住、talk 站着说话、cheer 坐着举手欢呼
export function pose(p, act, t, seed = 0) {
  const s = t + seed * 7.3;
  const ease = (o, k, v, r = 0.25) => { o.rotation[k] += (v - o.rotation[k]) * r; };
  const swing = Math.sin(s * 9);
  const walk = act === 'walk';
  const cheer = act === 'cheer';
  const sit = cheer || act === 'sit';
  const sneak = act === 'sneak';
  const stab = act === 'stab';
  const ouch = act === 'ouch';
  const work = act === 'work';
  const laugh = act === 'laugh';
  const bow = act === 'bow';
  const hail = bow || act === 'raise';
  const panic = act === 'panic';
  const zap = act === 'zap';
  const caged = panic || act === 'caged';
  const charred = act === 'charred';
  const shiver = zap ? Math.sin(s * 61) : 0;
  const beat = (side) => -1.5 + Math.max(0, Math.sin(s * (panic ? 19 : 6.5) + side)) * 0.55; // 两手轮流拍
  p.body.position.y = ouch ? Math.abs(Math.sin(s * 9)) * 0.28 : laugh ? Math.abs(Math.sin(s * 10)) * 0.05 : walk ? Math.abs(Math.cos(s * 9)) * 0.045 : caged ? 0.05 + Math.sin(s * (panic ? 9 : 1.4)) * 0.045 : Math.sin(s * 2) * 0.006;
  p.body.position.x = shiver * 0.022;
  p.body.position.z = stab ? Math.max(0, Math.sin(s * 14)) * 0.25 : 0;
  ease(p.body, 'x', bow ? 0.85 : sneak || work ? 0.16 : laugh ? -0.12 : 0, hail ? 0.1 : 0.25);
  if (hail) { // 从腰弯下去，脚留在原地
    const a = p.body.rotation.x;
    p.body.position.y += 0.35 * (1 - Math.cos(a));
    p.body.position.z -= 0.35 * Math.sin(a);
    p.legL.rotation.x = p.legR.rotation.x = -a;
  }
  if (p.sign) { // 牌子只在举的时候出现，弯腰时也保持直立
    const u = p.sign.userData;
    u.k = (u.k ?? 0) + ((hail ? 1 : 0) - (u.k ?? 0)) * 0.2;
    p.sign.visible = u.k > 0.02;
    p.sign.scale.setScalar(Math.max(0.02, u.k));
    p.sign.rotation.x = -p.body.rotation.x;
    if (p.held) p.held.visible = !hail;
  }
  ease(p.body, 'z', zap ? shiver * 0.05 : caged ? Math.sin(s * (panic ? 13 : 0.9)) * 0.07 : 0);
  ease(p.head, 'x', charred ? 0.24 : laugh ? -0.22 : 0);
  if (!hail) ease(p.legL, 'x', zap ? 0.35 + shiver * 0.2 : caged ? Math.sin(s * (panic ? 14 : 2.6)) * 0.4 : sit ? -1.45 : walk ? swing * 0.75 : sneak ? swing * 0.45 : 0);
  if (!hail) ease(p.legR, 'x', zap ? -0.35 + shiver * 0.2 : caged ? -Math.sin(s * (panic ? 14 : 2.6)) * 0.4 : sit ? -1.45 : walk ? -swing * 0.75 : sneak ? -swing * 0.45 : 0);
  ease(p.armL, 'x', zap ? 0 : caged ? beat(0) : walk ? -swing * 0.7 : sit ? (cheer ? 0 : -0.5) : work ? -1.2 + swing * 0.3 : 0);
  ease(p.armR, 'x', zap ? 0 : caged ? beat(Math.PI) : walk ? swing * 0.7 : sit ? (cheer ? 0 : -0.5) : sneak ? -2.1 : stab ? -1.45 : work ? -1.2 - swing * 0.3 : 0);
  if (p.held) ease(p.held, 'z', sneak || stab ? 2.27 : 0); // 手上的东西平时朝上，戳人时朝前
  ease(p.armL, 'z', zap ? 2.2 + shiver * 0.3 : hail ? 1.62 : ouch ? 1.6 + swing * 0.6 : laugh || cheer ? 2.3 + swing * (cheer ? 0.35 : 0.12) : act === 'wave' ? 2.5 + Math.sin(s * 11) * 0.35 : 0.06 + Math.sin(s * 2) * 0.02);
  ease(p.armR, 'z', zap ? -2.2 + shiver * 0.3 : hail ? -1.62 : ouch ? -1.6 + swing * 0.6 : laugh || cheer ? -2.3 + swing * (cheer ? 0.35 : 0.12) : -0.06 - Math.sin(s * 2) * 0.02);
  ease(p.head, 'z', walk ? swing * 0.03 : Math.sin(s * 0.7) * 0.05, 0.1);
  ease(p.head, 'y', walk ? 0 : Math.sin(s * 0.43) * 0.35, 0.05);
  const blink = !zap && s % 3.7 < 0.13;
  p.eyes.scale.y = blink ? 0.12 : 1;
}
