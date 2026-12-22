export default {
  name: '橘猫',
  on: 'sofa',
  at: [0.44, 0.1],
  turn: 0.25,              // 可以写小数，斜斜地趴着
  size: [0.6, 0.55, 0.5],
  build(k) {
    k.ball('orange', [0.46, 0.26, 0.36], [0.02, 0, 0]);
    k.ball('white', [0.22, 0.12, 0.2], [-0.08, 0, 0.1], { line: false });
    for (const x of [0.02, 0.1, 0.18]) k.ball('#d96f27', [0.045, 0.05, 0.24], [x, 0.225 - (x > 0.15 ? 0.03 : 0), 0], { line: false });
    const head = k.part('head', [-0.14, 0.14, 0.06]);
    head.ball('orange', [0.25, 0.21, 0.22], [0, 0, 0.02]);
    for (const x of [-0.075, 0.075]) head.tube('orange', [0.05, 0.004, 0.09], [x, 0.17, 0.01], { sides: 4, tilt: [0, 0, x > 0 ? -14 : 14] });
    head.ball('white', [0.12, 0.07, 0.05], [0, 0.035, 0.105], { line: false });
    head.ball('berry', [0.028, 0.02, 0.02], [0, 0.085, 0.128], { line: false });
    for (const x of [-0.055, 0.055]) head.box('ink', [0.05, 0.012, 0.012], [x, 0.115, 0.122], { line: false, tilt: [0, x * 300, x > 0 ? 12 : -12] });
    const tail = k.part('tail', [0.2, 0.05, 0.06]);
    tail.bar('orange', [0, 0, 0], [-0.02, 0.02, 0.13], 0.038);
    tail.bar('#d96f27', [-0.02, 0.02, 0.13], [-0.13, 0.01, 0.17], 0.035);
  },
  live({ head, tail }, t) {
    head.rotation.z = Math.sin(t * 1.3) * 0.04;                       // 打呼
    head.position.y = 0.14 + Math.sin(t * 1.3) * 0.008;
    tail.rotation.y = Math.max(0, Math.sin(t * 0.9)) ** 6 * 0.5;      // 偶尔甩一下尾巴
  },
};
