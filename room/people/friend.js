// Yuki。造型已经设计好了：Yuki 加入时只要在 git 补上 GitHub 名字，没说要换就别动样子。
// 灵感来自动画里元气满满的龙族魔王：粉色双马尾、小红角、龙翅膀，现在穿的是龙女战斗服。
// 设定：正在假扮朱拉大森林的盟主，到处招募暗黑使者。身边跟着两只小飞龙。
// 个性：自信爆棚、怕无聊、爱打架、一罐蜂蜜就能收买，拿到蜂蜜的都叫挚友。
const HAIR = '#f7a3c6';
const TIP = '#fcc9dd';
const WING = '#7a4fb0';
const CLOTH = '#3a2b55';   // 底下的深紫布料和护手
const ARMOR = '#d23b55';   // 红色铠甲
const RED = '#d5304c';     // 龙角、龙爪
const GEM = '#7fe3f0';     // 胸前的宝石
const CAPE = '#5b3a9e';    // 盟主厅里的披风

// 两只小飞龙：一只火、一只水。side 是平时飞在哪一边
const DRAGONS = [
  { id: 'fire', side: -1, skin: '#ff9640', belly: '#ffe3a1', wing: '#e2453f', horn: '#fff0c9', breath: ['#ff7a2e', '#ffe36b'] },
  { id: 'water', side: 1, skin: '#3fb9c6', belly: '#d9fbf2', wing: '#3d6fd0', horn: '#fff0c9', breath: ['#58c8ff', '#e6fbff'] },
];

const oval = (w, h) => Array.from({ length: 12 }, (_, i) => [Math.cos((i * Math.PI) / 6) * w, Math.sin((i * Math.PI) / 6) * h]);

function drawDragon(kit, { id, side, skin, belly, wing, horn, breath }) {
  const d = kit.part(id, [side, 1.1, 0]);
  // 圆身体、浅色肚子、短手短脚
  d.ball(skin, [0.26, 0.27, 0.3], [0, -0.14, -0.02]);
  d.ball(belly, [0.19, 0.21, 0.16], [0, -0.125, 0.07], { line: false });
  for (const s of [-1, 1]) {
    d.ball(skin, [0.09, 0.12, 0.1], [s * 0.075, -0.2, 0.03]);
    d.ball(skin, [0.065, 0.065, 0.09], [s * 0.1, -0.04, 0.12]);
  }
  // 大头、短鼻子、两只角
  d.ball(skin, [0.32, 0.28, 0.29], [0, 0.07, 0.09]);
  d.ball(skin, [0.19, 0.13, 0.15], [0, 0.085, 0.2]);
  for (const s of [-1, 1]) {
    d.flat('ink', oval(0.036, 0.05), 0.03, [s * 0.09, 0.235, 0.208], { line: false, tilt: [-16, s * 28, 0] });
    d.flat('white', oval(0.015, 0.018), 0.03, [s * 0.09 - 0.008, 0.252, 0.217], { line: false, glow: true, tilt: [-16, s * 28, 0] });
    d.tube(horn, [0.036, 0.005, 0.12], [s * 0.085, 0.31, 0.04], { tilt: [-26, 0, s * -16], round: 0.004, sides: 8 });
  }
  // 尾巴，末端一个尖
  const tail = [[0, -0.07, -0.13], [0, -0.13, -0.26], [0, -0.08, -0.37], [0, 0.02, -0.42]];
  for (let i = 0; i < 3; i++) d.bar(skin, tail[i], tail[i + 1], 0.062 - i * 0.015, { end: 0.047 - i * 0.015 });
  d.tube(wing, [0.06, 0.004, 0.12], [0, 0.02, -0.43], { round: 0.004, sides: 6 });
  // 蝙蝠翅膀，会拍
  const shape = [[0, 0.03], [0.1, 0.17], [0.31, 0.21], [0.42, 0.09], [0.32, 0.07], [0.27, -0.04], [0.17, 0.02], [0.1, -0.07], [0, -0.04]];
  for (const s of [-1, 1]) d.part(`${id}${s < 0 ? 'R' : 'L'}`, [s * 0.09, 0.04, -0.09]).flat(wing, shape.map(([x, y]) => [x * s, y]), 0.026);
  // 喷出来的一小口，开心的时候才有
  const puff = d.part(`${id}Puff`, [0, 0.13, 0.29]);
  puff.tube(breath[0], [0.012, 0.075, 0.2], [0, -0.1, 0.1], { tilt: [90, 0, 0], round: 0.03, sides: 10, glow: true, line: false });
  puff.ball(breath[0], [0.17, 0.17, 0.17], [0, -0.085, 0.23], { glow: true, line: false });
  puff.ball(breath[1], [0.1, 0.1, 0.1], [0, -0.05, 0.27], { glow: true, line: false });
}

