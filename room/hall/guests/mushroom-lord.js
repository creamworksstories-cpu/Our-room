// 蘑菇魔王：自称有孢子大军，其实都很害羞
export default {
  name: '蘑菇魔王',
  tall: 1.95,
  look: { skin: '#fff1dc', eyes: 'round', eyeColor: '#8a3a3a', top: 'dress', topColor: '#f3e2c4', shoeColor: '#c78a57' },
  hello: '吾乃孢子大军之王！',
  interviews: [
    { hired: true, lines: [
      { them: '哦！大军在哪里？' },
      { me: '在我帽子里，他们怕生……' },
      { them: '好可爱！录取！', act: 'laugh' },
    ] },
    { hired: true, lines: [
      { them: '你可以加进火锅里吗？' },
      { me: '……可以不要吗' },
      { them: '开玩笑的！录取！', act: 'laugh' },
      { me: '（刚刚有认真在看我）' },
    ] },
    { hired: false, lines: [
      { me: '本王今天会下孢子雨！' },
      { them: '哈……哈……哈啾！！', act: 'ouch' },
      { them: '你先回去，等我好了再来' },
    ] },
  ],
  says: ['孢子们，稍息！', '这里湿度刚刚好', '不要看锅子，不要看锅子', '帽子里有人在说话'],
  poked: ['别拍！会掉粉！', '大军！……怎么都躲起来了'],
  wear({ head, body, kit }) {
    head.groups = {};
    head.ball('#fff1dc', [0.76, 0.7, 0.72], [0, -0.03, 0], { detail: true, shade: 0.06 });
    for (const s of [-1, 1]) head.ball('#ffb09d', [0.13, 0.07, 0.02], [s * 0.24, 0.15, 0.265], { line: false, shade: 0, tilt: [16, s * 41, 0] });
    head.ball('#a5463e', [0.13, 0.07, 0.03], [0, 0.12, 0.33], { line: false, shade: 0 });
    // 大蘑菇帽
    head.lathe('cream', [[0, 0.5], [0.62, 0.42], [0.66, 0.47]], [0, 0, -0.02]);
    head.lathe('berry', [[0.67, 0.44], [0.7, 0.54], [0.6, 0.78], [0.38, 0.97], [0.14, 1.05], [0, 1.06]], [0, 0, -0.02], { sides: 28 });
    for (const [a, e, r] of [[0.2, 0.62, 0.22], [1.2, 0.72, 0.18], [-0.9, 0.7, 0.2], [2.3, 0.62, 0.2], [3.6, 0.66, 0.22], [0.5, 0.92, 0.18]]) {
      const far = e > 0.85 ? 0.43 : 0.655 - (e - 0.6) * 0.35;
      head.ball('white', [r, r, 0.07], [Math.sin(a) * far, e - r / 2, Math.cos(a) * far - 0.02], { line: false, tilt: [e > 0.85 ? -62 : -28, (a * 180) / Math.PI, 0] });
    }
    // 王冠别针和小披肩
    body.lathe('berry', [[0.26, 0.5], [0.24, 0.6], [0.15, 0.73], [0.12, 0.74]]);
    body.ball('gold', [0.09, 0.09, 0.05], [0, 0.56, 0.24], { line: false });
    // 从帽子边探出头的孢子兵
    for (const [i, a] of [[0, 0.95], [1, -0.6]]) {
      const p = kit.part(`spore${i}`, [Math.sin(a) * 0.52, 1.52, Math.cos(a) * 0.52]);
      p.ball('cream', [0.13, 0.14, 0.13], [0, 0, 0]);
      p.lathe('screen', [[0, 0.08], [0.11, 0.08], [0.07, 0.17], [0, 0.19]], [0, 0, 0], { sides: 12 });
      for (const s of [-1, 1]) p.ball('ink', [0.022, 0.032, 0.02], [Math.sin(a) * 0.055 + s * 0.026 * Math.cos(a), 0.05, Math.cos(a) * 0.055 - s * 0.026 * Math.sin(a)], { line: false });
    }
  },
  // 孢子兵偶尔偷看一眼
  live(parts, t, act) {
    for (let i = 0; i < 2; i++) {
      const up = Math.min(1, Math.max(0, Math.sin(t * 0.8 + i * 2.6) * 3 - 1.2)) * (act === 'walk' ? 0 : 1);
      parts[`spore${i}`].position.y = 1.28 + up * 0.22;
      parts[`spore${i}`].visible = up > 0.02;
    }
  },
};
