// yuki。造型已经设计好了：yuki 加入时只要在 git 补上 GitHub 名字，没说要换就别动样子。
// 灵感来自动画里元气满满的龙族魔王：粉色双马尾、小红角、小龙翅膀。
const HAIR = '#f7a3c6';
const TIP = '#fcc9dd';
const WING = '#7a4fb0';

export default {
  name: 'yuki',
  git: [],
  at: [3.6, 5.6],
  look: {
    skin: '#ffe3d0',
    hair: 'twintails',
    hairColor: HAIR,
    eyes: 'cat',
    eyeColor: '#3f8fe0',
    top: 'dress',
    topColor: '#4b3569',
    shoeColor: 'ink',
    hat: 'none',
  },
  says: ['我来啦！一起玩吧！', '哼哼，我可是很厉害的', '有没有蜂蜜？', '火锅我要吃三碗！'],

  wear({ head, body }) {
    // 双马尾加长，发尾颜色浅一点，绑黑色蝴蝶结
    for (const s of [-1, 1]) {
      const o = { tilt: [0, 0, s * 9] };
      head.lathe(HAIR, [[0.075, -0.8], [0.115, -0.62], [0.155, -0.36], [0.172, -0.14], [0.13, 0.02], [0, 0.07]], [s * 0.5, 0.34, -0.1], o);
      head.lathe(TIP, [[0, -1.02], [0.035, -0.96], [0.078, -0.8], [0.06, -0.78]], [s * 0.5, 0.34, -0.1], o);
      head.ball('ink', [0.15, 0.15, 0.15], [s * 0.42, 0.35, -0.09]);
      for (const d of [-1, 1]) head.ball('ink', [0.09, 0.2, 0.15], [s * 0.45 + d * 0.03, 0.37, -0.09 + d * 0.11], { tilt: [d * 42, 0, 0] });
    }
    // 额头的小红角
    head.tube('#d5304c', [0.062, 0.006, 0.23], [0, 0.6, 0.27], { tilt: [16, 0, 0], round: 0.01, sides: 10 });
    // 虎牙
    head.tube('white', [0.004, 0.02, 0.042], [0.026, 0.142, 0.345], { line: false, round: 0.002, sides: 6 });

    // 小洋装：粉色裙边、胸前蝴蝶结和金扣
    body.ring('pink', [0.302, 0.024], [0, 0.232, 0]);
    for (const s of [-1, 1]) body.ball('berry', [0.13, 0.1, 0.06], [s * 0.065, 0.6, 0.155], { tilt: [0, 0, s * 16] });
    body.ball('gold', [0.055, 0.055, 0.05], [0, 0.622, 0.175]);

    // 过膝袜和手环
    for (const leg of ['legL', 'legR']) {
      body.parts[leg].bar('ink', [0, -0.09, 0], [0, -0.23, 0], 0.079);
      body.parts[leg].ring('pink', [0.074, 0.013], [0, -0.075, 0], { line: false });
    }
    body.parts.armL.ring('gold', [0.055, 0.016], [0.088, -0.2, 0.003], { tilt: [0, 0, 26] });
    body.parts.armR.ring('gold', [0.055, 0.016], [-0.088, -0.2, 0.003], { tilt: [0, 0, -26] });

    // 小龙翅膀
    const wing = [[0, 0], [0.14, 0.32], [0.44, 0.54], [0.6, 0.32], [0.66, 0.05], [0.49, 0.1], [0.41, -0.09], [0.27, 0.01], [0.16, -0.14]];
    for (const s of [-1, 1]) {
      const o = { tilt: [0, s * 20, 0] };
      body.flat(WING, wing.map(([x, y]) => [x * s, y]), 0.03, [s * 0.06, 0.52, -0.17], o);
      body.bar('ink', [s * 0.06, 0.52, -0.17], [s * 0.473, 1.06, -0.32], 0.026, { end: 0.014 });
    }
  },
};
