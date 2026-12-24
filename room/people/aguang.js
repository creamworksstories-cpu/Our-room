// 阿桄。照本人的头像做的：银灰中分、小麦肤色、蓝眼睛、脸红坏笑，手里拿刀。
// 下到自己的实验室就换上白大褂，手里改拿毒药。
import { shapes } from '../../site/kit.js';

const HAIR = '#aeabc4';
const SKIN = '#dfad86';
const NAVY = '#2b3563';
const LAB = '#f3f0ea'; // 白大褂

// 脸表面上的一点：给左右和高低，算出前后
const face = (x, y, out = 1) => [x, y, 0.37 * out * Math.sqrt(1 - (x / 0.39) ** 2 - ((y - 0.34) / 0.36) ** 2)];

// 现成的发型都有刘海，做不出中分，所以除了眼睛，整颗头重画
function drawHead(head) {
  head.groups = {};
  head.ball(SKIN, [0.78, 0.72, 0.74], [0, -0.02, 0], { detail: true, shade: 0.06 });

  // 脸红、坏笑
  for (const s of [-1, 1]) head.ball('#e8806c', [0.16, 0.085, 0.02], [s * 0.235, 0.17, 0.258], { line: false, shade: 0, tilt: [18, s * 41, 0] });
  const mouth = [[-0.1, 0.19], [-0.055, 0.17], [0, 0.165], [0.06, 0.176], [0.115, 0.212]].map(([x, y]) => face(x, y, 1.01));
  for (let i = 1; i < mouth.length; i++) head.bar('#8a3a3a', mouth[i - 1], mouth[i], 0.013, { line: false });

  // 半垂的眼皮
  for (const s of [-1, 1]) head.parts.eyes.ball(NAVY, [0.185, 0.068, 0.05], [s * 0.156, 0.034, 0.338], { line: false, shade: 0, tilt: [-6, s * 24, s * -4] });

  // 头发：后面一整片，前面从头顶往两边分开，露出额头
  const [w, h, d] = [0.88, 0.84, 0.86];
  head.ball(HAIR, [w, h, d], [0, -0.05, -0.03], {
    detail: true,
    warp: ([x, y, z]) => {
      const front = (2 * z) / d;
      const edge = front > -0.05 ? -0.62 + 1.4 * Math.max(0, front) : -0.72;
      const s = (2 * y) / h < edge ? 0.8 : 1;
      return [x * s, y * s, z * s];
    },
  });
  head.ball(HAIR, [0.7, 0.5, 0.36], [0, -0.12, -0.22]);
  for (const s of [-1, 1]) {
    head.ball(HAIR, [0.19, 0.46, 0.12], [s * 0.155, 0.37, 0.27], { tilt: [-34, s * 20, s * 44] });
    head.ball(HAIR, [0.17, 0.5, 0.2], [s * 0.36, 0.05, 0.13], { tilt: [-6, s * 40, s * 8] });
    head.tube(HAIR, [0.01, 0.09, 0.26], [s * 0.38, -0.14, 0.08], { tilt: [0, 0, s * 16], round: 0.01 });
    head.tube(HAIR, [0.01, 0.1, 0.26], [s * 0.27, -0.23, -0.24], { tilt: [12, 0, s * 18], round: 0.01 });
  }
}

const look = {
  skin: SKIN,
  hairColor: HAIR,
  eyes: 'round',
  eyeColor: '#1f63ff',
  top: 'hoodie',
  topColor: NAVY,
  bottomColor: 'ink',
  shoeColor: 'grape',
};

// 应援灯牌：两面都有字，外圈的灯泡轮流亮
function drawSign(c, w, h, t) {
  c.fillStyle = '#2a0f33';
  c.fillRect(0, 0, w, h);
  const on = Math.floor(t * 4);
  const bulbs = [];
  for (let i = 0; i <= 10; i++) bulbs.push([5 + (i * (w - 10)) / 10, 5], [w - 5 - (i * (w - 10)) / 10, h - 5]);
  for (let i = 1; i < 5; i++) bulbs.push([w - 5, 5 + (i * (h - 10)) / 5], [5, h - 5 - (i * (h - 10)) / 5]);
  bulbs.forEach(([x, y], i) => { c.fillStyle = (i + on) % 3 ? '#ff5fa8' : '#fff6d8'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); });
  c.font = '900 47px "PingFang SC", "Microsoft YaHei", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = '#ff3d95';
  c.shadowBlur = 14;
  c.fillStyle = '#ffe75e';
  for (let i = 0; i < 2; i++) c.fillText('盟主', w / 2, h / 2 + 2);
}

