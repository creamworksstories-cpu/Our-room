// 阿桄。帅气的科学怪人：把自己也拿来做实验的疯狂科学家。
// 凌乱的银白头发半遮一只眼睛，另一只发着红光，叼着烟，脸上有缝线，脖子两边的螺栓会漏电。
// 客厅里穿黑色长外套、手里拿刀；下到自己的实验室就换白大褂和护目镜，手里改拿毒药。
import { shapes } from '../../site/kit.js';

const HAIR = '#cbe3f0';
const SHADE = '#7da3b8'; // 后面和底下的头发，暗一点才有层次
const SKIN = '#e6e4e6';
const SEAM = '#4d4458';  // 缝线和刺青
const RED = '#ff2b45';
const BLACK = '#292634';
const LAB = '#f3f0ea';   // 白大褂

// 脸表面上的一点：左右转几度、上下几度、离脸多远
const on = (yaw, pitch, out = 1) => {
  const [a, b] = [(yaw * Math.PI) / 180, (pitch * Math.PI) / 180];
  return [0.39 * out * Math.sin(a) * Math.cos(b), 0.34 + 0.36 * out * Math.sin(b), 0.37 * out * Math.cos(a) * Math.cos(b)];
};

// 一束头发：从发根垂到发尾，越来越尖
function lock(head, color, r, root, mid, tip) {
  const [a, b, c] = [on(...root, 1), on(...mid, 1.12), on(tip[0], tip[1], tip[2] ?? 1.14)];
  head.bar(color, a, b, r, { end: r * 0.82, shade: 0 }); // 上半段不变暗，两段才接得顺
  head.bar(color, b, c, r * 0.82, { end: 0.012 });
}

