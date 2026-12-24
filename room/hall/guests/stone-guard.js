// 守门石像：在森林门口站了三百年，头上被鸟做了窝
const STONE = '#a9a39c';
const DARK = '#8b857f';

export default {
  name: '守门石像',
  tall: 1.9,
  look: { skin: STONE, eyes: 'round', eyeColor: '#4f9e4b', top: 'tee', topColor: STONE, bottomColor: DARK, shoeColor: DARK },
  hello: '我站了三百年，想坐一下',
  interviews: [
    { hired: true, lines: [
      { them: '你的优点是什么？' },
      { me: '不会走开' },
      { them: '那缺点呢？' },
      { me: '……也不会走开' },
      { them: '太可靠了！录取！', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { me: '请先出示通行证' },
      { them: '我是盟主欸！' },
      { me: '橡果每次都有带' },
      { them: '……退件！！', act: 'stab' },
    ] },
  ],
  says: ['坐下来，原来是这样', '头上那位，是租客', '三百年来第一次开会', '慢慢来，不急'],
  poked: ['嗯？……一百年前你来过', '小声点，鸟在睡觉'],
  wear({ head, body, kit }) {
    // 方方的石头脑袋
    head.groups = {};
    head.box(STONE, [0.82, 0.68, 0.66], [0, 0, 0], { round: 0.13 });
    head.box(DARK, [0.72, 0.12, 0.1], [0, 0.42, 0.31], { round: 0.04 });
    head.box(DARK, [0.12, 0.13, 0.08], [0, 0.17, 0.33], { round: 0.03, line: false });
    head.box('slate', [0.2, 0.03, 0.02], [0, 0.09, 0.33], { round: 0.008, line: false });
    for (const [a, b] of [[[0.36, 0.6, 0.335], [0.27, 0.53, 0.35]], [[0.27, 0.53, 0.35], [0.31, 0.44, 0.35]]]) head.bar('slate', a, b, 0.012, { line: false });
    // 青苔
    for (const [x, y, z, w] of [[-0.3, 0.6, 0.18, 0.34], [-0.38, 0.42, 0.24, 0.18], [0.3, 0.62, -0.1, 0.36], [0.4, 0.05, 0.12, 0.16]]) head.ball('lime', [w, 0.13, w * 0.9], [x, y, z], { line: false });
    // 鸟窝
    head.lathe('wood', [[0, 0.64], [0.18, 0.64], [0.27, 0.8], [0.21, 0.8], [0.14, 0.72], [0, 0.72]], [0.02, 0, -0.02], { sides: 14 });
    for (const a of [0.4, 1.7, 3.0, 4.4, 5.5]) head.bar('darkwood', [Math.sin(a) * 0.25 + 0.02, 0.7, Math.cos(a) * 0.25 - 0.02], [Math.sin(a + 0.9) * 0.29 + 0.02, 0.8, Math.cos(a + 0.9) * 0.29 - 0.02], 0.018, { line: false });
    const bird = head.part('bird', [0.02, 0.74, -0.02]);
    bird.ball('sky', [0.24, 0.22, 0.26], [0, 0, 0]);
    bird.tube('orange', [0.035, 0.004, 0.08], [0, 0.11, 0.12], { tilt: [90, 0, 0], sides: 6, round: 0.003 });
    for (const s of [-1, 1]) bird.ball('ink', [0.03, 0.035, 0.02], [s * 0.055, 0.12, 0.105], { line: false });
    bird.ball('white', [0.13, 0.1, 0.05], [0, 0.02, 0.1], { line: false });
    // 石头身体
    body.box(STONE, [0.46, 0.38, 0.36], [0, 0.36, 0], { round: 0.08, taper: [0.8, 0.8] });
    body.ball('lime', [0.2, 0.12, 0.08], [-0.12, 0.38, 0.16], { line: false });
    body.box('slate', [0.05, 0.16, 0.02], [0.08, 0.46, 0.17], { round: 0.008, line: false, tilt: [-8, 0, 24] });
    // 石长矛，上面长了一朵小花
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.bar('darkwood', [0, -0.06, 0.08], [0, 0.78, 0.08], 0.03);
    hand.flat('slate', [[0, 0.24], [0.09, 0.04], [0.04, -0.05], [-0.04, -0.05], [-0.09, 0.04]], 0.05, [0, 0.82, 0.08]);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; hand.ball('pink', [0.07, 0.07, 0.03], [Math.sin(a) * 0.045, 0.6 + Math.cos(a) * 0.045, 0.12], { line: false }); }
    hand.ball('mango', [0.05, 0.05, 0.04], [0, 0.61, 0.13], { line: false });
  },
  // 小鸟偶尔探头左看右看
  live(parts, t, act) {
    const up = act === 'ouch' || act === 'walk' ? 1 : Math.max(0, Math.min(1, Math.sin(t * 0.7) * 3));
    parts.bird.position.y = 0.68 + up * 0.09;
    parts.bird.rotation.y = Math.sin(t * 1.9) * 0.7;
  },
};
