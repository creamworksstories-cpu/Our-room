// 茶壶魔王：看起来一直在生气，其实只是水开了
const POT = '#2f9c90';
const TRIM = '#f8edd8';

export default {
  name: '茶壶魔王',
  tall: 1.95,
  look: { skin: POT, eyes: 'cat', eyeColor: '#cf7148', top: 'dress', topColor: TRIM, shoeColor: 'clay' },
  hello: '本王已经烧开了！',
  interviews: [
    { hired: true, lines: [
      { them: '你在生气吗？' },
      { me: '没有，这是正常温度' },
      { them: '那会泡蜂蜜茶吗？' },
      { me: '两匙，还是三匙？' },
      { them: '整罐！录取！', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { me: '本王的怒火，一百度！' },
      { them: '好烫好烫！退后！', act: 'ouch' },
      { me: '……有人要喝茶吗' },
      { them: '先放凉再来！' },
    ] },
  ],
  says: ['咕噜咕噜咕噜……', '开会要配茶，这是规矩', '橡果只喝温的', '谁动了本王的盖子？'],
  poked: ['烫！……你没事吧？', '再等三分钟就能喝'],
  wear({ head, body, kit }) {
    head.groups = {};
    head.ball(POT, [0.88, 0.72, 0.8], [0, -0.04, -0.03], { detail: true, shade: 0.08 });
    // 壶嘴、把手
    head.bar(POT, [0.36, 0.16, 0], [0.56, 0.3, 0.03], 0.12, { end: 0.08 });
    head.bar(POT, [0.56, 0.3, 0.03], [0.66, 0.52, 0.04], 0.08, { end: 0.055 });
    head.ring(TRIM, [0.05, 0.022], [0.665, 0.52, 0.04], { tilt: [0, 0, -20], line: false });
    head.ring(TRIM, [0.2, 0.045], [-0.5, 0.28, -0.03], { tilt: [90, 0, 0] });
    // 小花纹、嘴和红脸颊
    for (const s of [-1, 1]) head.ball('#f2a27f', [0.13, 0.08, 0.02], [s * 0.27, 0.14, 0.275], { line: false, shade: 0, tilt: [14, s * 40, 0] });
    head.ball('ink', [0.09, 0.05, 0.03], [0, 0.11, 0.345], { line: false, shade: 0 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; head.ball(TRIM, [0.08, 0.08, 0.03], [Math.sin(a) * 0.32, 0.53, Math.cos(a) * 0.29 - 0.03], { line: false, tilt: [-42, (a * 180) / Math.PI, 0] }); }
    // 会跳的盖子
    const lid = head.part('lid', [0, 0.63, -0.03]);
    lid.lathe(TRIM, [[0, 0], [0.25, 0], [0.26, 0.04], [0.17, 0.1], [0, 0.13]], [0, 0, 0]);
    lid.ball('clay', [0.13, 0.13, 0.13], [0, 0.11, 0]);
    // 桌布披风和茶包吊牌
    body.lathe('clay', [[0.27, 0.46], [0.2, 0.6], [0.14, 0.73]]);
    body.bar('white', [0.08, 0.64, 0.17], [0.12, 0.44, 0.24], 0.009, { line: false });
    body.box('mango', [0.12, 0.13, 0.02], [0.13, 0.32, 0.28], { round: 0.015, tilt: [-14, 10, 0] });
    // 茶杯
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    hand.tube(TRIM, [0.16, 0.17, 0.02], [0, -0.04, 0.16], { round: 0.008 });
    hand.lathe('clay', [[0, 0], [0.07, 0], [0.12, 0.1], [0.11, 0.13], [0.09, 0.09], [0, 0.08]], [0, -0.02, 0.16]);
    hand.tube('mango', [0.1, 0.1, 0.012], [0, 0.07, 0.16], { line: false });
    for (let i = 0; i < 4; i++) kit.part(`steam${i}`, [0.66, 1.3, 0.04]).ball('white', [0.16, 0.15, 0.16], [0, -0.07, 0], { glass: true, line: false });
  },
  // 冒烟、跳盖子，激动时更厉害
  live(parts, t, act) {
    const hot = act === 'laugh' || act === 'ouch' || act === 'cheer';
    const pop = hot || t % 5 < 1.1;
    parts.lid.position.y = 0.63 + (pop ? Math.abs(Math.sin(t * 17)) * 0.05 : 0);
    parts.lid.rotation.z = pop ? Math.sin(t * 23) * 0.1 : 0;
    for (let i = 0; i < 4; i++) {
      const k = (t * (hot ? 1 : 0.45) + i / 4) % 1;
      parts[`steam${i}`].position.set(0.68 + k * 0.16 + Math.sin(k * 6 + i) * 0.04, 1.3 + k * 0.55, 0.04);
      parts[`steam${i}`].scale.setScalar((0.4 + k) * Math.min(1, (1 - k) * 3) + 0.001);
    }
  },
};
