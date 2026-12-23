const crown = [[0, 1.05, 0, 0.74], [-0.24, 0.84, 0.14, 0.56], [0.25, 0.86, 0.12, 0.56], [0.02, 0.74, 0.28, 0.48], [0.06, 1.42, 0, 0.5]];
const greens = ['#5a6139', '#4b5232', '#6a7045'];
const light = ['#6c7347', '#7f8457', '#59613a'];

export default {
  name: '橄榄盆栽',
  at: [0.1, 5],
  size: [1.4, 1.4, 2],
  build(k) {
    k.tube('stone', [0.3, 0.36, 0.52], [0, 0, 0], { sides: 28, round: 0.05 });
    k.tube('soil', [0.3, 0.3, 0.03], [0, 0.51, 0], { line: false });
    k.bar('walnut', [0, 0.5, 0], [0.02, 1.2, 0], 0.045);
    const top = k.part('leaves', [0, 0.6, 0]);
    crown.forEach(([x, y, z, s], i) => {
      top.ball(greens[i % 3], [s, s * 0.82, s], [x, y - 0.6, z]);
      // 叶子一片片贴着叶团往下垂，尖端翘出来一点
      for (let j = 0; j < 26; j++) {
        const a = j * 2.4 + i;
        const e = Math.asin(1 - (j / 25) * 1.45);
        const [r, up] = [Math.cos(e) * s * 0.49, Math.sin(e) * s * 0.41];
        top.flat(light[(i + j) % 3], [[0, 0], [0.05, 0.09], [0, 0.22], [-0.05, 0.09]], 0.014, [x + Math.sin(a) * r, y - 0.6 + s * 0.41 + up, z + Math.cos(a) * r], { tilt: [-(e * 180) / Math.PI - 24, (a * 180) / Math.PI, 180], line: false });
      }
    });
  },
  live({ leaves }, t) {
    leaves.rotation.z = Math.sin(t * 0.8 + 2) * 0.018;
  },
};
