// Yuki。造型已经设计好了：Yuki 加入时只要在 git 补上 GitHub 名字，没说要换就别动样子。
// 灵感来自动画里元气满满的龙族魔王：粉色双马尾、小红角、龙翅膀，现在穿的是龙女战斗服。
const HAIR = '#f7a3c6';
const TIP = '#fcc9dd';
const WING = '#7a4fb0';
const CLOTH = '#3a2b55';   // 底下的深紫布料和护手
const ARMOR = '#d23b55';   // 红色铠甲
const RED = '#d5304c';     // 龙角、龙爪
const GEM = '#7fe3f0';     // 胸前的宝石

export default {
  name: 'Yuki',
  git: [],
  at: [3.6, 5.6],
  look: {
    skin: '#ffe3d0',
    hair: 'twintails',
    hairColor: HAIR,
    eyes: 'cat',
    eyeColor: '#3f8fe0',
    top: 'dress',
    topColor: CLOTH,
    shoeColor: ARMOR,
    hat: 'none',
  },
  says: ['我来啦！一起玩吧！', '哼哼，我可是很厉害的', '有没有蜂蜜？', '谁要跟我比一场？'],

  wear({ head, body }) {
    // 双马尾：一整条，发尾颜色浅一点，绑黑色蝴蝶结
    for (const s of [-1, 1]) {
      const o = { tilt: [-11, 0, s * 17] };
      head.lathe(HAIR, [[0.075, -0.8], [0.115, -0.62], [0.155, -0.36], [0.172, -0.14], [0.13, 0.02], [0, 0.07]], [s * 0.5, 0.34, -0.1], o);
      head.lathe(TIP, [[0, -1.02], [0.035, -0.96], [0.078, -0.8], [0.06, -0.78]], [s * 0.5, 0.34, -0.1], o);
      head.ball('ink', [0.15, 0.15, 0.15], [s * 0.42, 0.35, -0.09]);
      for (const d of [-1, 1]) head.ball('ink', [0.09, 0.2, 0.15], [s * 0.45 + d * 0.03, 0.37, -0.09 + d * 0.11], { tilt: [d * 42, 0, 0] });
    }
    // 龙角，底下一圈金箍
    head.tube(RED, [0.07, 0.006, 0.3], [0, 0.6, 0.27], { tilt: [16, 0, 0], round: 0.01, sides: 10 });
    head.ring('gold', [0.066, 0.018], [0, 0.605, 0.262], { tilt: [16, 0, 0] });
    // 虎牙
    head.tube('white', [0.004, 0.02, 0.042], [0.026, 0.142, 0.345], { line: false, round: 0.002, sides: 6 });

    // 胸甲：红甲金边，中间一颗发亮的宝石
    body.lathe(ARMOR, [[0.205, 0.45], [0.225, 0.52], [0.215, 0.62], [0.17, 0.72], [0.12, 0.74]]);
    body.ring('gold', [0.212, 0.03], [0, 0.42, 0]);
    body.ring('gold', [0.13, 0.024], [0, 0.71, 0]);
    body.ball('gold', [0.14, 0.15, 0.06], [0, 0.535, 0.19]);
    body.ball(GEM, [0.09, 0.1, 0.06], [0, 0.56, 0.21], { glow: true });

    // 裙甲：一圈像龙鳞的甲片，红色和深紫相间
    const scale = (k) => [[-0.09, 0], [0.09, 0], [0.1, -0.12], [0, -0.24], [-0.1, -0.12]].map(([x, y]) => [x * k, y * k]);
    for (let i = 0; i < 8; i++) {
      const deg = i * 45;
      const a = (deg * Math.PI) / 180;
      const at = (r) => [Math.sin(a) * r, 0.45, Math.cos(a) * r];
      const tilt = [-26, deg, 0];
      if (i % 2) body.flat(CLOTH, scale(1), 0.03, at(0.225), { tilt });
      else { body.flat('gold', scale(1.12), 0.024, at(0.232), { tilt }); body.flat(ARMOR, scale(0.86), 0.03, at(0.252), { tilt }); }
    }

    // 大肩甲带金刺，护手带龙爪
    for (const [name, s] of [['armL', 1], ['armR', -1]]) {
      const arm = body.parts[name];
      arm.ball(ARMOR, [0.27, 0.2, 0.27], [s * 0.05, -0.08, 0], { tilt: [0, 0, s * -20] });
      arm.ring('gold', [0.118, 0.022], [s * 0.066, -0.075, 0], { tilt: [0, 0, s * -20] });
      arm.tube('gold', [0.045, 0.004, 0.16], [s * 0.11, 0.055, 0], { tilt: [0, 0, s * -38], round: 0.005, sides: 8 });
      arm.lathe(CLOTH, [[0.055, -0.3], [0.075, -0.29], [0.112, -0.15], [0.09, -0.14]], [s * 0.035, 0, 0], { tilt: [0, 0, s * 18] });
      arm.ring('gold', [0.106, 0.02], [s * 0.082, -0.17, 0], { tilt: [0, 0, s * 18] });
      for (const z of [-0.045, 0, 0.045]) arm.tube(RED, [0.004, 0.026, 0.1], [s * 0.128, -0.38, z], { round: 0.003, sides: 6 });
    }

    // 战靴：红色护膝和金边
    for (const leg of ['legL', 'legR']) {
      const p = body.parts[leg];
      p.lathe(ARMOR, [[0.09, -0.29], [0.096, -0.2], [0.106, -0.1], [0.08, -0.09]]);
      p.ring('gold', [0.1, 0.02], [0, -0.12, 0]);
    }

    // 龙尾巴：越来越细，背上有刺，末端一个尖
    const tail = [[0, 0.34, -0.18], [0.05, 0.22, -0.36], [0.16, 0.15, -0.5], [0.31, 0.18, -0.58], [0.43, 0.29, -0.58]];
    for (let i = 0; i < 4; i++) body.bar(WING, tail[i], tail[i + 1], 0.095 - i * 0.018, { end: 0.077 - i * 0.018 });
    for (let i = 1; i < 4; i++) body.tube(RED, [0.036, 0.004, 0.11], [tail[i][0], tail[i][1] + 0.05, tail[i][2]], { round: 0.004, sides: 6 });
    body.tube(RED, [0.075, 0.005, 0.2], [0.47, 0.27, -0.58], { tilt: [0, 0, -35], round: 0.006, sides: 6 });

    // 龙翅膀
    const wing = [[0, 0], [0.14, 0.32], [0.44, 0.54], [0.6, 0.32], [0.66, 0.05], [0.49, 0.1], [0.41, -0.09], [0.27, 0.01], [0.16, -0.14]];
    for (const s of [-1, 1]) {
      body.flat(WING, wing.map(([x, y]) => [x * s, y]), 0.03, [s * 0.06, 0.54, -0.19], { tilt: [0, s * 30, 0] });
      body.bar('ink', [s * 0.06, 0.54, -0.19], [s * 0.441, 1.08, -0.41], 0.026, { end: 0.014 });
      body.tube(RED, [0.024, 0.003, 0.09], [s * 0.441, 1.07, -0.41], { round: 0.003, sides: 6, tilt: [0, 0, s * -20] });
    }
  },
};
