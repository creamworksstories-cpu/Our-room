export default {
  name: '发光蘑菇',
  at: [9.15, 2.4],
  more: [{ at: [9.2, 4.6], turn: 1 }, { at: [0.2, 9.2], turn: 2 }, { at: [3.1, 9.25] }],
  size: [0.75, 0.7, 0.85],
  build(k) {
    for (const [x, z, s, c] of [[-0.1, -0.06, 1, 'screen'], [0.2, 0.14, 0.62, 'pink'], [-0.24, 0.2, 0.46, 'pink']]) {
      k.lathe('cream', [[0, 0], [0.09, 0], [0.055, 0.16], [0.06, 0.46], [0, 0.47]].map(([r, y]) => [r * s, y * s]), [x, 0, z], { sides: 12 });
      k.lathe(c, [[0, 0.42], [0.26, 0.42], [0.27, 0.48], [0.2, 0.66], [0.08, 0.76], [0, 0.78]].map(([r, y]) => [r * s, y * s]), [x, 0, z], { glow: true });
      for (const [a, y, r] of [[0.7, 0.52, 0.235], [1.6, 0.6, 0.2], [-0.1, 0.62, 0.19]]) k.ball('white', [0.08 * s, 0.07 * s, 0.05 * s], [x + Math.sin(a) * r * s, y * s, z + Math.cos(a) * r * s], { glow: true, line: false, tilt: [-30, (a * 180) / Math.PI, 0] });
    }
    for (const [x, z, s] of [[0.02, 0.24, 1], [0.28, -0.12, 0.8], [-0.3, 0.0, 0.9]]) for (const d of [-26, 0, 26]) k.flat('leaf', [[-0.03 * s, 0], [0.03 * s, 0], [0, 0.17 * s]], 0.02, [x, 0, z], { tilt: [0, 45, d], line: false });
  },
};
