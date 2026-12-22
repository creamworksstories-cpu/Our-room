export default {
  name: '芒果圆凳',
  at: [7.1, 5.5],
  size: [0.8, 0.8, 0.5],
  top: 0.5,
  seats: [[0, 0.5, 0]],
  more: [                  // 同款再摆三张，围着圆桌
    { at: [5.5, 7.1], turn: 1 },
    { at: [7.1, 8.7], turn: 2 },
    { at: [8.7, 7.1], turn: 3 },
  ],
  build(k) {
    k.tube('mango', [0.3, 0.29, 0.11], [0, 0.39, 0], { round: 0.05 });
    k.tube('wood', [0.27, 0.27, 0.05], [0, 0.35, 0]);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      k.bar('wood', [Math.cos(a) * 0.27, 0.03, Math.sin(a) * 0.27], [Math.cos(a) * 0.18, 0.36, Math.sin(a) * 0.18], 0.032);
    }
  },
};
