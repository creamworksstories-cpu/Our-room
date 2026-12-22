import { shapes } from '../../site/kit.js';

export default {
  name: '龟背竹',
  at: [0.1, 4.4],
  size: [1.3, 1.3, 1.7],
  build(k) {
    k.lathe('white', [[0, 0], [0.2, 0], [0.27, 0.3], [0.29, 0.4], [0.24, 0.4], [0.23, 0.34], [0, 0.34]]);
    k.tube('mango', [0.262, 0.274, 0.08], [0, 0.18, 0]);
    k.tube('soil', [0.23, 0.23, 0.03], [0, 0.33, 0], { line: false });
    // 会随风晃的叶子
    const top = k.part('leaves', [0, 0.36, 0]);
    const stems = [[0, 0.95, 8], [70, 0.7, 26], [140, 0.82, 22], [205, 0.62, 30], [265, 0.86, 20], [320, 0.56, 32]];
    stems.forEach(([dir, len, lean], i) => {
      const [a, b] = [(dir * Math.PI) / 180, (lean * Math.PI) / 180];
      const end = [Math.sin(a) * Math.sin(b) * len, Math.cos(b) * len, Math.cos(a) * Math.sin(b) * len];
      top.bar('darkleaf', [0, 0, 0], end, 0.018);
      top.flat(i % 2 ? 'leaf' : '#61b455', shapes.leaf(0.42, 0.46), 0.02, [end[0], end[1] - 0.06, end[2]], { tilt: [lean + 34, dir, 0] });
    });
  },
  live({ leaves }, t) {
    leaves.rotation.z = Math.sin(t * 0.8) * 0.025;
    leaves.rotation.x = Math.sin(t * 0.6 + 1) * 0.02;
  },
};
