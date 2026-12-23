// 橄榄树的叶团：[左右, 高, 前后, 大小]
const crown = [
  [0, 2.3, 0, 0.95], [-0.32, 1.95, 0.2, 0.75], [0.34, 1.9, 0.12, 0.72], [0.05, 1.7, 0.36, 0.66],
  [0.26, 2.62, 0.08, 0.66], [-0.24, 2.7, -0.08, 0.62], [0, 1.72, -0.34, 0.66],
];
const greens = ['#4b5232', '#5a6139', '#3f472c'];
const light = ['#6c7347', '#7f8457', '#59613a'];

export default {
  name: '大橄榄树',
  at: [0.1, 0.1],
  size: [1.75, 1.75, 3.4],
  build(k) {
    k.tube('#8a6f5c', [0.4, 0.47, 0.72], [0, 0, 0], { sides: 28, round: 0.05 });
    k.tube('soil', [0.4, 0.4, 0.03], [0, 0.71, 0], { line: false });
    k.bar('walnut', [0, 0.7, 0], [0.05, 1.5, 0.02], 0.06, { end: 0.045 });
    k.bar('walnut', [0.05, 1.45, 0.02], [-0.25, 2.1, 0.12], 0.042);
    k.bar('walnut', [0.05, 1.45, 0.02], [0.3, 2.1, 0.06], 0.042);
    const top = k.part('leaves', [0, 1.5, 0]);
    crown.forEach(([x, y, z, s], i) => {
      top.ball(greens[i % 3], [s, s * 0.82, s], [x, y - 1.5, z]);
      // 叶子一片片贴着叶团往下垂，尖端翘出来一点
      for (let j = 0; j < 26; j++) {
        const a = j * 2.4 + i;
        const e = Math.asin(1 - (j / 25) * 1.45);
        const [r, up] = [Math.cos(e) * s * 0.49, Math.sin(e) * s * 0.41];
        top.flat(light[(i + j) % 3], [[0, 0], [0.05, 0.09], [0, 0.22], [-0.05, 0.09]], 0.014, [x + Math.sin(a) * r, y - 1.5 + s * 0.41 + up, z + Math.cos(a) * r], { tilt: [-(e * 180) / Math.PI - 24, (a * 180) / Math.PI, 180], line: false });
      }
    });
  },
  live({ leaves }, t) {
    leaves.rotation.z = Math.sin(t * 0.7) * 0.012;
    leaves.rotation.x = Math.sin(t * 0.5 + 1) * 0.01;
  },
};