// 本来的打扮。plain 是不要翅膀和尾巴，留位置给披风
function dress({ head, body, kit }, plain) {
  for (const d of DRAGONS) drawDragon(kit, d);

  // 双马尾：一整条，发尾颜色浅一点，绑黑色蝴蝶结
  for (const s of [-1, 1]) {
    const o = { tilt: [-11, 0, s * 17] };
    head.lathe(HAIR, [[0.075, -0.8], [0.115, -0.62], [0.155, -0.36], [0.172, -0.14], [0.13, 0.02], [0, 0.07]], [s * 0.5, 0.34, -0.1], o);
    head.lathe(TIP, [[0, -1.02], [0.035, -0.96], [0.078, -0.8], [0.06, -0.78]], [s * 0.5, 0.34, -0.1], o);
    head.ball('ink', [0.15, 0.15, 0.15], [s * 0.42, 0.35, -0.09]);
    for (const d of [-1, 1]) head.ball('ink', [0.09, 0.2, 0.15], [s * 0.45 + d * 0.03, 0.37, -0.09 + d * 0.11], { tilt: [d * 42, 0, 0] });
  }
  // 龙角，底下一圈金箍
  head.tube(RED, [0.07, 0.006, 0.3], [0, 0.6, 0.27], { tilt: [16, 0, 0], round: 0.01, sides: 10 });
  head.ring('gold', [0.066, 0.018], [0, 0.605, 0.262], { tilt: [16, 0, 0] });
  // 虎牙
  head.tube('white', [0.004, 0.02, 0.042], [0.026, 0.142, 0.345], { line: false, round: 0.002, sides: 6 });

  // 胸甲：红甲金边，中间一颗发亮的宝石
  body.lathe(ARMOR, [[0.205, 0.45], [0.225, 0.52], [0.215, 0.62], [0.17, 0.72], [0.12, 0.74]]);
  body.ring('gold', [0.212, 0.03], [0, 0.42, 0]);
  body.ring('gold', [0.13, 0.024], [0, 0.71, 0]);
  body.ball('gold', [0.14, 0.15, 0.06], [0, 0.535, 0.19]);
  body.ball(GEM, [0.09, 0.1, 0.06], [0, 0.56, 0.21], { glow: true });

  // 裙甲：一圈像龙鳞的甲片，红色和深紫相间
  const scale = (k) => [[-0.09, 0], [0.09, 0], [0.1, -0.12], [0, -0.24], [-0.1, -0.12]].map(([x, y]) => [x * k, y * k]);
  for (let i = 0; i < 8; i++) {
    const deg = i * 45;
    const a = (deg * Math.PI) / 180;
    const at = (r) => [Math.sin(a) * r, 0.45, Math.cos(a) * r];
    const tilt = [-26, deg, 0];
    if (i % 2) body.flat(CLOTH, scale(1), 0.03, at(0.225), { tilt });
    else { body.flat('gold', scale(1.12), 0.024, at(0.232), { tilt }); body.flat(ARMOR, scale(0.86), 0.03, at(0.252), { tilt }); }
  }

  // 大肩甲带金刺，护手带龙爪
  for (const [name, s] of [['armL', 1], ['armR', -1]]) {
    const arm = body.parts[name];
    arm.ball(ARMOR, [0.27, 0.2, 0.27], [s * 0.05, -0.08, 0], { tilt: [0, 0, s * -20] });
    arm.ring('gold', [0.118, 0.022], [s * 0.066, -0.075, 0], { tilt: [0, 0, s * -20] });
    arm.tube('gold', [0.045, 0.004, 0.16], [s * 0.11, 0.055, 0], { tilt: [0, 0, s * -38], round: 0.005, sides: 8 });
    arm.lathe(CLOTH, [[0.055, -0.3], [0.075, -0.29], [0.112, -0.15], [0.09, -0.14]], [s * 0.035, 0, 0], { tilt: [0, 0, s * 18] });
    arm.ring('gold', [0.106, 0.02], [s * 0.082, -0.17, 0], { tilt: [0, 0, s * 18] });
    for (const z of [-0.045, 0, 0.045]) arm.tube(RED, [0.004, 0.026, 0.1], [s * 0.128, -0.38, z], { round: 0.003, sides: 6 });
  }

  // 战靴：红色护膝和金边
  for (const leg of ['legL', 'legR']) {
    const p = body.parts[leg];
    p.lathe(ARMOR, [[0.09, -0.29], [0.096, -0.2], [0.106, -0.1], [0.08, -0.09]]);
    p.ring('gold', [0.1, 0.02], [0, -0.12, 0]);
  }

  if (plain) return;
  // 龙尾巴：越来越细，背上有刺，末端一个尖
  const tail = [[0, 0.34, -0.18], [0.05, 0.22, -0.36], [0.16, 0.15, -0.5], [0.31, 0.18, -0.58], [0.43, 0.29, -0.58]];
  for (let i = 0; i < 4; i++) body.bar(WING, tail[i], tail[i + 1], 0.095 - i * 0.018, { end: 0.077 - i * 0.018 });
  for (let i = 1; i < 4; i++) body.tube(RED, [0.036, 0.004, 0.11], [tail[i][0], tail[i][1] + 0.05, tail[i][2]], { round: 0.004, sides: 6 });
  body.tube(RED, [0.075, 0.005, 0.2], [0.47, 0.27, -0.58], { tilt: [0, 0, -35], round: 0.006, sides: 6 });

  // 龙翅膀
  const wing = [[0, 0], [0.14, 0.32], [0.44, 0.54], [0.6, 0.32], [0.66, 0.05], [0.49, 0.1], [0.41, -0.09], [0.27, 0.01], [0.16, -0.14]];
  for (const s of [-1, 1]) {
    body.flat(WING, wing.map(([x, y]) => [x * s, y]), 0.03, [s * 0.06, 0.54, -0.19], { tilt: [0, s * 30, 0] });
    body.bar('ink', [s * 0.06, 0.54, -0.19], [s * 0.441, 1.08, -0.41], 0.026, { end: 0.014 });
    body.tube(RED, [0.024, 0.003, 0.09], [s * 0.441, 1.07, -0.41], { round: 0.003, sides: 6, tilt: [0, 0, s * -20] });
  }
}

