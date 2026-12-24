export default {
  name: '三号：逃跑的史莱姆',
  at: [5.5, 7.4],
  size: [2.1, 2.1, 1.5],
  build(k) {
    const blob = (p, s) => {
      p.lathe('#74e35f', [[0, 0], [0.4 * s, 0], [0.45 * s, 0.1 * s], [0.4 * s, 0.32 * s], [0.26 * s, 0.52 * s], [0.08 * s, 0.64 * s], [0, 0.65 * s]], [0, 0, 0]);
      p.ball('#d8ffb8', [0.2 * s, 0.1 * s, 0.05 * s], [-0.12 * s, 0.46 * s, 0.24 * s], { glow: true, line: false, tilt: [-30, -20, 30] });
      for (const x of [-1, 1]) {
        p.ball('white', [0.16 * s, 0.2 * s, 0.07 * s], [x * 0.13 * s, 0.2 * s, 0.39 * s], { line: false });
        p.ball('ink', [0.08 * s, 0.12 * s, 0.05 * s], [x * 0.12 * s, 0.23 * s, 0.42 * s], { line: false });
      }
      p.bar('ink', [-0.06 * s, 0.13 * s, 0.445 * s], [0.06 * s, 0.13 * s, 0.445 * s], 0.018, { line: false });
    };
    blob(k.part('big', [0, 0, 0]), 1);
    blob(k.part('left', [0, 0, 0]), 0.62);
    blob(k.part('right', [0, 0, 0]), 0.62);
    // 走过的地方留下黏液
    for (const [x, z, r] of [[-0.6, -0.55, 0.26], [0.1, -0.78, 0.16], [0.68, -0.3, 0.2], [0.5, 0.55, 0.28], [-0.3, 0.72, 0.18], [-0.8, 0.2, 0.15]]) k.tube('goo', [r, r * 0.9, 0.025], [x, 0, z], { line: false, shade: 0 });
  },
  // 绕着圈跳；被点到会吓得分裂成两只
  live({ big, left, right }, t, night, since) {
    const split = since < 6;
    big.visible = !split;
    left.visible = right.visible = split;
    const hop = (p, time, r, a) => {
      const step = Math.floor(time);
      const k = Math.min(1, (time - step) / 0.55);              // 跳一下，停一下
      const angle = a - (step + k * k * (3 - 2 * k)) * 0.7;
      const up = Math.sin(k * Math.PI);
      const rest = time - step > 0.55 ? Math.sin(((time - step - 0.55) / 0.45) * Math.PI * 2) * 0.12 : 0;
      p.position.set(Math.sin(angle) * r, up * 0.42, Math.cos(angle) * r);
      p.rotation.y = Math.PI / 4 + Math.cos(angle) * 0.6; // 尽量让人看到脸
      p.scale.set(1 - up * 0.12 + rest, 1 + up * 0.22 - rest, 1 - up * 0.12 + rest);
    };
    const near = Math.min(1, since * 3, Math.max(0, (6 - since) * 3)); // 分开和合起来的时候靠在一起
    hop(big, t * 0.8, 0.5, 0);
    hop(left, t * 1.5, 0.5 + near * 0.16, 0.5 * near);
    hop(right, t * 1.5, 0.5 + near * 0.16, 0.5 * near + Math.PI * near);
  },
};
