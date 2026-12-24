// 蜗牛信使：专送急件，每一封都迟到好几年
const SKIN = '#d9e39a';
const SHELL = '#ee8f5a';

export default {
  name: '蜗牛信使',
  tall: 1.95,
  look: { skin: SKIN, top: 'tee', topColor: '#5fa8c9', bottomColor: SKIN, shoeColor: '#b9c86f' },
  hello: '急件！三年前寄出的！',
  interviews: [
    { hired: true, lines: [
      { them: '快念快念！' },
      { me: '「小心，明天有敌人来袭」' },
      { them: '……三年前的明天？！', act: 'ouch' },
      { me: '我已经很赶了' },
      { them: '录取！坏消息都归你送！', act: 'laugh' },
    ] },
    { hired: true, lines: [
      { me: '橡果给你的信' },
      { them: '写什么写什么？' },
      { me: '「帮我顾一下盟主厅」' },
      { them: '看！我是有授权的！录取！', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { them: '紧急任务！马上出发！' },
      { me: '好的，我后年回来' },
      { them: '……下一位！' },
    ] },
  ],
  says: ['冲啊——（很慢）', '你的信，明年会到', '壳里还有八百封', '不要催，会缩进去'],
  poked: ['签收一下，谢谢', '啊，这封就是你的！'],
  wear({ head, body, kit }) {
    head.groups = {};
    const eyes = head.parts.eyes;
    eyes.groups = {};
    head.ball(SKIN, [0.76, 0.66, 0.72], [0, -0.02, 0], { detail: true, shade: 0.06 });
    // 长在触角上的眼睛
    for (const s of [-1, 1]) {
      head.bar(SKIN, [s * 0.14, 0.55, 0.12], [s * 0.22, 0.84, 0.16], 0.05);
      head.ball('white', [0.24, 0.24, 0.22], [s * 0.23, 0.78, 0.17]);
      head.ball('ink', [0.12, 0.14, 0.04], [s * 0.225, 0.825, 0.268], { line: false });
      head.ball('white', [0.04, 0.045, 0.02], [s * 0.225 - 0.025, 0.9, 0.288], { line: false });
      head.ball('#f7a58c', [0.14, 0.08, 0.03], [s * 0.24, 0.18, 0.28], { line: false, shade: 0, tilt: [8, s * 40, 0] });
    }
    for (const [a, b] of [[[-0.1, 0.22, 0.345], [0, 0.18, 0.36]], [[0, 0.18, 0.36], [0.1, 0.22, 0.345]]]) head.bar('#7f8a45', a, b, 0.014, { line: false });
    // 邮差帽
    head.tube('berry', [0.27, 0.3, 0.13], [0, 0.6, -0.12], { round: 0.03, tilt: [-10, 0, 0] });
    head.ball('gold', [0.09, 0.09, 0.04], [0, 0.62, 0.15], { line: false });
    // 背上的大壳
    body.ball(SHELL, [0.74, 1.12, 1.06], [0, 0.16, -0.5]);
    for (const s of [-1, 1]) for (const [r, x] of [[0.4, 0.25], [0.26, 0.32], [0.12, 0.36]]) body.ring('cream', [r, 0.045], [s * x, 0.7, -0.5], { tilt: [0, 0, 90], line: false });
    // 斜背的邮包，塞满信
    body.bar('berry', [-0.13, 0.7, 0.12], [0.03, 0.56, 0.2], 0.028, { line: false });
    body.bar('berry', [0.03, 0.56, 0.2], [0.24, 0.42, 0.16], 0.028, { line: false });
    body.box('berry', [0.12, 0.24, 0.3], [0.28, 0.24, 0.04], { round: 0.04 });
    for (const [z, a] of [[-0.03, -8], [0.06, 10]]) body.box('white', [0.03, 0.16, 0.14], [0.28, 0.4, z], { round: 0.008, tilt: [a, 0, 0] });
    // 手上的急件
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.box('white', [0.34, 0.23, 0.03], [0, -0.04, 0.12], { round: 0.012 });
    for (const s of [-1, 1]) hand.bar('grey', [s * 0.15, 0.17, 0.138], [0, 0.06, 0.14], 0.009, { line: false });
    hand.ball('berry', [0.08, 0.08, 0.03], [0, 0.03, 0.135], { line: false });
  },
};
