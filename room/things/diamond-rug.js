export default {
  name: '菱格流苏地毯',
  rug: true,               // 地毯不挡路，可以压在家具下面
  at: [1.7, 1.2],
  size: [4.3, 3.5, 0.06],
  build(k) {
    const [X, Z] = [2.02, 1.72];
    k.box('#b79f8a', [X * 2, 0.035, Z * 2], [0, 0, 0], { round: 0.015, shade: 0 });
    // 两个方向的斜线，在毯子边上剪断
    for (const s of [-1, 1]) {
      for (let c = -3.6; c <= 3.6; c += 0.9) {
        const from = Math.max(-X + 0.05, c - (Z - 0.05) * 1.5);
        const to = Math.min(X - 0.05, c + (Z - 0.05) * 1.5);
        if (to - from < 0.2) continue;
        const z = (x) => (s * (x - c)) / 1.5;
        const mid = (from + to) / 2;
        k.box('cream', [Math.hypot(to - from, z(to) - z(from)), 0.008, 0.035], [mid, 0.034, z(mid)], { tilt: [0, -s * Math.atan(1 / 1.5) * (180 / Math.PI), 0], line: false, shade: 0, round: 0.003 });
      }
    }
    for (const x of [-1, 1]) for (let z = -Z + 0.06; z < Z; z += 0.115) k.box('cream', [0.12, 0.02, 0.05], [x * (X + 0.05), 0, z], { line: false, shade: 0, round: 0.008 });
  },
};
