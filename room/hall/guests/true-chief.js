// 橡果：正牌盟主，也是 Yuki 的死党。知道 Yuki 在假扮盟主，乐得放假
const CAP = '#8a5a34';
const CLOAK = '#7f9a3e';

export default {
  name: '正牌盟主橡果',
  tall: 1.95,
  look: { skin: '#f3cfa6', hair: 'short', hairColor: '#c9803a', eyes: 'round', eyeColor: '#6b7a2c', top: 'tee', topColor: 'cream', bottomColor: 'walnut', shoeColor: 'bronze' },
  hello: '咦，我的椅子变高了？',
  interviews: [
    { hired: true, lines: [
      { them: '啊！你怎么来了？！', act: 'ouch' },
      { me: '散步路过。那是我的位子吧' },
      { them: '死党！再借我玩几天嘛', act: 'wave' },
      { me: '好啊，文件也归你批' },
      { them: '……录取！你来批！', act: 'laugh' },
    ] },
    { hired: true, lines: [
      { me: '我来应征……盟主？' },
      { them: '嘘！！不要说出去！', act: 'ouch' },
      { me: '放心，蜂蜜分我一半' },
      { them: '成交！死党录取！', act: 'laugh' },
    ] },
    { hired: true, lines: [
      { them: '请说明你和盟主的关系！' },
      { me: '我就是盟主' },
      { them: '错！是盟主的死党！录取！', act: 'laugh' },
      { me: '……这样说也对' },
    ] },
  ],
  says: ['当死党比当盟主轻松', '让 Yuki 玩吧，我在放假', '文件记得盖章哦', '蜂蜜？我什么都没看到', '王冠戴歪了……算了，可爱'],
  poked: ['嘘，今天我不是盟主', '真的印章在我这里，放心', 'Yuki 闯的祸？记我账上'],
  wear({ head, body }) {
    // 橡果帽：一圈圈鳞片，顶上一根弯弯的梗
    head.lathe(CAP, [[0, 0.44], [0.5, 0.42], [0.54, 0.48], [0.5, 0.62], [0.36, 0.78], [0.16, 0.87], [0, 0.88]], [0, 0, -0.03], { sides: 26 });
    for (const [n, r, y, s] of [[13, 0.5, 0.47, 0.2], [11, 0.42, 0.6, 0.19], [8, 0.28, 0.72, 0.17]]) {
      for (let i = 0; i < n; i++) {
        const a = ((i + (n % 2) / 2) / n) * Math.PI * 2;
        head.ball('bronze', [s, s * 0.8, 0.09], [Math.sin(a) * r, y, Math.cos(a) * r - 0.03], { line: false, tilt: [-(y - 0.4) * 130, (a * 180) / Math.PI, 0] });
      }
    }
    head.bar('walnut', [0, 0.85, -0.03], [0.05, 1.0, -0.03], 0.045);
    head.bar('walnut', [0.05, 1.0, -0.03], [0.15, 1.06, -0.03], 0.045, { end: 0.055 });
    head.flat('lime', [[0, 0], [0.09, 0.07], [0.12, 0.2], [0.03, 0.15]], 0.03, [0.03, 0.93, 0.0], { tilt: [0, 0, 40] });
    // 雀斑
    for (const s of [-1, 1]) for (const [x, y] of [[0.17, 0.17], [0.215, 0.145]]) head.ball('bronze', [0.022, 0.022, 0.015], [s * x, y, 0.335], { line: false, shade: 0 });
    // 叶子斗篷、橘色围巾
    body.lathe(CLOAK, [[0.33, 0.3], [0.3, 0.42], [0.2, 0.62], [0.13, 0.74]]);
    for (let i = 0; i < 10; i++) {
      const a = i * 36;
      const r = (a * Math.PI) / 180;
      body.flat(i % 2 ? 'leaf' : CLOAK, [[-0.1, 0.05], [0.1, 0.05], [0.07, -0.08], [0, -0.16], [-0.07, -0.08]], 0.03, [Math.sin(r) * 0.32, 0.3, Math.cos(r) * 0.32], { tilt: [-10, a, 0] });
    }
    body.ring('orange', [0.15, 0.06], [0, 0.67, 0], { tilt: [8, 0, 0] });
    body.box('orange', [0.1, 0.24, 0.05], [-0.12, 0.44, 0.23], { round: 0.02, tilt: [-24, 0, 6] });
    // 真的那枚徽章
    body.ball('gold', [0.18, 0.18, 0.05], [0.09, 0.4, 0.245], { tilt: [-22, 18, 0] });
    body.picture({ size: [0.13, 0.13], at: [0.1, 0.425, 0.278], tilt: [-22, 18, 0], draw(c, w, h) { c.fillStyle = '#5b3a29'; c.font = '900 11px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('真', w / 2, h / 2 + 0.5); } });
    // 盟主的大印章
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.ball('wood', [0.13, 0.13, 0.13], [0, 0.08, 0.1]);
    hand.tube('wood', [0.05, 0.05, 0.14], [0, -0.03, 0.1]);
    hand.box('darkwood', [0.24, 0.1, 0.22], [0, -0.12, 0.1], { round: 0.02 });
    hand.box('berry', [0.22, 0.03, 0.2], [0, -0.15, 0.1], { round: 0.01, line: false });
  },
};
