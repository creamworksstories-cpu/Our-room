import { tank, bubbles } from '../tank.js';

// 三号（史莱姆）跑掉以后，舱被 Liren 用胶带补好，换了新住客。
// 想放人出来：把 cage 那一段拿掉，或把 who 换成别人的文件名。
export default {
  name: '三号培养舱（关着阿桄）',
  at: [4.8, 0.1],
  size: [1.42, 1.42, 2.8],
  work: [[0, 1.15]],
  cage: {
    who: 'aguang',
    at: [0.02, 0.36, 0.02],
    face: 45,
    says: ['放我出去！', '这是我的实验室啊！', 'Liren 你给我记住', '咕噜咕噜……', '一号二号，快救我', '我的毒药还我'],
    zap: 5,     // 几秒电一次
    burns: 3,   // 电几次烧焦。烧焦后要按 reset-button.js 才会复原
    zapped: ['滋滋滋滋滋！！', '啊啊啊啊啊！', '电、电、电到了！', '我错了我错了！'],
    charred: ['咳、咳……', '我……熟了吗？', '好香……等等，是我'],
    revived: ['呼……活过来了', '等等，不要再来！', '谢谢……咦，又要电？'],
    ouch: ['别敲了！！', '哇啊啊啊！', '不要摇！我会晕！'],
  },
  build(k) {
    tank(k, '三号 阿桄', '#a5ecff', '#2c6f9e');
    // 新换的盖子拴上大锁
    const S = Math.SQRT1_2;
    const front = (r, x = 0) => [S * r + S * x, S * r - S * x]; // 正面：离中心多远、偏右多少
    const [lx, lz] = front(0.62);
    k.box('gold', [0.3, 0.25, 0.12], [lx, 2.16, lz], { tilt: [0, 45, 0], round: 0.04 });
    k.ring('steel', [0.09, 0.024], [lx, 2.37, lz], { tilt: [90, 45, 0] });
    const [hx, hz] = front(0.69);
    k.ball('ink', [0.07, 0.08, 0.03], [hx, 2.26, hz], { tilt: [0, 45, 0], line: false });
    k.box('ink', [0.03, 0.08, 0.03], [hx, 2.21, hz], { tilt: [0, 45, 0], line: false, round: 0.005 });
    // 之前碎过，用胶带交叉贴住
    for (const [x, y, n] of [[-0.36, 0.62, 1], [0.34, 1.5, 0.8]]) {
      const [tx, tz] = front(0.53, x);
      for (const roll of [38, -42]) k.box('sand', [0.3 * n, 0.075, 0.016], [tx, y, tz], { tilt: [0, 45, roll], round: 0.006, line: false });
    }
    // 闪电：三种形状轮流出现，一直有一种亮着，所以不会一明一暗地闪
    const bolt = (part, points, r) => { for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]].map(([x, y]) => { const [px, pz] = front(0.44, x); return [px, y, pz]; }); part.bar('#ffef7a', a, b, r, { glow: true, end: r * 0.8 }); } };
    [
      [[[-0.3, 2.2], [-0.14, 1.86], [-0.34, 1.6], [-0.2, 1.2]], [[0.28, 2.2], [0.38, 1.8], [0.2, 1.42], [0.36, 0.95], [0.24, 0.6]]],
      [[[0.05, 2.2], [0.26, 1.9], [0.12, 1.7], [0.36, 1.35]], [[-0.34, 2.1], [-0.2, 1.7], [-0.4, 1.3], [-0.26, 0.9], [-0.38, 0.55]]],
      [[[-0.1, 2.2], [-0.32, 1.88], [-0.16, 1.62], [-0.38, 1.1]], [[0.34, 2.15], [0.18, 1.82], [0.4, 1.5], [0.26, 1.1], [0.38, 0.7]]],
    ].forEach((pair, i) => { const p = k.part(`bolt${i}`); for (const points of pair) bolt(p, points, 0.03); });
    // 被电到的瞬间看得到骨头
    const b = k.part('bones', [0.02, 0.36, 0.02]);
    b.ball('white', [0.6, 0.52, 0.5], [0, 0.88, 0], { glow: true });
    b.box('white', [0.34, 0.16, 0.3], [0, 0.8, 0.06], { glow: true, round: 0.05 });
    for (const s of [-1, 1]) {
      b.ball('ink', [0.17, 0.2, 0.08], [s * 0.13, 1.04, 0.225], { glow: true, line: false });
      b.bar('white', [s * 0.1, 0.62, 0], [s * 0.3, 0.86, 0.05], 0.03, { glow: true });
      b.bar('white', [s * 0.3, 0.86, 0.05], [s * 0.4, 1.1, 0.08], 0.026, { glow: true });
      b.bar('white', [s * 0.08, 0.3, 0], [s * 0.15, 0.04, 0.03], 0.032, { glow: true });
      b.ball('white', [0.12, 0.07, 0.18], [s * 0.16, 0, 0.06], { glow: true });
    }
    b.tube('ink', [0.045, 0.01, 0.08], [0, 0.98, 0.24], { glow: true, line: false, sides: 6 });
    for (let i = 0; i < 4; i++) b.box('ink', [0.018, 0.09, 0.02], [-0.105 + i * 0.07, 0.83, 0.215], { glow: true, line: false, round: 0.004 });
    b.bar('white', [0, 0.28, 0], [0, 0.82, 0], 0.03, { glow: true });
    for (const [y, r] of [[0.66, 0.17], [0.56, 0.16], [0.46, 0.13]]) b.ring('white', [r, 0.024], [0, y, 0], { glow: true });
    b.ball('white', [0.28, 0.1, 0.16], [0, 0.27, 0], { glow: true });
    // 烧焦以后，从盖子边冒出来的烟
    for (let i = 0; i < 4; i++) k.part(`smoke${i}`, [0, 2.4, 0]).ball(i % 2 ? 'slate' : 'grey', [0.3, 0.27, 0.3], [0, -0.13, 0], { glass: true });
    k.light({ at: [0.45, 1.3, 0.95], color: '#7fd8ff', reach: 2.8 });
  },
  // 被敲到，泡泡会冒得很急；每隔几秒电一次
  live(parts, t, night, since, inside) {
    bubbles(parts, t, since < 3 ? 2.4 : 1);
    const now = inside?.zap;
    for (let i = 0; i < 3; i++) parts[`bolt${i}`].visible = !!now && Math.floor(now.s * 7) % 3 === i;
    parts.bones.visible = !!now?.bones;
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.32 + i / 4) % 1;
      const s = parts[`smoke${i}`];
      s.visible = !!inside?.done;
      s.position.set(0.3 * Math.cos(i * 2.1) + Math.sin(t + i) * 0.05, 2.4 + k * 0.75, 0.3 * Math.sin(i * 2.1));
      s.scale.setScalar(0.35 + Math.sin(k * Math.PI) * 0.75);
    }
    parts.bones.rotation.y = Math.PI / 4;
    parts.bones.position.x = 0.02 + (now ? Math.sin(t * 61) * 0.015 : 0);
  },
};
