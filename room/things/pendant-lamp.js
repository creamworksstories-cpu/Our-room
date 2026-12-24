export default {
  name: '餐桌吊灯',
  rug: true,               // 从天花板吊下来，不占地，所以能在餐桌上方
  at: [9.2, 9.2],
  size: [1, 1, 4],
  build(k) {
    k.bar('ink', [0, 2.6, 0], [0, 3.98, 0], 0.012, { line: false });
    k.tube('walnut', [0.08, 0.06, 0.18], [0, 2.46, 0]);
    k.tube('bronze', [0.36, 0.34, 0.05], [0, 2.38, 0], { sides: 36 });
    k.ball('warm', [0.32, 0.36, 0.32], [0, 2.04, 0], { lamp: true });
    k.light({ at: [0, 2, 0], color: '#ffbf73', reach: 4.6 });
  },
};
