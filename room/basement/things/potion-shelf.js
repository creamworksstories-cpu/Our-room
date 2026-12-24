export default {
  name: '毒药和眼珠收藏柜',
  at: [0.1, 1.95],
  turn: 1,
  size: [2.1, 0.62, 2.5],
  build(k) {
    k.box('#2b2233', [1.96, 2.3, 0.06], [0, 0.06, -0.26]);
    for (const x of [-0.98, 0.98]) k.box('darkwood', [0.1, 2.44, 0.56], [x, 0, 0], { round: 0.03 });
    for (const y of [0.06, 0.82, 1.56, 2.32]) k.box('darkwood', [1.94, 0.09, 0.56], [0, y, 0], { round: 0.02 });
    // 三种瓶子
    const flask = (c, x, y, s = 1) => {
      k.lathe(c, [[0, 0], [0.13 * s, 0], [0.17 * s, 0.1 * s], [0.12 * s, 0.24 * s], [0.05 * s, 0.32 * s], [0.05 * s, 0.4 * s], [0, 0.4 * s]], [x, y, 0.04], { glow: true });
      k.tube('wood', [0.045 * s, 0.055 * s, 0.08 * s], [x, y + 0.39 * s, 0.04]);
    };
    const jar = (c, x, y, h) => {
      k.tube(c, [0.12, 0.12, h], [x, y, 0.05], { glow: true });
      k.tube('bronze', [0.13, 0.13, 0.07], [x, y + h, 0.05]);
    };
    flask('toxic', -0.72, 1.65, 1.15); flask('berry', -0.34, 1.65); jar('grape', 0.02, 1.65, 0.36); flask('mango', 0.36, 1.65, 0.9); flask('screen', 0.72, 1.65, 1.15);
    jar('screen', -0.76, 0.91, 0.3); flask('pink', -0.46, 0.91, 0.95);
    // 一罐会转来转去的眼珠
    for (const [x, y] of [[-0.02, 0.92], [0.2, 0.93], [0.09, 1.1]]) {
      const n = Math.round(y * 100);
      const e = k.part(`eye${n}`, [x, y + 0.1, 0.06]);
      e.ball('white', [0.21, 0.21, 0.21], [0, -0.105, 0]);
      e.ball('jade', [0.11, 0.11, 0.04], [0, -0.055, 0.09], { line: false });
      e.ball('ink', [0.055, 0.055, 0.03], [0, -0.0275, 0.108], { line: false });
    }
    k.tube('cloud', [0.27, 0.27, 0.48], [0.09, 0.91, 0.02], { glass: true });
    flask('orange', 0.58, 0.91, 1.1);
    jar('goo', 0.84, 0.91, 0.24);
    // 最下面：骷髅头和旧书
    k.ball('cream', [0.38, 0.34, 0.36], [-0.62, 0.22, 0.04]);
    k.box('cream', [0.22, 0.13, 0.2], [-0.62, 0.15, 0.1], { round: 0.03 });
    for (const s of [-1, 1]) k.ball('ink', [0.1, 0.11, 0.05], [-0.62 + s * 0.085, 0.32, 0.205], { line: false });
    [['berry', 0.46], ['indigo', 0.4], ['jade', 0.5], ['clay', 0.42], ['slate', 0.47]].forEach(([c, h], i) => k.box(c, [0.12, h, 0.36], [-0.18 + i * 0.13, 0.15, 0], { round: 0.015 }));
    k.box('grape', [0.13, 0.48, 0.36], [0.56, 0.16, 0], { round: 0.015, tilt: [0, 0, 16] });
  },
  // 三颗眼珠各看各的；被点到就一起盯着你
  live(parts, t, night, since) {
    ['92', '93', '110'].forEach((n, i) => {
      const e = parts[`eye${n}`];
      const look = since < 3 ? 0 : 1;
      e.rotation.y = look * Math.sin(Math.floor(t * 0.7 + i * 0.4) * 2.7 + i) * 0.7 - (1 - look) * 0.75;
      e.rotation.x = look * Math.sin(Math.floor(t * 0.6 + i * 0.3) * 1.9) * 0.4 - (1 - look) * 0.4;
    });
  },
};