// 现成的发型和眼睛都不像，整颗头重画
function drawHead(head) {
  const eyes = head.parts.eyes;
  head.groups = {};
  eyes.groups = {};
  head.ball(SKIN, [0.78, 0.72, 0.74], [0, -0.02, 0], { detail: true, shade: 0.06 });
  for (const s of [-1, 1]) head.ball(SKIN, [0.1, 0.15, 0.1], [s * 0.385, 0.24, 0]);

  // 细长的眼睛，压着厚厚的上眼线。左眼发红光，右眼半藏在头发后面
  const stick = (color, [w, h], yaw, pitch, roll, out, o) => {
    const [x, y, z] = on(yaw, pitch, out);
    eyes.ball(color, [w, h, 0.03], [x, y - h / 2 - 0.3, z], { line: false, shade: 0, tilt: [-pitch, yaw, roll], ...o });
  };
  for (const s of [-1, 1]) {
    stick('#1d1a28', [0.17, 0.135], s * 23, -7, s * 10, 1, {});
    stick(s > 0 ? RED : '#5b7d8c', [0.098, 0.118], s * 22.5, -7.5, 0, 1.02, { glow: s > 0 });
    stick(s > 0 ? '#ffd9d6' : '#dceaf0', [0.036, 0.046], s * 22.5, -6.5, 0, 1.035, { glow: s > 0 });
    stick('#1d1a28', [0.2, 0.042], s * 24, 2.5, s * 13, 1.025, {});
  }

  // 坏笑，嘴角叼着烟
  const mouth = [[-12, -29], [-4, -31], [5, -30.5], [13, -27], [18, -23]].map(([a, b]) => on(a, b, 1.01));
  for (let i = 1; i < mouth.length; i++) head.bar('#7d3f4d', mouth[i - 1], mouth[i], 0.012, { line: false });
  const [a, b] = [on(9, -29, 1), on(17, -31, 1.5)];
  head.bar('white', a, b, 0.021);
  head.ball(RED, [0.05, 0.05, 0.05], [b[0], b[1] - 0.025, b[2]], { glow: true, line: false });
  for (let i = 0; i < 3; i++) head.part(`puff${i}`, b).ball('cloud', [0.1, 0.09, 0.1], [0, -0.045, 0], { glass: true, line: false });

  // 右脸一道缝起来的疤，左脸一行小刺青
  const seam = [[-46, -14], [-39, -20], [-31, -25], [-23, -29]].map(([y, p]) => on(y, p, 1.012));
  for (let i = 1; i < seam.length; i++) head.bar(SEAM, seam[i - 1], seam[i], 0.011, { line: false });
  for (const [y, p] of [[-42, -17], [-34.5, -22.5], [-27, -27]]) head.bar(SEAM, on(y - 3, p - 5, 1.012), on(y + 3, p + 5, 1.012), 0.011, { line: false });
  const [tx, ty, tz] = on(37, -21, 1.012);
  head.picture({
    size: [0.17, 0.06], at: [tx, ty - 0.03, tz], tilt: [21, 37, 0],
    draw(c, w, h) { c.font = '900 6.4px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = SEAM; c.fillText('MAD', w / 2, h / 2); },
  });

  // 头发：贴着头的一层，再盖上一束一束的，底下的颜色暗一点
  const [w, h, d] = [0.83, 0.79, 0.81];
  head.ball(HAIR, [w, h, d], [0, -0.04, -0.02], {
    detail: true,
    warp: ([x, y, z]) => {
      const front = (2 * z) / d;
      const edge = front > -0.05 ? -0.4 + 1.1 * Math.max(0, front) : -0.6;
      const s = (2 * y) / h < edge ? 0.9 : 1;
      return [x * s, y * s, z * s];
    },
  });
  for (const [color, r, root, mid, tip] of [
    // 前面底层
    [SHADE, 0.08, [-24, 60], [-34, 28], [-34, 4, 1.1]],
    [SHADE, 0.07, [2, 60], [1, 32], [3, 8, 1.09]],
    [SHADE, 0.075, [40, 58], [46, 26], [49, -4, 1.1]],
    // 前面：两束半遮右眼，左边让开，露出红眼睛
    [HAIR, 0.105, [-40, 64], [-50, 28], [-48, -14]],
    [HAIR, 0.1, [-18, 68], [-26, 36], [-27, -5, 1.16]],
    [HAIR, 0.09, [-2, 70], [-8, 38], [-5, 4, 1.16]],
    [HAIR, 0.09, [10, 70], [13, 42], [21, 13, 1.15]],
    [HAIR, 0.095, [28, 66], [35, 38], [41, 10, 1.16]],
    [HAIR, 0.1, [54, 58], [59, 26], [60, -16, 1.18]],
    // 两边：盖住耳朵，发尾往外翘
    [SHADE, 0.1, [84, 40], [86, 0], [80, -36, 1.16]],
    [SHADE, 0.1, [-80, 40], [-84, 0], [-78, -38, 1.16]],
    [HAIR, 0.12, [80, 58], [80, 16], [73, -20, 1.27]],
    [HAIR, 0.12, [-74, 58], [-76, 16], [-68, -24, 1.24]],
    [HAIR, 0.13, [106, 58], [106, 12], [102, -26, 1.36]],
    [HAIR, 0.13, [-106, 58], [-106, 12], [-102, -28, 1.36]],
    // 后面：底下一层长的，上面一层短的
    ...[120, 144, 168, -168, -144, -120].map((y) => [SHADE, 0.13, [y, 20], [y, -14], [y + 6, -50, 1.3]]),
    ...[132, 157, 180, -157, -132].map((y, i) => [HAIR, 0.15, [y, 60], [y, 20], [y - 5, -18 - (i % 2) * 8, 1.3]]),
  ]) lock(head, color, r, root, mid, tip);
  // 头顶乱翘的几撮
  for (const [x, y, z, rx, rz, r, long] of [
    [-0.12, 0.62, 0.1, 26, 20, 0.16, 0.32], [0.13, 0.6, 0.08, 20, -40, 0.17, 0.36], [0.02, 0.63, -0.1, -22, -12, 0.18, 0.32],
    [-0.28, 0.5, 0, 4, 56, 0.16, 0.3], [0.3, 0.46, -0.04, -4, -72, 0.16, 0.32], [-0.15, 0.48, -0.27, -56, 26, 0.18, 0.3], [0.17, 0.46, -0.27, -58, -24, 0.18, 0.32],
  ]) head.tube(HAIR, [r, 0.01, long], [x, y, z], { tilt: [rx, 0, rz], sides: 10, round: 0.01 });

  // 脖子两边的小螺栓，偶尔漏电
  for (const s of [-1, 1]) {
    head.tube('steel', [0.035, 0.035, 0.14], [s * 0.32, -0.02, 0.05], { tilt: [0, 0, 90], sides: 10 });
    head.tube('steel', [0.062, 0.062, 0.045], [s * 0.395, 0.028, 0.05], { tilt: [0, 0, 90], sides: 6, round: 0.01 });
  }
  [[[0.42, 0.08], [0.5, 0.13], [0.46, 0.18], [0.56, 0.27]], [[0.42, 0.04], [0.52, 0.04], [0.5, 0.1], [0.62, 0.11]]].forEach((zig, i) => {
    const spark = head.part(`spark${i}`, [0, 0, 0.05]);
    for (const s of [-1, 1]) for (let j = 1; j < zig.length; j++) spark.bar('#a9f3ff', [s * zig[j - 1][0], zig[j - 1][1], 0], [s * zig[j][0], zig[j][1], 0], 0.014, { glow: true, line: false });
  });
}

// 长外套：领子竖起来，下摆到膝盖，中间敞开，边上一条红线
function drawCoat(body, color, inner) {
  body.lathe(color, [[0.2, 0.21], [0.285, 0.19], [0.265, 0.27], [0.213, 0.42], [0.216, 0.5], [0.19, 0.54]]);
  body.lathe(color, [[0.13, 0.66], [0.2, 0.66], [0.33, 0.86], [0.3, 0.87], [0.17, 0.7]], [0, 0, -0.02], { warp: ([x, y, z]) => [x, y - (y > 0.68 ? Math.max(0, z + 0.05) * 0.55 : 0), z] });
  body.flat(inner, [[-0.035, 0.27], [0.035, 0.27], [0.1, 0], [-0.1, 0]], 0.05, [0, 0.19, 0.277], { tilt: [-17, 0, 0], line: false });
  body.box(inner, [0.11, 0.27, 0.05], [0, 0.43, 0.185], { round: 0.015, tilt: [-10, 0, 0], line: false });
  for (const s of [-1, 1]) {
    body.bar(RED, [s * 0.105, 0.2, 0.298], [s * 0.042, 0.45, 0.228], 0.012, { line: false });
    body.flat(color, [[0, 0], [s * 0.11, 0.17], [s * 0.06, 0.24], [s * 0.01, 0.17]], 0.035, [s * 0.045, 0.49, 0.21], { tilt: [-14, s * 8, 0] });
  }
  // 胸前口袋插两支试管
  for (const [x, c] of [[0.125, '#7fe3f0'], [0.175, RED]]) body.tube(c, [0.02, 0.02, 0.12], [x, 0.42, 0.21 - (x - 0.125)], { glow: true, round: 0.01, sides: 8 });
  body.box(color, [0.13, 0.09, 0.04], [0.145, 0.37, 0.21], { round: 0.015, tilt: [-10, 34, 0] });
  // 黑手套
  for (const [arm, s] of [['armL', 1], ['armR', -1]]) body.parts[arm].ball('#1d1a28', [0.135, 0.17, 0.135], [s * 0.102, -0.31, 0.01]);
}

const look = {
  skin: SKIN,
  hairColor: HAIR,
  top: 'tee',
  topColor: BLACK,
  bottomColor: '#1d1a28',
  shoeColor: '#3b3648',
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
    drawCoat(body, BLACK, '#5a5668');

    // 「盟主」灯牌，平时收起来
    const sign = body.part('sign', [0, 0.8, 0.02]);
    for (const s of [-1, 1]) sign.bar('cloud', [s * 0.42, -0.1, 0], [s * 0.47, 0.8, 0], 0.026);
    sign.box('berry', [1.26, 0.7, 0.09], [0, 0.72, 0], { round: 0.05 });
    for (const s of [1, -1]) sign.picture({ size: [1.16, 0.6], at: [0, 0.77, s * 0.052], tilt: s < 0 ? [0, 180, 0] : undefined, draw: drawSign, every: 0.25, glow: true });

    // 菜刀，跟着手一起动
    const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    const tilt = [0, 0, 50];
    const along = (n) => [-0.766 * n, 0.643 * n, 0];
    hand.bar('ink', along(-0.08), along(0.09), 0.034);
    hand.flat('#dfe6f0', [[0.05, 0], [0.05, 0.5], [-0.03, 0.42], [-0.08, 0.28], [-0.08, 0]], 0.04, along(0.08), { tilt });
    hand.flat('berry', [[0.05, 0.27], [0.05, 0.5], [-0.03, 0.42], [-0.08, 0.28], [-0.08, 0.2], [-0.045, 0.3], [-0.01, 0.22], [0.02, 0.33]], 0.05, along(0.08), { tilt, line: false });
    hand.flat('berry', shapes.round(0.05, 0.05, 0.024), 0.05, along(0.2), { line: false });
  },
  // 烟一直飘；平时隔几秒漏一下电，得意的时候一直漏
  live({ spark0, spark1, puff0, puff1, puff2 }, t, act) {
    [puff0, puff1, puff2].forEach((p, i) => {
      const k = (t / 2.7 + i / 3) % 1;
      p.position.y = 0.16 + k * 0.62;
      p.position.x = 0.15 + k * 0.12 + Math.sin(k * 7 + i) * 0.035;
      p.scale.setScalar(k < 0.7 ? 0.25 + k * 1.1 : (1 - k) * 3.4);
    });
    const live = act === 'laugh' || act === 'stab' || act === 'zap' || t % 6 < 0.9;
    const odd = Math.floor(t * 4) % 2 === 1;
    spark0.visible = live && odd;
    spark1.visible = live && !odd;
  },
  // 在地下实验室的样子
  below: {
    at: [4.5, 6.3],
    look: { ...look, topColor: LAB },
    says: ['快成功了……', '这次一定不会爆炸', '今晚就霸占楼上的沙发', '三号！你给我回来！', '嘿嘿嘿，加一点点毒药', '嘘，Liren 还没醒', '他还以为自己赢了'],
    laugh: '哈哈哈哈哈！',
    sneak: undefined, // Liren 不在楼下，没有人可以戳
    wear({ head, body }) {
      drawHead(head);
      drawCoat(body, LAB, BLACK);
      // 推到头顶的护目镜
      head.ring('ink', [0.5, 0.03], [0, 0.42, -0.03], { tilt: [-20, 0, 0], line: false });
      for (const s of [-1, 1]) {
        head.tube('bronze', [0.125, 0.115, 0.1], [s * 0.14, 0.545, 0.4], { tilt: [62, s * 16, 0] });
        head.tube(RED, [0.085, 0.085, 0.03], [s * 0.153, 0.61, 0.447], { tilt: [62, s * 16, 0], glow: true, line: false });
      }
      // 手上的毒药瓶，跟着手一起动
      const hand = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
      hand.lathe('toxic', [[0, 0], [0.09, 0.01], [0.13, 0.09], [0.1, 0.17], [0.04, 0.23], [0, 0.23]], [-0.02, -0.02, 0.1], { glow: true });
      hand.tube('cloud', [0.045, 0.05, 0.12], [-0.02, 0.2, 0.1]);
    },
  },
};