// 飞龙平时守在左右，走路时跟在后面，她一得意就绕着她转圈、喷一口。
// nest：她坐着的时候，两只龙的窝在她左右多远、多高、前后多少。没写就继续飞
const fly = (nest) => (parts, t, act, dt) => {
  const party = act === 'laugh' || act === 'stab';
  const go = Math.min(1, dt * 6);
  DRAGONS.forEach(({ id, side }, i) => {
    const p = parts[id];
    const s = t + i * 1.7;
    const a = t * 3 + (i ? Math.PI : 0);
    const nap = nest && act === 'sit'; // 在窝里打瞌睡
    const to = nap ? [side * nest[0], nest[1] + Math.sin(t * 1.6 + i) * 0.012, nest[2]] : party ? [Math.sin(a) * 1.05, 1.32 + Math.sin(s * 3) * 0.1, Math.cos(a) * 1.05]
      : act === 'walk' ? [side * 0.8, 1.2 + Math.sin(s * 3) * 0.06, -0.5]
        : [side * (0.98 + Math.sin(s * 0.8) * 0.06), 1.16 + Math.sin(s * 1.7) * 0.09, 0.12 + Math.sin(s * 0.6) * 0.16];
    p.position.x += (to[0] - p.position.x) * go;
    p.position.y += (to[1] - p.position.y) * go;
    p.position.z += (to[2] - p.position.z) * go;
    const face = nap ? side * -0.35 : party ? a + Math.PI / 2 : act === 'walk' ? 0 : side * 0.25 + Math.sin(s * 0.5) * 0.35;
    p.rotation.y += (near(face, p.rotation.y) - p.rotation.y) * go;
    p.rotation.x += ((party || act === 'walk' ? 0.25 : 0) - p.rotation.x) * go;
    const flap = nap ? -0.75 : 0.3 + Math.sin(s * (party || act === 'walk' ? 17 : 11)) * 0.55;
    parts[`${id}L`].rotation.z = flap;
    parts[`${id}R`].rotation.z = -flap;
    const puff = Math.max(0, Math.sin(s * 3.5));
    parts[`${id}Puff`].visible = party && puff > 0.05;
    parts[`${id}Puff`].scale.setScalar(0.3 + puff * 0.8);
  });
};
const home = fly([2.2, -0.02, -0.07]);

