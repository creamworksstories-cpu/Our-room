export default {
  name: '石墩台灯',
  at: [5.55, 0.4],
  size: [0.75, 0.75, 1.4],
  build(k) {
    k.tube('stone', [0.34, 0.34, 0.62], [0, 0, 0], { sides: 28, round: 0.04 });
    k.tube('walnut', [0.11, 0.13, 0.16], [0, 0.62, 0], { round: 0.03 });
    // 两片错开的弧形灯罩，一片木的、一片会亮
    k.tube('warm', [0.19, 0.19, 0.5], [0.05, 0.78, -0.02], { lamp: true, sides: 24, round: 0.05 });
    k.tube('walnut', [0.2, 0.2, 0.34], [-0.07, 0.76, 0.05], { sides: 24, round: 0.05 });
    k.light({ at: [0.05, 1.1, 0.1], color: 'warm', reach: 3.4 });
  },
};
