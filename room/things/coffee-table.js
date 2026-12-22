export default {
  name: '木茶几',
  at: [3, 2.2],
  size: [2, 1, 0.46],
  top: 0.46,
  build(k) {
    k.box('wood', [1.8, 0.09, 0.84], [0, 0.37, 0], { round: 0.04 });
    k.box('darkwood', [1.56, 0.05, 0.62], [0, 0.14, 0]);
    for (const x of [-0.78, 0.78]) for (const z of [-0.32, 0.32]) k.bar('darkwood', [x * 1.05, 0.03, z * 1.05], [x, 0.36, z], 0.045);
    k.box('sky', [0.42, 0.05, 0.3], [-0.3, 0.19, 0.05], { tilt: [0, 20, 0], round: 0.01 });
    k.box('orange', [0.36, 0.05, 0.27], [-0.28, 0.24, 0.05], { tilt: [0, 4, 0], round: 0.01 });
  },
};