export default {
  name: '阿桄',
  git: ['gwtan97-afk'],
  at: [3, 7.5],
  look,
  says: ['嘿嘿嘿', '别怕，我只是切火锅料', '我什么都没做哦'],
  // 恶作剧：偷偷跟着 Liren，趁他没看到戳一下
  sneak: { who: 'owner', start: '嘘……', ouch: '💥 哎哟！', end: '嘿嘿嘿' },
  // 遇到 Yuki：走到她面前，举起灯牌，鞠躬
  salute: { who: 'friend', line: '盟主！' },
  wear({ head, body }) {
    drawHead(head);

    // 「盟主」灯牌，平时收起来
    const sign = body.part('sign', [0, 0.8, 0.02]);
    for (const s of [-1, 1]) sign.bar('cloud', [s * 0.42, -0.1, 0], [s * 0.47, 0.8, 0], 0.026);
    sign.box('berry', [1.26, 0.7, 0.09], [0, 0.72, 0], { round: 0.05 });
    for (const s of [1, -1]) sign.picture({ size: [1.16, 0.6], at: [0, 0.77, s * 0.052], tilt: s < 0 ? [0, 180, 0] : undefined, draw: drawSign, every: 0.25, glow: true });

    // 白色毛领
    body.ring('white', [0.15, 0.065], [0, 0.665, 0.01], { tilt: [10, 0, 0] });

    // 菜刀，跟着手一起动
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    const tilt = [0, 0, 50];
    const along = (n) => [-0.766 * n, 0.643 * n, 0];
    hand.bar('ink', along(-0.08), along(0.09), 0.034);
    hand.flat('#dfe6f0', [[0.05, 0], [0.05, 0.5], [-0.03, 0.42], [-0.08, 0.28], [-0.08, 0]], 0.04, along(0.08), { tilt });
    hand.flat('berry', [[0.05, 0.27], [0.05, 0.5], [-0.03, 0.42], [-0.08, 0.28], [-0.08, 0.2], [-0.045, 0.3], [-0.01, 0.22], [0.02, 0.33]], 0.05, along(0.08), { tilt, line: false });
    hand.flat('berry', shapes.round(0.05, 0.05, 0.024), 0.05, along(0.2), { line: false });
  },
  // 在地下实验室的样子
  below: {
    at: [4.5, 6.3],
    look: { ...look, top: 'tee', topColor: LAB },
    says: ['快成功了……', '这次一定不会爆炸', '今晚就霸占楼上的沙发', '三号！你给我回来！', '嘿嘿嘿，加一点点毒药', '嘘，Liren 还没醒', '他还以为自己赢了'],
    laugh: '哈哈哈哈哈！',
    sneak: undefined, // Liren 不在楼下，没有人可以戳
    wear({ head, body }) {
      drawHead(head);
      // 推到头顶的护目镜
      head.ring('ink', [0.435, 0.03], [0, 0.4, -0.03], { tilt: [-24, 0, 0], line: false });
      for (const s of [-1, 1]) {
        head.tube('bronze', [0.125, 0.115, 0.1], [s * 0.135, 0.54, 0.3], { tilt: [52, s * 16, 0] });
        head.tube('toxic', [0.085, 0.085, 0.03], [s * 0.145, 0.585, 0.352], { tilt: [52, s * 16, 0], glow: true, line: false });
      }
      // 白大褂：下摆盖到膝盖，中间敞开看得到里面的衣服
      body.lathe(LAB, [[0.2, 0.17], [0.285, 0.16], [0.275, 0.24], [0.225, 0.46], [0.2, 0.5]]);
      body.box(NAVY, [0.09, 0.5, 0.05], [0, 0.2, 0.2], { round: 0.015, tilt: [-9, 0, 0], line: false });
      for (const s of [-1, 1]) body.flat('white', [[0, 0], [s * 0.1, 0.17], [s * 0.05, 0.22], [s * 0.01, 0.16]], 0.03, [s * 0.035, 0.52, 0.2], { tilt: [-14, s * 8, 0] });
      for (const y of [0.32, 0.42]) body.ball('ink', [0.035, 0.035, 0.02], [0.085, y, 0.24], { line: false });
      // 绿色橡胶手套
      for (const [arm, s] of [['armL', 1], ['armR', -1]]) body.parts[arm].ball('goo', [0.135, 0.17, 0.135], [s * 0.102, -0.31, 0.01]);
      // 手上的毒药瓶，跟着手一起动
      const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
      hand.lathe('toxic', [[0, 0], [0.09, 0.01], [0.13, 0.09], [0.1, 0.17], [0.04, 0.23], [0, 0.23]], [-0.02, -0.02, 0.1], { glow: true });
      hand.tube('cloud', [0.045, 0.05, 0.12], [-0.02, 0.2, 0.1]);
    },
  },
};
