export default {
  name: '毒药实验桌',
  at: [6.6, 0.12],
  size: [3.1, 1.05, 2],
  work: [[-0.35, 1.0]],
  build(k) {
    k.box('walnut', [3.04, 0.1, 0.98], [0, 0.72, 0], { round: 0.03 });
    for (const x of [-1.38, 1.38]) for (const z of [-0.36, 0.36]) k.box('iron', [0.11, 0.72, 0.11], [x, 0, z], { round: 0.02 });
    k.box('iron', [2.8, 0.06, 0.8], [0, 0.18, 0], { round: 0.02 });
    for (const [x, c, h] of [[-1.05, 'clay', 0.34], [-0.7, 'jade', 0.26], [0.9, 'berry', 0.3]]) k.box(c, [0.3, h, 0.42], [x, 0.24, 0.05], { round: 0.03 });
    // 酒精灯上的大烧瓶
    k.tube('bronze', [0.13, 0.1, 0.12], [-0.45, 0.82, 0.1]);
    const fire = k.part('fire', [-0.45, 0.93, 0.1]);
    fire.lathe('orange', [[0, 0], [0.06, 0.04], [0.05, 0.12], [0, 0.22]], [0, 0, 0], { glow: true, line: false });
    fire.lathe('warm', [[0, 0.01], [0.032, 0.04], [0, 0.13]], [0, 0, 0.035], { glow: true, line: false });
    k.ring('iron', [0.17, 0.02], [-0.45, 1.14, 0.1]);
    for (const a of [0.5, 2.6, 4.7]) k.bar('iron', [-0.45 + Math.sin(a) * 0.22, 0.82, 0.1 + Math.cos(a) * 0.22], [-0.45 + Math.sin(a) * 0.17, 1.15, 0.1 + Math.cos(a) * 0.17], 0.018, { line: false });
    k.lathe('toxic', [[0, 0], [0.13, 0.01], [0.23, 0.13], [0.235, 0.22], [0, 0.22]], [-0.45, 1.17, 0.1], { glow: true, line: false });
    k.lathe('cloud', [[0, 0], [0.14, 0], [0.26, 0.14], [0.24, 0.3], [0.09, 0.42], [0.08, 0.58], [0.11, 0.61]], [-0.45, 1.16, 0.1], { glass: true });
    // 冷凝管接到小瓶子
    k.bar('cloud', [-0.45, 1.74, 0.1], [0.14, 1.52, 0.1], 0.03);
    for (let i = 0; i < 5; i++) k.ring('screen', [0.075, 0.02], [0.18 + i * 0.012, 1.42 - i * 0.075, 0.1], { line: false });
    k.bar('cloud', [0.14, 1.52, 0.1], [0.23, 1.08, 0.1], 0.026);
    k.lathe('grape', [[0, 0], [0.16, 0.01], [0.06, 0.2], [0, 0.2]], [0.24, 0.82, 0.1], { glow: true, line: false });
    k.lathe('cloud', [[0, 0], [0.18, 0], [0.18, 0.02], [0.06, 0.24], [0.06, 0.32]], [0.24, 0.82, 0.1], { glass: true });
    // 试管架
    k.box('lightwood', [0.62, 0.05, 0.16], [0.86, 0.98, 0.24], { round: 0.01 });
    for (const x of [0.58, 1.14]) k.box('lightwood', [0.05, 0.2, 0.16], [x, 0.82, 0.24], { round: 0.01 });
    ['berry', 'mango', 'toxic', 'screen'].forEach((c, i) => {
      k.tube(c, [0.038, 0.038, 0.2], [0.66 + i * 0.135, 0.86, 0.24], { glow: true, line: false });
      k.tube('cloud', [0.046, 0.046, 0.34], [0.66 + i * 0.135, 0.85, 0.24], { glass: true });
    });
    // 骷髅头当烛台
    k.ball('cream', [0.34, 0.3, 0.34], [1.24, 0.9, -0.16]);
    k.box('cream', [0.2, 0.12, 0.2], [1.24, 0.82, -0.09], { round: 0.03 });
    for (const s of [-1, 1]) k.ball('ink', [0.09, 0.1, 0.05], [1.24 + s * 0.075, 0.99, -0.005], { line: false });
    k.tube('white', [0.06, 0.05, 0.18], [1.24, 1.18, -0.16]);
    k.ball('warm', [0.06, 0.11, 0.06], [1.24, 1.37, -0.16], { glow: true, line: false });
    // 摊开的笔记本
    for (const s of [-1, 1]) k.box('cream', [0.24, 0.03, 0.32], [-1.1 + s * 0.12, 0.83, 0.2], { round: 0.01, tilt: [0, 0, s * -5] });
    for (let i = 0; i < 3; i++) k.box('berry', [0.14, 0.008, 0.02], [-1.22, 0.865, 0.12 + i * 0.07], { line: false, round: 0.003, tilt: [0, 0, 5] });
    // 冒出来的烟和泡沫
    for (let i = 0; i < 5; i++) k.part(`puff${i}`, [-0.45, 1.8, 0.1]).ball('toxic', [0.2, 0.18, 0.2], [0, -0.09, 0], { glow: true, line: false });
  },
  // 平时冒小泡泡；被点到就喷出来
  live(parts, t, night, since) {
    const burst = since < 2.6 ? 1 : 0;
    parts.fire.scale.y = 1 + Math.sin(t * 17) * 0.14 + Math.sin(t * 11) * 0.1;
    for (let i = 0; i < 5; i++) {
      const k = (t * (0.32 + burst * 0.5) + i / 5) % 1;
      const p = parts[`puff${i}`];
      p.position.set(-0.45 + Math.sin(i * 2.4 + k * 2) * k * (0.12 + burst * 0.22), 1.72 + k * 0.16, 0.1 + Math.cos(i * 2.4) * k * (0.08 + burst * 0.2));
      p.scale.setScalar(Math.sin(k * Math.PI) * (0.42 + burst * 0.7) + 0.001);
    }
  },
};