const TURN = Math.PI * 2;
const near = (a, b) => a + Math.round((b - a) / TURN) * TURN; // 换成离 b 最近的同一个方向

export default {
  name: 'Yuki',
  git: [],
  at: [3.6, 5.6],
  look: {
    skin: '#ffe3d0',
    hair: 'twintails',
    hairColor: HAIR,
    eyes: 'cat',
    eyeColor: '#3f8fe0',
    top: 'dress',
    topColor: CLOTH,
    shoeColor: ARMOR,
    hat: 'none',
  },
  says: [
    '哇哈哈哈！朱拉大森林盟主驾到！',
    '见到本盟主，还不快献上蜂蜜？',
    '假扮？才、才没有假扮！',
    '嘘，真正的盟主今天请假',
    '诚征暗黑使者，包吃蜂蜜！',
    '好无聊——谁来跟我打一场？',
    '放心，我会手下留情的，大概',
    '必杀技……啊，在屋里放会挨骂',
    '我是最强的！不信你问飞龙',
    '开会好闷，可以直接开打吗？',
  ],
  // 被访客点到
  poked: [
    '干嘛？想当我的暗黑使者？',
    '大胆！……再戳一下也可以',
    '感受到盟主的威严了吧！',
    '有蜂蜜的话，我们就是挚友！',
    '飞龙，上！……轻轻咬就好',
  ],
  // 有人喊「盟主」的时候怎么回
  hailed: ['免礼！（呼，没被发现）', '很好！赏你一口蜂蜜', '再喊大声一点！哇哈哈哈！'],
  // 遇到认识的人，走过去聊两句
  chats: [
    { who: 'owner', lines: [
      { me: '挚友！今天有蜂蜜吗？', act: 'wave' },
      { them: '有，拿了就不能拆房子' },
      { me: '哇哈哈哈！一言为定！', act: 'laugh' },
    ] },
    { who: 'owner', lines: [
      { me: '来比一场！我只用一根手指' },
      { them: '那你轻一点哦……' },
      { me: '好，轻轻的——', act: 'stab' },
      { them: '💥 这叫轻轻的？！', act: 'ouch' },
      { me: '咦？我没用力啊' },
    ] },
    { who: 'owner', lines: [
      { me: '你看，我像不像盟主？' },
      { them: '像，就是鼻孔抬太高' },
      { me: '盟主都是这样的！', act: 'laugh' },
    ] },
    { who: 'aguang', lines: [
      { me: '你！要不要当暗黑使者？' },
      { them: '要！有工资吗？' },
      { me: '工资是蜂蜜，做得好有两罐' },
      { them: '嘿嘿嘿，成交', act: 'laugh' },
    ] },
    { who: 'aguang', lines: [
      { me: '你在楼下偷偷做什么？' },
      { them: '没、没什么，在泡茶' },
      { me: '泡茶会冒绿烟吗？！' },
    ] },
  ],

  wear: (kits) => dress(kits),
  live: fly(),

  // 在盟主厅的样子：借来的披风太长，王冠一直歪掉
  hall: {
    at: [5, 2.1],
    recruiter: ['来了来了！', '下一位！', '让本盟主看看！'],
    chats: [],
    laugh: '哇哈哈哈！小菜一碟！',
    says: [
      '今天要录取几个魔王呢……',
      '宝座好高，脚碰不到地',
      '谁把蜂蜜吃了？！啊，是我',
      '盟主只要坐着就好，对吧？',
      '披风是租的，不要踩！',
      '手册呢？我的手册呢？！',
      '谁还没盖章？排队排队！',
      '正牌盟主是我死党，没事的！',
    ],
    poked: [
      '你也是来应征的吗？',
      '点法阵！点法阵！快点！',
      '宝座只有盟主可以坐哦',
      '王冠没有歪，是你头歪了',
      '你有没有看到一本绿色的书？',
      '橡果？那是我最好的死党！',
    ],
    wear({ head, body, kit }) {
      dress({ head, body, kit }, true);
      // 白毛领、长披风，拖在地上的那一截会跟着晃
      body.ring('white', [0.17, 0.075], [0, 0.69, -0.01], { tilt: [8, 0, 0] });
      body.flat(CAPE, [[-0.2, 0], [0.2, 0], [0.4, -0.62], [-0.4, -0.62]], 0.045, [0, 0.72, -0.17], { tilt: [15, 0, 0] });
      body.ball('gold', [0.11, 0.11, 0.06], [0.0, 0.63, 0.2]);
      const train = body.part('train', [0, 0.14, -0.33]);
      train.flat(CAPE, [[-0.4, 0.02], [0.4, 0.02], [0.5, -0.62], [-0.5, -0.62]], 0.045, [0, 0, 0], { tilt: [80, 0, 0] });
      train.flat('gold', [[-0.5, -0.6], [0.5, -0.6], [0.52, -0.72], [-0.52, -0.72]], 0.05, [0, 0, 0], { tilt: [80, 0, 0] });
      // 忘了拆的租借吊牌
      body.bar('ink', [0.2, 0.64, 0.14], [0.25, 0.52, 0.22], 0.008, { line: false });
      body.box('cream', [0.15, 0.19, 0.02], [0.26, 0.34, 0.24], { round: 0.02, tilt: [0, 24, -8] });
      body.picture({ size: [0.13, 0.16], at: [0.265, 0.355, 0.256], tilt: [0, 24, -8], draw(c, w, h) { c.fillStyle = '#c22f4b'; c.font = '900 11px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('租', w / 2, h / 2 + 0.5); } });
      // 歪掉的王冠
      const crown = head.part('crown', [0.12, 0.64, -0.08]);
      crown.lathe('gold', [[0.2, 0], [0.225, 0], [0.25, 0.13], [0.225, 0.13], [0.2, 0.02]], [0, 0, 0]);
      for (let i = 0; i < 6; i++) { const a = i * 1.047; crown.tube('gold', [0.05, 0.006, 0.14], [Math.sin(a) * 0.236, 0.11, Math.cos(a) * 0.236], { round: 0.004, sides: 6 }); }
      crown.flat(GEM, [[0, -0.05], [0.04, 0], [0, 0.05], [-0.04, 0]], 0.03, [0, 0.07, 0.24], { glow: true });
    },
    // 坐上宝座，飞龙就回自己的窝里睡
    live(parts, t, act, dt) {
      home(parts, t, act, dt);
      const wild = act === 'laugh' || act === 'ouch';
      parts.crown.rotation.z = -0.22 + Math.sin(t * (wild ? 13 : 1.1)) * (wild ? 0.16 : 0.03);
      parts.train.visible = act !== 'sit';
      parts.train.rotation.y = act === 'walk' ? Math.sin(t * 9) * 0.1 : Math.sin(t * 0.8) * 0.03;
    },
  },
};
