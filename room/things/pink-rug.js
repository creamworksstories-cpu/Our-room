export default {
  name: '粉色圆地毯',
  rug: true,               // 地毯不挡路，可以压在家具下面
  at: [2.4, 1.2],
  size: [3.4, 3.4, 0.06],
  build(k) {
    k.tube('pink', [1.68, 1.68, 0.035], [0, 0, 0], { sides: 48, shade: 0 });
    k.tube('#fbd0de', [1.45, 1.45, 0.012], [0, 0.03, 0], { sides: 48, shade: 0, line: false });
    k.tube('pink', [1.32, 1.32, 0.012], [0, 0.034, 0], { sides: 48, shade: 0, line: false });
  },
};
