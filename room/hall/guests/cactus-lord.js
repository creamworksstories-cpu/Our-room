// 仙人掌魔王：最想要的是一个抱抱
const GREEN = '#5fae62';

export default {
  name: '仙人掌魔王',
  tall: 1.75,
  look: { skin: GREEN, eyes: 'round', eyeColor: '#2f7550', top: 'dress', topColor: '#cf7148', shoeColor: '#8a5638' },
  hello: '谁……谁要抱抱？',
  interviews: [
    { hired: true, lines: [
      { them: '来！抱一个！', act: 'wave' },
      { me: '真的吗？从来没有人……', act: 'wave' },
      { them: '💥 好痛！！……录取！', act: 'ouch' },
      { me: '呜呜，我会努力的' },
    ] },
    { hired: true, lines: [
      { them: '你有什么弱点？' },
      { me: '不能浇太多水' },
      { them: '好，开会不给你喝水！录取！', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { me: '我可以坐那张软垫吗？' },
      { them: '啊！垫子破了！！', act: 'ouch' },
      { me: '对不起……我先回沙漠' },
    ] },
  ],
  says: ['有人想抱抱吗？', '今天开花了', '离远一点，会痛哦', '沙漠没有这么多朋友'],
  poked: ['小心手！', '你、你愿意靠近我？'],
  wear({ head, body }) {
    head.groups = {};
    head.ball(GREEN, [0.8, 0.78, 0.74], [0, -0.06, 0], { detail: true, shade: 0.1 });
    for (const a of [-1.15, -0.72, 0.72, 1.15]) head.ball('#7cc57a', [0.05, 0.6, 0.04], [Math.sin(a) * 0.385, 0.03, Math.cos(a) * 0.36], { line: false, tilt: [0, (a * 180) / Math.PI, 0] });
    for (const s of [-1, 1]) head.ball('#f59a8a', [0.13, 0.07, 0.02], [s * 0.25, 0.15, 0.275], { line: false, shade: 0, tilt: [16, s * 41, 0] });
    head.bar('#2d5a35', [-0.05, 0.15, 0.36], [0, 0.135, 0.37], 0.012, { line: false });
    head.bar('#2d5a35', [0, 0.135, 0.37], [0.05, 0.15, 0.36], 0.012, { line: false });
    // 刺
    for (const [a, y] of [[-0.95, 0.42], [0.95, 0.42], [-0.5, 0.58], [0.5, 0.58], [-1.35, 0.2], [1.35, 0.2], [0, 0.55], [2.2, 0.4], [-2.2, 0.4], [3.1, 0.3]]) {
      const r = 0.4 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.33) / 0.42) ** 2));
      head.bar('cream', [Math.sin(a) * r * 0.95, y, Math.cos(a) * r * 0.9], [Math.sin(a) * (r + 0.1), y + 0.03, Math.cos(a) * (r + 0.1)], 0.018, { end: 0.004, line: false, sides: 5 });
    }
    // 头顶的花和两只小手臂
    for (let i = 0; i < 6; i++) { const a = i * 1.047; head.ball('pink', [0.17, 0.08, 0.17], [Math.sin(a) * 0.12, 0.7, Math.cos(a) * 0.12]); }
    head.ball('mango', [0.13, 0.1, 0.13], [0, 0.74, 0]);
    for (const s of [-1, 1]) { head.bar(GREEN, [s * 0.36, 0.28, -0.02], [s * 0.54, 0.32, -0.02], 0.075); head.bar(GREEN, [s * 0.54, 0.32, -0.02], [s * 0.55, 0.5, -0.02], 0.075); }
    // 花盆
    body.lathe('clay', [[0.2, 0.2], [0.3, 0.52], [0.34, 0.52], [0.34, 0.64], [0.28, 0.64], [0.27, 0.56]]);
  },
};
