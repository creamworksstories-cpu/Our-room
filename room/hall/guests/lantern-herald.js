// 提灯使者：真正的暗黑使者，话很少，只有一盏灯
const CLOAK = '#3b3360';
const EDGE = '#5d5191';

export default {
  name: '提灯使者',
  tall: 1.85,
  look: { skin: '#2a2440', top: 'dress', topColor: CLOAK, shoeColor: 'ink' },
  hello: '……（提灯晃了一下）',
  interviews: [
    { hired: true, lines: [
      { them: '好神秘！你会什么？' },
      { me: '……会走夜路' },
      { them: '录取！晚上厕所归你带路', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { me: '请问，这里是暗黑组织吗' },
      { them: '当然！超级暗黑！', act: 'laugh' },
      { me: '可是，到处都在发光……' },
      { them: '……你明天再来，我去关灯' },
    ] },
  ],
  says: ['……', '（灯闪了一下）', '有人怕黑吗', '我一直都在'],
  poked: ['……（往后退了一步）', '灯，不可以摸'],
  wear({ head, body }) {
    // 斗篷帽子里一片黑，只看得到眼睛
    head.groups = {};
    const eyes = head.parts.eyes;
    eyes.groups = {};
    head.ball('#1b1630', [0.7, 0.66, 0.6], [0, 0.0, 0.02], { detail: true, shade: 0 });
    for (const s of [-1, 1]) eyes.ball('mango', [0.12, 0.15, 0.05], [s * 0.14, -0.06, 0.3], { glow: true, line: false, tilt: [0, s * 20, s * -8] });
    head.ball(CLOAK, [0.9, 0.88, 0.86], [0, -0.06, -0.06], { detail: true, warp: ([x, y, z]) => (z > 0.18 && Math.hypot(x, y + 0.03) < 0.33 ? [x * 0.97, y * 0.97, 0.1] : [x, y, z]) });
    head.ring(EDGE, [0.33, 0.05], [0, 0.28, 0.21], { tilt: [84, 0, 0] });
    head.lathe(CLOAK, [[0.24, 0], [0.17, 0.16], [0.07, 0.34], [0, 0.44]], [0, 0.68, -0.14], { tilt: [-28, 0, 0] });
    body.ring(EDGE, [0.19, 0.055], [0, 0.66, 0]);
    body.lathe(CLOAK, [[0.33, 0.04], [0.3, 0.2], [0.22, 0.5], [0.16, 0.72]]);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 360; const r = (a * Math.PI) / 180; body.flat(CLOAK, [[-0.13, 0], [0.13, 0], [0, -0.1]], 0.03, [Math.sin(r) * 0.325, 0.1, Math.cos(r) * 0.325], { tilt: [0, a, 0] }); }
    // 提灯
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.bar('darkwood', [0, -0.02, -0.12], [0, 0.12, 0.42], 0.026);
    hand.bar('gold', [0, 0.12, 0.4], [0, 0.0, 0.4], 0.012, { line: false });
    hand.tube('gold', [0.1, 0.03, 0.07], [0, -0.07, 0.4], { sides: 8 });
    hand.tube('mango', [0.08, 0.08, 0.17], [0, -0.23, 0.4], { glow: true, sides: 8 });
    hand.tube('gold', [0.1, 0.1, 0.04], [0, -0.27, 0.4], { sides: 8 });
  },
};
