import { nest, NEST } from '../nest.js';

export default {
  name: '火龙的窝',
  at: [2.15, 0.35],
  size: NEST,
  build(k) {
    nest(k, '#e2453f', 'mango');
    // 藏在旁边的零食：烤过头的棉花糖
    k.bar('wood', [0.42, 0.24, 0.3], [0.6, 0.62, 0.12], 0.018);
    k.ball('cream', [0.12, 0.13, 0.12], [0.58, 0.56, 0.13]);
    k.ball('ink', [0.08, 0.06, 0.08], [0.58, 0.66, 0.13], { line: false });
  },
};
