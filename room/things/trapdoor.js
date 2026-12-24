export default {
  name: '地窖口',
  stairs: true,            // 点它就下楼，去阿桄的实验室
  at: [0.25, 6.45],
  turn: 1,
  size: [1.05, 1.1, 0.75],
  build(k) {
    k.box('iron', [1.04, 0.1, 1.06], [0, 0, 0], { round: 0.03 });
    k.box('toxic', [0.84, 0.02, 0.86], [0, 0.095, 0], { glow: true, line: false }); // 楼下漏上来的绿光
    // 躲在下面偷看的眼睛
    const eyes = k.part('eyes', [0, 0.12, 0.26]);
    eyes.ball('ink', [0.5, 0.24, 0.24], [0, 0, 0], { line: false });
    for (const s of [-1, 1]) {
      eyes.ball('white', [0.15, 0.17, 0.08], [s * 0.11, 0.05, 0.09], { glow: true, line: false });
      eyes.ball('ink', [0.07, 0.09, 0.05], [s * 0.1, 0.08, 0.125], { line: false });
    }
    const lid = k.part('lid', [0, 0.11, -0.44]);
    for (let i = 0; i < 4; i++) lid.box(i % 2 ? 'darkwood' : 'walnut', [0.215, 0.08, 0.9], [-0.33 + i * 0.22, 0, 0.45], { round: 0.02 });
    for (const z of [0.16, 0.74]) lid.box('iron', [0.9, 0.03, 0.09], [0, 0.075, z], { round: 0.012 });
    lid.ring('gold', [0.085, 0.02], [0, 0.1, 0.52], { line: false });
  },
  // 每隔一阵子掀开一条缝，有人往外看
  live({ lid, eyes }, t) {
    const s = t % 11;
    const open = Math.min(1, Math.max(0, (s - 6) * 2.5)) * Math.min(1, Math.max(0, (9.6 - s) * 5));
    lid.rotation.x = -0.05 - open * 0.52;
    eyes.visible = open > 0.3;
    eyes.scale.y = s > 7.7 && s < 7.85 ? 0.15 : 1;
    eyes.rotation.y = s > 7.8 && s < 8.8 ? 0.3 : -0.2;
  },
};
