// 藏在宝座后面的《盟主入门手册》。点一下翻开，一次一页
const PAGES = ['第 1 课\n下巴抬高', '第 2 课\n多喊哇哈哈哈', '第 3 课\n被问就说\n「当然是我」', '第 4 课\n蜂蜜不算贿赂', '第 5 课\n别让人看到\n这本手册'];
let state = { since: Infinity, page: -1 };

export default {
  name: '《盟主入门手册》',
  wall: 'right',
  at: [6.22, 0],
  size: [1.5, 1.95, 1.45],
  build(k) {
    const book = k.part('book', [-0.52, 0.06, 0.16]);
    book.box('jade', [0.3, 0.42, 0.13], [0, 0, 0], { round: 0.02 });
    book.box('cream', [0.27, 0.38, 0.1], [0.022, 0.02, 0], { round: 0.01 });
    book.box('gold', [0.18, 0.05, 0.02], [0, 0.29, 0.068], { round: 0.005, line: false });
    book.flat('berry', [[-0.03, 0], [0.03, 0], [0.03, 0.13], [0, 0.1], [-0.03, 0.13]], 0.02, [0.07, 0.38, 0], { line: false });
    // 翻开的那一页飘在前面，转向镜头，才不会被大树挡住
    k.part('page', [-0.2, 1.35, 0.9]).picture({
      size: [1.36, 1.0], at: [0, -0.5, 0], tilt: [0, 45, 0], glow: true, every: 0.2,
      draw(c, w, h) {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#8a5638';
        c.beginPath(); c.roundRect(2, 4, w - 4, h - 6, 8); c.fill();
        c.fillStyle = '#fff6dc';
        for (const s of [0, 1]) { c.beginPath(); c.roundRect(8 + s * (w / 2 - 8), 9, w / 2 - 9, h - 18, 5); c.fill(); }
        const [head, ...rest] = PAGES[Math.max(0, state.page) % PAGES.length].split('\n');
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#c22f4b';
        c.font = '900 17px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText(head, w / 2, 27);
        c.fillStyle = '#4a2f3e';
        const size = Math.min(22, 122 / Math.max(...rest.map((l) => [...l].length)));
        c.font = `900 ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        rest.forEach((l, i) => c.fillText(l, w / 2, 62 + (i - (rest.length - 1) / 2) * size * 1.3));
      },
    });
  },
  live({ book, page }, t, night, since) {
    if (since < state.since && since < 1) state.page++;
    state.since = since;
    const open = Math.min(1, since * 4, Math.max(0, (6 - since) * 4));
    page.visible = open > 0;
    page.scale.setScalar(Math.max(0.001, open));
    page.position.y = 1.0 + open * 0.35 + Math.sin(t * 2) * 0.02;
    book.rotation.z = -0.16 + (since < 0.6 ? Math.sin(since * 26) * 0.1 : 0);
  },
};
