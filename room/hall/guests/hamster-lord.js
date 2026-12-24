// 仓鼠魔王：非常凶，嘴里总是塞着东西
const FUR = '#e0a25c';

export default {
  name: '仓鼠魔王',
  look: { skin: FUR, top: 'tee', topColor: '#6a3f8f', bottomColor: FUR, shoeColor: '#f6cfa8' },
  hello: '颤抖吧！吱！',
  interviews: [
    { hired: true, lines: [
      { me: '我一秒能跑一百圈！' },
      { them: '哇！跑去哪里？' },
      { me: '……原地' },
      { them: '有毅力！录取！', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { them: '你嘴巴里塞的是什么？' },
      { me: '没、没什么……吱' },
      { them: '那是我的蜂蜜！！出去！', act: 'stab' },
      { me: '💥 吱——！', act: 'ouch' },
    ] },
  ],
  says: ['吱！（很凶）', '瓜子，交出来', '我要转轮，大的', '统治世界！先吃点心'],
  poked: ['大胆！……右边一点，舒服', '不许摸！吱！'],
  wear({ head, body }) {
    head.groups = {};
    head.ball(FUR, [0.84, 0.72, 0.76], [0, -0.03, 0], { detail: true, shade: 0.06 });
    // 塞满东西的腮帮子
    for (const s of [-1, 1]) {
      head.ball('#fff3e0', [0.38, 0.33, 0.34], [s * 0.2, 0.02, 0.18]);
      head.ball('#ffa894', [0.12, 0.08, 0.03], [s * 0.3, 0.16, 0.315], { line: false, shade: 0, tilt: [0, s * 34, 0] });
      head.ball(FUR, [0.25, 0.25, 0.1], [s * 0.3, 0.55, -0.03], { tilt: [0, 0, s * -18] });
      head.ball('#f6b9a0', [0.15, 0.15, 0.06], [s * 0.305, 0.59, 0.03], { line: false, tilt: [0, 0, s * -18] });
      for (const y of [0.1, 0.18]) head.bar('ink', [s * 0.36, y + 0.06, 0.3], [s * 0.54, y * 1.5, 0.28], 0.008, { line: false });
    }
    head.ball('#f39bbd', [0.08, 0.06, 0.05], [0, 0.23, 0.36], { line: false });
    head.box('white', [0.09, 0.09, 0.03], [0, 0.08, 0.355], { round: 0.012, line: false });
    head.ball('#fff3e0', [0.24, 0.3, 0.12], [0, 0.42, 0.24], { line: false, tilt: [-24, 0, 0] });
    // 小王冠
    head.tube('gold', [0.13, 0.15, 0.08], [0, 0.66, -0.02], { round: 0.01 });
    for (let i = 0; i < 5; i++) { const a = i * 1.257; head.tube('gold', [0.035, 0.005, 0.1], [Math.sin(a) * 0.125, 0.72, Math.cos(a) * 0.125 - 0.02], { round: 0.003, sides: 6 }); }
    body.ball('#fff3e0', [0.26, 0.3, 0.1], [0, 0.34, 0.155], { line: false });
    body.ball(FUR, [0.12, 0.12, 0.12], [0, 0.32, -0.24]);
    // 披风和瓜子
    body.flat('berry', [[-0.16, 0], [0.16, 0], [0.32, -0.52], [-0.32, -0.52]], 0.03, [0, 0.72, -0.16], { tilt: [12, 0, 0] });
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.flat('ink', [[0, 0.17], [0.08, 0.02], [0.05, -0.08], [-0.05, -0.08], [-0.08, 0.02]], 0.06, [0, 0.0, 0.12]);
    for (const x of [-0.028, 0.028]) hand.box('white', [0.014, 0.13, 0.065], [x, -0.05, 0.12], { line: false, round: 0.004 });
  },
};
