export default {
  name: '珍珠奶茶',
  on: 'coffee-table',      // 放在茶几上，茶几搬走时会跟着走
  at: [0.45, 0.12],        // 离茶几中心多远
  size: [0.3, 0.3, 0.55],
  more: [{ on: 'coffee-table', at: [0.12, -0.18], turn: 1 }], // 同款再来一杯
  build(k) {
    k.tube('#dba877', [0.095, 0.12, 0.27], [0, 0, 0]);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      k.ball('ink', [0.045, 0.045, 0.045], [Math.cos(a) * 0.085, 0.01 + (i % 3) * 0.035, Math.sin(a) * 0.085], { line: false });
    }
    k.tube('white', [0.128, 0.128, 0.03], [0, 0.27, 0]);
    k.ball('white', [0.22, 0.12, 0.22], [0, 0.26, 0]);
    k.bar('pink', [0.01, 0.3, 0], [0.06, 0.5, 0.02], 0.022);
  },
};
