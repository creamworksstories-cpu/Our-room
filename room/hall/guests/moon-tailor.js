// 月亮裁缝：Yuki 的披风就是跟他租的，来收租
const NIGHT = '#3f4a8a';
const MOON = '#ffe9a8';

// 一弯月亮的轮廓
const crescent = (r) => {
  const p = [];
  for (let i = 0; i <= 18; i++) { const a = -2.2 + (i / 18) * 4.4; p.push([-Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 1; i < 14; i++) { const a = 1.95 - (i / 14) * 3.9; p.push([0.28 * r - Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]); }
  return p;
};

export default {
  name: '月亮裁缝',
  tall: 2.05,
  look: { skin: '#cfd6f5', hair: 'bun', hairColor: '#f2f0fb', eyes: 'smile', top: 'dress', topColor: NIGHT, shoeColor: 'gold' },
  hello: '请问，谁租了披风没还？',
  interviews: [
    { hired: true, lines: [
      { them: '没、没看过什么披风！' },
      { me: '吊牌还挂在你胸前' },
      { them: '……录取！租金就免了吧！', act: 'laugh' },
      { me: '可以分期' },
    ] },
    { hired: false, lines: [
      { me: '披风逾期三天了' },
      { them: '下一位！！下一位！！', act: 'ouch' },
      { me: '那我明天再来' },
    ] },
    { hired: true, lines: [
      { me: '橡果说，账单寄给你' },
      { them: '死党怎么可以这样！', act: 'ouch' },
      { me: '我帮你把下摆改短吧' },
      { them: '你人真好！录取！', act: 'laugh' },
    ] },
  ],
  says: ['下摆又拖地了……', '圆桌该配一块桌布', '线用完了，剪一点月光', '租金，我都记着呢'],
  poked: ['别动，我在量尺寸', '这件衣服，要改吗？'],
  wear({ head, body }) {
    // 歪戴在头上的大月亮
    head.flat(MOON, crescent(0.42), 0.12, [-0.1, 0.82, -0.1], { glow: true, tilt: [0, 0, -38] });
    for (const [x, y] of [[0.36, 0.78], [0.44, 1.02]]) head.ball('gold', [0.08, 0.08, 0.05], [x, y, -0.06], { glow: true, line: false });
    // 夜空长裙，下摆有星点
    body.lathe(NIGHT, [[0.35, 0.12], [0.3, 0.28], [0.19, 0.54], [0.14, 0.74]]);
    body.ring('gold', [0.345, 0.03], [0, 0.12, 0], { line: false });
    for (const [a, y, r] of [[-0.6, 0.3, 0.295], [0.1, 0.22, 0.32], [0.75, 0.33, 0.285], [-0.15, 0.42, 0.24], [1.5, 0.24, 0.315], [-1.4, 0.22, 0.32]]) body.ball(MOON, [0.05, 0.05, 0.04], [Math.sin(a) * r, y, Math.cos(a) * r], { line: false });
    // 挂在脖子上的皮尺
    body.ring('orange', [0.15, 0.035], [0, 0.69, 0], { tilt: [10, 0, 0] });
    for (const s of [-1, 1]) body.box('orange', [0.07, s > 0 ? 0.34 : 0.26, 0.02], [s * 0.1, s > 0 ? 0.34 : 0.42, 0.24], { round: 0.008, tilt: [-20, 0, s * 3] });
    // 大针和线
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.bar('steel', [0.03, -0.2, 0.12], [-0.22, 0.46, 0.18], 0.012, { end: 0.03 });
    hand.ring('steel', [0.045, 0.016], [-0.235, 0.49, 0.183], { tilt: [90, 0, 20] });
    hand.bar('berry', [-0.235, 0.5, 0.19], [-0.32, 0.3, 0.2], 0.013, { line: false });
    hand.bar('berry', [-0.32, 0.3, 0.2], [-0.24, 0.1, 0.2], 0.013, { line: false });
  },
};
