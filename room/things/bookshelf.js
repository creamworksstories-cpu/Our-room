export default {
  name: '胡桃木书柜',
  at: [6.4, 0.1],
  size: [2, 0.7, 2.3],
  build(k) {
    k.box('#3e271c', [1.9, 2.05, 0.06], [0, 0.08, -0.29]);
    for (const x of [-0.92, 0.92]) k.box('walnut', [0.09, 2.1, 0.6], [x, 0.05, 0]);
    for (const y of [0.08, 0.73, 1.38, 2.06]) k.box('walnut', [1.86, 0.08, 0.6], [0, y, 0]);
    // 书：颜色和高矮按固定顺序排，每次看都一样
    const colors = ['cream', 'olive', 'bronze', 'linen', 'slate', 'stone', 'clay', '#4b5232', 'sand', 'darkwood'];
    let n = 0;
    for (const [y, from, to] of [[0.16, -0.84, 0.3], [0.81, -0.3, 0.84], [1.46, -0.84, 0.1]]) {
      for (let x = from; x < to; n++) {
        const w = 0.08 + ((n * 7) % 5) * 0.012;
        const h = 0.36 + ((n * 5) % 4) * 0.04;
        k.box(colors[(n * 3) % colors.length], [w - 0.008, h, 0.36], [x + w / 2, y, 0.02], { round: 0.012 });
        x += w;
      }
    }
    k.ball('bronze', [0.3, 0.3, 0.3], [0.58, 0.16, 0.05]);
    k.lathe('stone', [[0, 0], [0.12, 0], [0.16, 0.12], [0.08, 0.26], [0.1, 0.34], [0, 0.34]], [-0.6, 0.81, 0.05]);
    k.tube('clay', [0.1, 0.14, 0.18], [0.5, 1.46, 0.05]);
    for (let i = 0; i < 7; i++) k.flat('leaf', leaf(0.24, 0.12), 0.02, [0.5, 1.62, 0.05], { tilt: [28, i * 51, 0] });
  },
};
const leaf = (l, w) => [[0, 0], [w / 2, l * 0.35], [w * 0.38, l * 0.7], [0, l], [-w * 0.38, l * 0.7], [-w / 2, l * 0.35]];
