export default {
  name: '鸳鸯火锅',
  on: 'round-table',
  at: [0, 0],
  size: [1, 0.9, 0.9],
  build(k) {
    k.box('ink', [0.5, 0.1, 0.5], [0, 0, 0], { round: 0.03 });
    k.lathe('steel', [[0.3, 0.1], [0.38, 0.14], [0.4, 0.3], [0.37, 0.3], [0.36, 0.2], [0, 0.2]], [0, 0, 0], { sides: 28 });
    // 一半红汤，一半白汤
    const half = (s) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 0.36, s * Math.sin(a) * 0.36]; });
    k.flat('#d8452f', half(1), 0.02, [0, 0.26, 0], { tilt: [-90, 0, 0], line: false });
    k.flat('#f6e3bd', half(-1), 0.02, [0, 0.26, 0], { tilt: [-90, 0, 0], line: false });
    k.box('steel', [0.74, 0.12, 0.03], [0, 0.18, 0]);
    for (const x of [-0.43, 0.43]) k.ring('ink', [0.05, 0.018], [x, 0.22, 0]);
    k.ball('orange', [0.09, 0.07, 0.09], [-0.12, 0.25, -0.14]);
    k.ball('lime', [0.13, 0.06, 0.09], [0.14, 0.25, -0.17]);
    k.ball('white', [0.1, 0.08, 0.1], [0.02, 0.25, 0.16]);
    k.ball('white', [0.1, 0.08, 0.1], [-0.15, 0.25, 0.12]);
    k.ball('pink', [0.12, 0.05, 0.07], [0.18, 0.25, 0.13]);
    // 热气
    for (let i = 0; i < 3; i++) k.part(`steam${i}`, [(i - 1) * 0.14, 0.32, (i % 2) * 0.1 - 0.05]).ball('white', [0.12, 0.12, 0.12], [0, 0, 0], { glass: true });
  },
  live(parts, t) {
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.45 + i / 3) % 1;
      const s = parts[`steam${i}`];
      s.position.y = 0.3 + p * 0.5;
      s.scale.setScalar(Math.sin(p * Math.PI) * 1.1 + 0.001);
    }
  },
};
