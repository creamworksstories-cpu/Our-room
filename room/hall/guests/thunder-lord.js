// 雷云魔王：头顶一朵雷雨云，自己最怕打雷
const CLOUD = '#6f7391';
const COAT = '#f8c544';

export default {
  name: '雷云魔王',
  tall: 2.1,
  look: { skin: '#dcd3f2', hair: 'bob', hairColor: '#4f5578', eyes: 'round', eyeColor: '#5669cf', top: 'dress', topColor: COAT, shoeColor: 'berry' },
  hello: '轰隆——！！（自己吓到）',
  interviews: [
    { hired: true, lines: [
      { them: '好响！再来一次！', act: 'laugh' },
      { me: '不要，我怕打雷……' },
      { them: '……你不就是雷吗？' },
      { me: '所以我每天都很怕' },
      { them: '录取！本盟主罩你！', act: 'laugh' },
    ] },
    { hired: false, lines: [
      { me: '我一难过就会下雨' },
      { them: '那千万不要难过哦' },
      { me: '你对我真好……呜呜' },
      { them: '地毯！！湿了！！出去！', act: 'stab' },
    ] },
  ],
  says: ['刚刚是谁在打雷？！', '橡果说过，雨停了就好', '雨衣是给别人穿的……', '今天心情：多云'],
  poked: ['💥 啊！……是你啊', '别碰，会有静电'],
  wear({ head, body, kit }) {
    // 会飘的雷雨云
    const cloud = kit.part('cloud', [0, 1.52, -0.02]);
    for (const [x, y, z, w, h] of [[0, 0, 0, 0.8, 0.46], [-0.36, -0.02, 0.02, 0.5, 0.36], [0.37, -0.03, 0, 0.52, 0.36], [-0.15, 0.16, -0.03, 0.5, 0.42], [0.2, 0.14, -0.02, 0.46, 0.38], [0.05, -0.02, 0.2, 0.5, 0.34]]) cloud.ball(CLOUD, [w, h, w * 0.85], [x, y, z]);
    const bolt = kit.part('bolt', [0.52, 1.36, 0.12]);
    bolt.flat('mango', [[0.03, 0.2], [-0.1, -0.02], [-0.01, -0.02], [-0.05, -0.22], [0.11, 0.04], [0.02, 0.04], [0.1, 0.2]], 0.05, [0, 0, 0], { glow: true });
    for (let i = 0; i < 5; i++) kit.part(`drop${i}`, [0, 1.4, 0]).ball('screen', [0.04, 0.1, 0.04], [0, 0, 0], { line: false });
    // 黄色雨衣
    body.lathe(COAT, [[0.34, 0.2], [0.31, 0.3], [0.2, 0.56], [0.14, 0.74]]);
    body.ring('white', [0.335, 0.03], [0, 0.2, 0], { line: false });
    body.ring(COAT, [0.16, 0.07], [0, 0.66, -0.02], { tilt: [12, 0, 0] });
    for (const [y, z] of [[0.56, 0.21], [0.42, 0.27], [0.28, 0.325]]) body.ball('berry', [0.06, 0.06, 0.04], [0, y, z], { line: false });
  },
  // 云慢慢飘，偶尔闪一下，雨滴往下掉
  live(parts, t, act) {
    const jump = act === 'ouch' ? 0.12 : 0;
    parts.cloud.position.y = 1.52 + Math.sin(t * 1.3) * 0.03 + jump;
    parts.cloud.rotation.y = Math.sin(t * 0.6) * 0.12;
    const flash = t % 4.6;
    parts.bolt.visible = act === 'ouch' || flash < 0.12 || (flash > 0.24 && flash < 0.7);
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.8 + i / 5) % 1;
      const a = 1 + i * 1.07; // 只落在两侧和背后，不挡脸
      parts[`drop${i}`].position.set(Math.sin(a) * 0.54, 1.5 - k * 1.35, Math.cos(a) * 0.46);
      parts[`drop${i}`].visible = act !== 'walk' && k < 0.95;
    }
  },
};
