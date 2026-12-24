import { nest, NEST } from '../nest.js';

export default {
  name: '水龙的窝',
  at: [6.6, 0.35],
  size: NEST,
  build(k) {
    nest(k, '#3d6fd0', 'screen');
    // 一颗不知道是谁的蛋，点一下会动
    const egg = k.part('egg', [-0.36, 0.26, 0.26]);
    egg.ball('cream', [0.24, 0.3, 0.24], [0, 0, 0]);
    for (const [x, y, z] of [[0.05, 0.16, 0.1], [-0.07, 0.08, 0.09], [0.0, 0.21, 0.09]]) egg.ball('jade', [0.055, 0.055, 0.03], [x, y, z], { line: false });
  },
  live({ egg }, t, night, since) {
    const shake = since < 1.6 ? 1 - since / 1.6 : Math.max(0, Math.sin(t * 0.7) - 0.93) * 6;
    egg.rotation.z = Math.sin(t * 24) * 0.3 * shake;
  },
};
