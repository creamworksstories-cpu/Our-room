// 睡不醒的魔王：必杀技是让大家一起午睡
const PJ = '#8fa6e8';
const CAP = '#5669cf';

export default {
  name: '睡不醒的魔王',
  tall: 1.85,
  look: { skin: '#ffe3d0', hair: 'curly', hairColor: '#d9d4ee', eyes: 'smile', top: 'dress', topColor: PJ, shoeColor: 'white' },
  hello: 'Zzz……啊，到了吗？',
  interviews: [
    { hired: true, lines: [
      { them: '说！你的必杀技是什么？' },
      { me: '让全世界，一起午睡……' },
      { them: '太可怕了！！', act: 'ouch' },
      { them: '录取！' },
      { me: '那我先睡了……Zzz' },
    ] },
    { hired: false, lines: [
      { them: '喂，醒醒！面试了！' },
      { me: 'Zzz……再五分钟……' },
      { them: '…………' },
      { them: '下一位！！' },
    ] },
  ],
  says: ['Zzz……', '再五分钟……', '开会了吗？……Zzz', '枕头，软软的……'],
  poked: ['唔……还没天亮……', '嘘，在开会（睡觉）'],
  wear({ head, body, kit }) {
    head.lathe(CAP, [[0.43, 0], [0.42, 0.1], [0.33, 0.26], [0.2, 0.4], [0, 0.46]], [0, 0.42, -0.04]);
    head.ring('white', [0.42, 0.06], [0, 0.39, -0.03]);
    head.bar(CAP, [0.02, 0.82, -0.06], [0.36, 0.86, 0.02], 0.13, { end: 0.08 });
    head.bar(CAP, [0.36, 0.86, 0.02], [0.52, 0.62, 0.08], 0.08, { end: 0.04 });
    head.ball('mango', [0.16, 0.16, 0.16], [0.53, 0.48, 0.09]);
    // 小魔王角和流口水
    for (const s of [-1, 1]) head.tube('berry', [0.055, 0.008, 0.16], [s * 0.28, 0.62, 0.2], { tilt: [18, 0, s * -22], round: 0.005, sides: 8 });
    head.ball('screen', [0.045, 0.1, 0.03], [0.07, 0.03, 0.35], { line: false });
    // 睡衣上的星星和抱着的枕头
    for (const [x, y, z] of [[-0.12, 0.36, 0.26], [0.13, 0.42, 0.22], [0.02, 0.28, 0.3]]) body.ball('mango', [0.06, 0.06, 0.03], [x, y, z], { line: false });
    const hand = body.parts.armL.part('pillow', [0.12, -0.24, 0.04]);
    hand.box('white', [0.44, 0.3, 0.16], [0.04, -0.2, 0.04], { round: 0.07, tilt: [0, 30, 14] });
    hand.box('pink', [0.45, 0.05, 0.17], [0.04, -0.08, 0.04], { round: 0.02, tilt: [0, 30, 14], line: false });
    for (let i = 0; i < 3; i++) {
      const z = kit.part(`z${i}`, [0.4, 1.4, 0.2]);
      for (const [a, b] of [[[-0.05, 0.1, 0], [0.05, 0.1, 0]], [[0.05, 0.1, 0], [-0.05, 0, 0]], [[-0.05, 0, 0], [0.05, 0, 0]]]) z.bar('white', a, b, 0.017, { glow: true });
    }
  },
  live(parts, t, act) {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.3 + i / 3) % 1;
      const z = parts[`z${i}`];
      z.visible = act === 'sit' || act === 'idle' || act === 'talk';
      z.position.set(0.36 + k * 0.4 + Math.sin(k * 6) * 0.06, 1.35 + k * 0.6, 0.2);
      z.scale.setScalar((0.5 + k * 1.1) * Math.min(1, (1 - k) * 4) + 0.001);
    }
  },
};
