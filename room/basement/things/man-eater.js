import { shapes } from '../../../site/kit.js';

export default {
  name: '食人花（今天吃过拖鞋了）',
  at: [0.1, 0.1],
  size: [1.75, 1.75, 2.75],
  build(k) {
    k.lathe('iron', [[0, 0], [0.4, 0], [0.56, 0.18], [0.58, 0.4], [0.48, 0.56], [0.54, 0.62], [0, 0.62]]);
    k.ring('bronze', [0.53, 0.04], [0, 0.56, 0]);
    k.tube('soil', [0.47, 0.47, 0.04], [0, 0.6, 0], { line: false });
    const all = k.part('plant', [0, 0.6, 0]);
    const path = [[0, 0, 0], [0.14, 0.3, -0.12], [0.06, 0.62, -0.24], [-0.02, 0.92, -0.2]];
    for (let i = 1; i < path.length; i++) all.bar('darkleaf', path[i - 1], path[i], 0.12 - i * 0.012);
    for (const [a, y] of [[20, 0.1], [100, 0.2], [185, 0.06], [265, 0.18], [325, 0.32]]) all.flat('leaf', shapes.leaf(0.62, 0.34), 0.03, [0, y, -0.06], { tilt: [62, a, 0] });
    // 头：上下两片大嘴
    const head = all.part('maw', [0, 1.0, -0.16]);
    const skin = '#b8375f';
    const dome = (up) => ({ detail: true, warp: ([x, y, z]) => [x, up ? Math.max(0, y) : Math.min(0, y), z] });
    const low = head.part('jawLow', [0, 0, -0.3]);
    low.ball('leaf', [0.98, 0.62, 0.98], [0, -0.31, 0.34], dome(false));
    low.tube('#7d1838', [0.46, 0.46, 0.03], [0, -0.01, 0.34], { line: false });
    low.ball('pink', [0.3, 0.1, 0.56], [0.04, 0.0, 0.5], { tilt: [-8, 12, 0], line: false });
    const top = head.part('jawTop', [0, 0, -0.3]);
    top.ball(skin, [1.04, 0.88, 1.04], [0, -0.44, 0.34], dome(true));
    top.tube('#7d1838', [0.48, 0.48, 0.03], [0, 0, 0.34], { line: false });
    for (const [x, y, z, r] of [[0.2, 0.36, 0.5, 0.16], [-0.24, 0.3, 0.44, 0.13], [0.02, 0.43, 0.24, 0.17], [-0.12, 0.2, 0.8, 0.1], [0.3, 0.2, 0.66, 0.1]]) top.ball('mango', [r, r * 0.6, r], [x, y - r * 0.3, z], { line: false });
    for (let i = 0; i < 9; i++) {
      const a = ((i - 4) / 4) * 1.75;
      const [x, z] = [Math.sin(a) * 0.45, 0.34 + Math.cos(a) * 0.45];
      top.tube('cream', [0.012, 0.06, 0.18], [x, -0.17, z], { sides: 8, round: 0.005 });
      if (i % 2) low.tube('cream', [0.055, 0.012, 0.15], [x * 0.96, 0, z * 0.98], { sides: 8, round: 0.005 });
    }
    // 吃到一半的拖鞋
    low.box('sky', [0.16, 0.06, 0.34], [-0.2, 0.03, 0.78], { round: 0.028, tilt: [-22, -20, 0] });
    low.ring('white', [0.08, 0.026], [-0.22, 0.09, 0.82], { tilt: [68, -20, 0], arc: 180, line: false });
  },
  // 慢慢晃，偶尔咬两下；被点到就猛咬
  live({ plant, maw, jawTop, jawLow }, t, night, since) {
    const angry = since < 2.4;
    plant.rotation.y = Math.PI / 4 + Math.sin(t * 0.4) * 0.22;
    plant.rotation.x = Math.sin(t * 0.7) * 0.03;
    maw.rotation.z = Math.sin(t * 0.9) * 0.06;
    const snap = angry ? Math.abs(Math.sin(since * 11)) : t % 7 < 0.9 ? Math.abs(Math.sin((t % 7) * 7)) : 1;
    const open = (0.42 + Math.sin(t * 1.1) * 0.05) * snap;
    jawTop.rotation.x = -open;
    jawLow.rotation.x = open * 0.45;
  },
};
