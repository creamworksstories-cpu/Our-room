// 暗黑料理使者：看错招募海报的厨师
const COAT = '#4a3d5e';

export default {
  name: '暗黑料理使者',
  tall: 2.05,
  look: { skin: '#e8c4a4', hair: 'short', hairColor: '#4b5a3a', eyes: 'smile', top: 'tee', topColor: COAT, bottomColor: 'ink', shoeColor: 'ink' },
  hello: '听说这里招暗黑……料理？',
  interviews: [
    { hired: true, lines: [
      { them: '是暗黑使者啦！' },
      { me: '我也会做蜂蜜蛋糕' },
      { them: '……' },
      { them: '录取！马上录取！', act: 'laugh' },
      { me: '大概不会爆炸' },
    ] },
    { hired: false, lines: [
      { me: '先尝一口嘛，蜂蜜味的' },
      { them: '蜂蜜？！啊——呜' },
      { them: '……我看到星星了', act: 'ouch' },
      { me: '客人都这么说' },
    ] },
  ],
  says: ['锅里在动，是正常的', '今天的汤会说话', '谁要第一个试吃？', '秘方是……我也不知道'],
  poked: ['来得正好，尝一口？', '别碰锅，它在睡觉'],
  wear({ head, body, kit }) {
    head.tube('#e9e2f0', [0.36, 0.38, 0.2], [0, 0.5, -0.03], { round: 0.04 });
    for (const [x, z, s] of [[-0.2, 0.08, 1], [0.2, 0.08, 1], [0, -0.2, 1.05], [0, 0.16, 0.9]]) head.ball('#e9e2f0', [0.44 * s, 0.36 * s, 0.44 * s], [x, 0.64, z - 0.03]);
    head.tube(COAT, [0.375, 0.375, 0.08], [0, 0.5, -0.03], { round: 0.02, line: false });
    // 翘胡子
    for (const s of [-1, 1]) { head.bar('#4b5a3a', [s * 0.02, 0.16, 0.37], [s * 0.14, 0.15, 0.36], 0.028); head.bar('#4b5a3a', [s * 0.14, 0.15, 0.36], [s * 0.2, 0.22, 0.33], 0.022, { end: 0.008 }); }
    // 围裙和领巾，围裙上有一块可疑的污渍
    body.box('cream', [0.3, 0.34, 0.05], [0, 0.26, 0.19], { round: 0.03, tilt: [-6, 0, 0] });
    body.ball('goo', [0.12, 0.1, 0.03], [0.05, 0.34, 0.225], { line: false });
    body.ring('berry', [0.14, 0.05], [0, 0.68, 0.01], { tilt: [12, 0, 0] });
    // 冒着绿泡泡的锅
    const pot = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    pot.bar('ink', [0, 0, 0], [0, 0.02, 0.18], 0.03);
    pot.lathe('ink', [[0, -0.1], [0.14, -0.1], [0.19, 0.02], [0.18, 0.1], [0.21, 0.12]], [0, 0, 0.36]);
    pot.tube('toxic', [0.17, 0.17, 0.02], [0, 0.08, 0.36], { glow: true, line: false });
    for (let i = 0; i < 3; i++) kit.part(`bubble${i}`, [-0.28, 0.6, 0.4]).ball('toxic', [0.1, 0.1, 0.1], [0, -0.05, 0], { glow: true, line: false });
  },
  live(parts, t) {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.55 + i / 3) % 1;
      parts[`bubble${i}`].position.set(-0.29 + Math.sin(k * 7 + i) * 0.06, 0.56 + k * 0.55, 0.4);
      parts[`bubble${i}`].scale.setScalar(Math.sin(k * Math.PI) + 0.001);
    }
  },
};
