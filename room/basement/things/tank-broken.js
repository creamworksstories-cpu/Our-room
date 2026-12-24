import { base } from '../tank.js';

export default {
  name: '三号培养舱（三号跑掉了）',
  at: [4.8, 0.1],
  size: [1.42, 1.42, 2.8],
  build(k) {
    base(k, '三号 跑了');
    // 碎掉的玻璃，一片高一片低
    const high = [0.5, 0.95, 0.3, 0.2, 0.62, 0.3, 0.85, 1.3, 0.7, 1.45, 1.05, 0.7];
    high.forEach((h, i) => {
      const a = (i / high.length) * Math.PI * 2;
      k.flat('screen', [[-0.13, 0], [0.13, 0], [0.13, h * 0.7], [0.03, h], [-0.13, h * 0.55]], 0.03, [Math.sin(a) * 0.49, 0.32, Math.cos(a) * 0.49], { tilt: [0, (a * 180) / Math.PI, 0], glass: true });
    });
    k.tube('goo', [0.46, 0.46, 0.05], [0, 0.32, 0], { glow: true, line: false });
    // 盖子被顶开，歪歪地挂在后面的管子上
    k.bar('bronze', [-0.42, 0.3, -0.42], [-0.42, 2.3, -0.42], 0.045);
    k.tube('iron', [0.42, 0.44, 0.16], [-0.14, 2.24, -0.1], { tilt: [0, 45, -26] });
    k.tube('iron', [0.3, 0.14, 0.14], [-0.08, 2.38, -0.06], { tilt: [0, 45, -26] });
    // 从缺口流下来的黏液
    for (const [a, h] of [[4, 0.26], [14, 0.32], [80, 0.2]]) {
      const [x, z] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
      k.bar('goo', [x * 0.6, 0.32, z * 0.6], [x * 0.62, 0.34 - h, z * 0.62], 0.05, { line: false });
    }
  },
};
