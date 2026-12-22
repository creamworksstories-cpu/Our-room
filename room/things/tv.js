export default {
  name: '电视柜',
  at: [0.1, 2.1],
  turn: 1,
  size: [2, 0.8, 1.6],
  build(k) {
    k.box('wood', [1.86, 0.46, 0.66], [0, 0.1, -0.03], { round: 0.05 });
    for (const x of [-0.6, 0, 0.6]) {
      k.box('lightwood', [0.54, 0.32, 0.05], [x, 0.17, 0.3], { round: 0.03 });
      k.ball('gold', [0.07, 0.07, 0.07], [x + 0.17, 0.3, 0.32]);
    }
    for (const x of [-0.8, 0.8]) k.box('darkwood', [0.1, 0.12, 0.5], [x, 0, -0.03]);
    k.box('ink', [0.5, 0.04, 0.3], [0, 0.56, -0.05]);
    k.box('ink', [0.12, 0.1, 0.08], [0, 0.58, -0.08]);
    k.box('ink', [1.56, 0.9, 0.1], [0, 0.66, -0.06], { round: 0.04 });
    // 屏幕：一颗蛋在四边弹来弹去
    k.picture({
      size: [1.42, 0.76],
      at: [0, 0.73, 0.005],
      glow: true,
      every: 0.06,
      draw(c, w, h, t) {
        const colors = ['#f8c544', '#f39bbd', '#9cc94f', '#5fb4e6', '#f4893b'];
        c.fillStyle = '#27305e';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#35407a';
        for (let i = 0; i < 6; i++) c.fillRect(0, i * 14, w, 6);
        const bounce = (v, max) => { const m = v % (2 * max); return m < max ? m : 2 * max - m; };
        const [bw, bh] = [38, 22];
        const [vx, vy] = [t * 27, t * 19];
        const hits = Math.floor(vx / (w - bw)) + Math.floor(vy / (h - bh));
        c.fillStyle = colors[hits % colors.length];
        c.beginPath();
        c.ellipse(bounce(vx, w - bw) + bw / 2, bounce(vy, h - bh) + bh / 2, bw / 2, bh / 2, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#27305e';
        c.font = '900 14px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('YEAH', bounce(vx, w - bw) + bw / 2, bounce(vy, h - bh) + bh / 2 + 1);
      },
    });
  },
};
