export default {
  name: '石头圆餐桌',
  at: [6.5, 6.5],
  size: [2, 2, 0.8],
  top: 0.8,
  build(k) {
    k.tube('stone', [0.93, 0.96, 0.09], [0, 0.71, 0], { sides: 40 });
    k.tube('#a8937f', [0.4, 0.4, 0.72], [0, 0, 0], { sides: 8, round: 0.02 });
  },
};
