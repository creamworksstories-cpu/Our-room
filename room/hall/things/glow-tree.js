export default {
  name: '发光大树',
  at: [8.1, 0.12],
  size: [1.8, 1.8, 3.9],
  build(k) {
    k.lathe('darkwood', [[0, 0], [0.62, 0], [0.42, 0.24], [0.33, 0.7], [0.3, 1.5], [0.36, 2.2], [0, 2.3]], [0, 0, -0.1], { sides: 14 });
    for (const [a, l] of [[0.3, 0.8], [1.7, 0.74], [2.9, 0.7], [4.3, 0.74], [5.4, 0.8]]) k.bar('darkwood', [Math.sin(a) * 0.26, 0.42, Math.cos(a) * 0.26 - 0.1], [Math.sin(a) * l, 0.05, Math.cos(a) * l - 0.02], 0.13, { end: 0.05 });
    for (const s of [-1, 1]) k.bar('darkwood', [0, 1.6, -0.1], [s * 0.5, 2.5, 0.06], 0.14, { end: 0.08 });
    // 一层层的树冠
    for (const [x, y, z, w, h, c] of [[0, 2.0, -0.12, 1.5, 0.9, 'darkleaf'], [-0.42, 2.22, 0.2, 0.92, 0.72, 'leaf'], [0.42, 2.12, 0.24, 0.92, 0.7, 'leaf'], [0, 2.66, -0.06, 1.3, 0.9, 'jade'], [-0.16, 3.14, 0.06, 0.86, 0.7, 'leaf']]) k.ball(c, [w, h, w * 0.98], [x, y, z]);
    // 发光的果子
    [[-0.66, 2.0, 0.5], [-0.2, 1.88, 0.68], [0.34, 1.82, 0.7], [0.74, 2.0, 0.42], [-0.5, 2.62, 0.6], [0.2, 2.56, 0.66], [0.62, 2.7, 0.44], [-0.12, 3.16, 0.52], [0.34, 3.3, 0.3]].forEach(([x, y, z], i) => {
      k.bar('ink', [x, y + 0.12, z], [x, y + 0.26, z - 0.06], 0.012, { line: false });
      k.ball(['mango', 'screen', 'pink'][i % 3], [0.17, 0.2, 0.17], [x, y, z], { glow: true });
    });
    // 树洞里有人在看
    k.ball('ink', [0.36, 0.44, 0.14], [0.03, 0.9, 0.22], { line: false });
    const eyes = k.part('eyes', [0.03, 1.12, 0.29]);
    for (const s of [-1, 1]) { eyes.ball('mango', [0.12, 0.13, 0.04], [s * 0.075, -0.065, 0], { glow: true, line: false }); eyes.ball('ink', [0.055, 0.075, 0.03], [s * 0.07, -0.04, 0.022], { line: false }); }
    for (let i = 0; i < 5; i++) k.part(`fly${i}`, [0, 1.6, 0.6]).ball('warm', [0.07, 0.07, 0.07], [0, -0.035, 0], { glow: true, line: false });
    k.light({ at: [0, 2.3, 0.9], color: '#c9ff9e', reach: 4 });
  },
  // 猫头鹰会眨眼、左右看；点一下，萤火虫全部飞出来
  live(parts, t, night, since) {
    parts.eyes.scale.y = t % 4.3 < 0.16 ? 0.1 : 1;
    parts.eyes.position.x = 0.03 + Math.sin(t * 0.6) * 0.035;
    const out = since < 5 ? Math.sin((since / 5) * Math.PI) : 0;
    for (let i = 0; i < 5; i++) {
      const a = t * (0.5 + out * 1.6) + i * 1.257;
      const r = 0.5 + out * 0.8 + Math.sin(t * 0.9 + i) * 0.1;
      parts[`fly${i}`].position.set(Math.sin(a) * r, 1.5 + Math.sin(t * 1.3 + i * 2) * 0.45 + out * 0.6, 0.35 + Math.cos(a) * r * 0.7);
      parts[`fly${i}`].scale.setScalar(0.7 + Math.max(0, Math.sin(t * 2.2 + i * 1.9)) * 0.8 + out * 0.7);
    }
  },
};
