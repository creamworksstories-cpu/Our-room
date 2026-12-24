import { tank, bubbles, FACE } from '../tank.js';

export default {
  name: '一号：独眼章鱼宝宝',
  at: [1.88, 0.1],
  size: [1.42, 1.42, 2.8],
  work: [[0.2, 1.15]],
  build(k) {
    tank(k, '一号 章鱼', '#a8ff66', '#2f9c5a');
    const o = k.part('octopus', [0, 1.12, 0]);
    o.ball('grape', [0.6, 0.62, 0.56], [0, 0, 0], { detail: true });
    for (const [x, y] of [[-0.2, 0.46], [0.18, 0.5], [0.02, 0.57]]) o.ball('#c79bf0', [0.09, 0.07, 0.07], [x, y - 0.06, 0.13], { line: false });
    o.ball('#7a4fb0', [0.12, 0.05, 0.05], [0, 0.03, 0.26], { line: false });
    const eye = o.part('eye', [0, 0.32, 0.2]);
    eye.ball('white', [0.36, 0.36, 0.22], [0, -0.18, 0]);
    const pupil = eye.part('pupil', [0, 0, 0.1]);
    pupil.ball('ink', [0.17, 0.19, 0.05], [0, -0.095, 0], { line: false });
    pupil.ball('white', [0.06, 0.06, 0.03], [-0.03, 0.01, 0.025], { glow: true, line: false });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const [x, z] = [Math.sin(a), Math.cos(a)];
      const leg = o.part(`leg${i}`, [x * 0.16, 0.08, z * 0.16]);
      leg.bar('grape', [0, 0, 0], [x * 0.08, -0.24, z * 0.08], 0.08, { end: 0.06 });
      leg.bar('grape', [x * 0.08, -0.24, z * 0.08], [x * 0.17, -0.42, z * 0.17], 0.06, { end: 0.03 });
    }
    k.light({ at: [0.5, 1.3, 0.9], color: '#8dff5a', reach: 3.4 });
  },
  // 被点到会瞪大眼睛，整只贴到玻璃上
  live(parts, t, night, since) {
    const { octopus, eye, pupil } = parts;
    const wow = since < 3 ? Math.min(1, since * 5) * Math.min(1, 3 - since) : 0;
    bubbles(parts, t, 1 + wow * 1.5);
    octopus.rotation.y = FACE + Math.sin(t * 0.5) * 0.3 * (1 - wow);
    octopus.position.set(wow * 0.08, 1.12 + Math.sin(t * 1.1) * 0.08, wow * 0.08);
    for (let i = 0; i < 6; i++) {
      parts[`leg${i}`].rotation.x = Math.sin(t * 1.8 + i * 1.1) * (0.22 + wow * 0.3);
      parts[`leg${i}`].rotation.z = Math.cos(t * 1.5 + i * 1.7) * 0.18;
    }
    const s = 1 + wow * 0.3;
    eye.scale.set(s, t % 4.3 < 0.14 ? 0.1 : s, 1);
    pupil.position.x = Math.sin(t * 0.8) * 0.06 * (1 - wow);
  },
};
