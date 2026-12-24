import { tank, bubbles, FACE } from '../tank.js';

export default {
  name: '二号：会骂人的大脑',
  at: [3.34, 0.1],
  size: [1.42, 1.42, 2.8],
  work: [[0, 1.15]],
  build(k) {
    tank(k, '二号 大脑', '#ff8fd0', '#8b3f9e');
    const b = k.part('brain', [0, 1.3, 0]);
    // 左右两半，加上一圈圈的皱褶
    for (const s of [-1, 1]) {
      b.ball('pink', [0.36, 0.46, 0.62], [s * 0.14, -0.02, 0]);
      for (const [y, z, w, tilt] of [[0.36, 0.05, 0.2, 20], [0.28, 0.21, 0.22, 50], [0.14, 0.27, 0.2, 80], [0.3, -0.17, 0.2, -40]]) {
        b.ring('#d96a9d', [w / 2, 0.026], [s * 0.17, y - 0.026, z], { tilt: [tilt, 0, s * -14], arc: 250, line: false });
      }
    }
    b.ball('#d96a9d', [0.22, 0.2, 0.24], [0, -0.14, -0.12]);
    b.bar('#d96a9d', [0, -0.08, -0.08], [0, -0.42, 0], 0.05, { end: 0.03 });
    // 两颗眼睛吊在神经上
    for (const s of [-1, 1]) {
      const e = b.part(s < 0 ? 'eyeR' : 'eyeL', [s * 0.15, 0.02, 0.24]);
      e.bar('#d96a9d', [0, 0, 0], [0, -0.14, 0.03], 0.022, { line: false });
      e.ball('white', [0.2, 0.2, 0.2], [0, -0.32, 0.03]);
      e.ball('ink', [0.09, 0.1, 0.04], [0, -0.27, 0.12], { line: false });
      e.bar('ink', [s * -0.08, -0.14, 0.11], [s * 0.09, -0.1, 0.09], 0.02, { line: false }); // 生气的眉毛
    }
    // 从盖子接下来的电线
    for (const [x, z] of [[-0.2, 0.05], [0.2, 0.05], [0, -0.2]]) k.bar('berry', [x * 1.4, 2.24, z], [x, 1.72, z], 0.02, { line: false });
    k.light({ at: [0.4, 1.4, 0.9], color: '#ff7fcf', reach: 2.8 });
  },
  // 被点到会气得胀大发抖
  live(parts, t, night, since) {
    const { brain, eyeL, eyeR } = parts;
    const mad = since < 3 ? Math.min(1, since * 4) * Math.min(1, 3 - since) : 0;
    bubbles(parts, t, 1 + mad * 2);
    const s = 1 + Math.max(0, Math.sin(t * 2.4)) ** 4 * 0.05 + mad * 0.14;
    brain.scale.set(s, s, s);
    brain.position.set(Math.sin(t * 47) * 0.02 * mad, 1.3 + Math.sin(t * 0.9) * 0.05, 0);
    brain.rotation.y = FACE + Math.sin(t * 0.37) * 0.25;
    eyeL.rotation.z = Math.sin(t * 1.3) * 0.18 + mad * 0.2;
    eyeR.rotation.z = Math.sin(t * 1.3 + 0.7) * 0.18 - mad * 0.2;
  },
};
