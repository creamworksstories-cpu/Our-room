// 幻觉植入机。Liren 以为他占领了地下室、把阿桄关起来，其实他一直坐在这里做梦。
// 画面会在「他脑袋里的样子」和「真相」之间来回切换，点这台机器可以马上切换。
import { base, FACE } from '../tank.js';

const S = Math.SQRT1_2;
const front = (r, x = 0) => [S * r + S * x, S * r - S * x]; // 正面：离中心多远、偏右多少
const SEAT = [...front(0.06)];
const text = (c, n) => { c.font = `900 ${n}px "PingFang SC", "Microsoft YaHei", sans-serif`; };
const dot = (c, color, x, y, rx, ry = rx) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };

// 头盔：罩住帽子的紫色罩子、一圈亮环、几根天线，眼睛前面是转个不停的漩涡
function helmet(k) {
  k.ball('grape', [0.82, 0.66, 0.8], [0, 0.42, -0.06], { glass: true, warp: ([x, y, z]) => (y < 0 ? [x * 0.97, 0, z * 0.97] : [x, y, z]) });
  k.ring('toxic', [0.4, 0.035], [0, 0.71, -0.06], { glow: true });
  for (const [a, y] of [[40, 0.9], [140, 0.9], [220, 0.9], [320, 0.9]]) {
    const [x, z] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
    k.bar('iron', [x * 0.28, y, z * 0.28 - 0.06], [x * 0.46, y + 0.16, z * 0.46 - 0.06], 0.025);
    k.ball('pink', [0.12, 0.12, 0.12], [x * 0.48, y + 0.13, z * 0.48 - 0.06], { glow: true });
  }
  k.tube('iron', [0.12, 0.06, 0.1], [0, 1.05, -0.06]);
  k.ball('toxic', [0.15, 0.15, 0.15], [0, 1.13, -0.06], { glow: true });
  k.box('ink', [0.7, 0.22, 0.14], [0, 0.22, 0.33], { round: 0.06 });
  k.picture({
    size: [0.62, 0.19], at: [0, 0.235, 0.405], glow: true, every: 0.08,
    draw(c, w, h, t) {
      c.fillStyle = '#1d1730';
      c.fillRect(0, 0, w, h);
      for (const [x, way] of [[16, 1], [46, -1]]) {
        dot(c, '#ff5fa8', x, h / 2, 9);
        c.strokeStyle = '#fffdf7';
        c.lineWidth = 2.4;
        c.beginPath();
        for (let i = 0; i <= 40; i++) { const a = (i / 40) * 13 + t * 3; c.lineTo(x + Math.cos(a) * way * (i / 40) * 8.4, h / 2 + Math.sin(a) * (i / 40) * 8.4); }
        c.stroke();
      }
    },
  });
}

// 他脑袋里正在演什么：阿桄在舱里被电，Liren 在旁边得意
function show(c, w, h, t) {
  c.fillStyle = '#23385c';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#31496f';
  c.fillRect(0, 62, w, h - 62);
  c.fillStyle = '#a5ecff';
  c.beginPath(); c.roundRect(12, 20, 42, 46, 6); c.fill();
  c.fillStyle = '#4d4b60';
  c.fillRect(9, 17, 48, 6);
  c.fillRect(9, 63, 48, 7);
  const y = 40 + Math.sin(t * 7) * 1.2;
  c.fillStyle = '#f3f0ea';
  c.beginPath(); c.roundRect(27, y + 7, 12, 14, 4); c.fill();
  // 科学怪人的头：凌乱的银白头发，刘海盖住一只眼睛
  c.fillStyle = '#cbe3f0';
  c.beginPath();
  [[22, y + 3], [21, y - 8], [26, y - 8], [27, y - 15], [32, y - 11], [37, y - 16], [39, y - 9], [45, y - 10], [44, y + 7], [22, y + 7]].forEach((p) => c.lineTo(...p));
  c.closePath();
  c.strokeStyle = '#3d3147';
  c.lineWidth = 2.4;
  c.stroke();
  c.fill();
  dot(c, '#e6e4e6', 33, y + 2, 9, 7.6);
  c.strokeStyle = '#3d3147';
  c.lineWidth = 1.6;
  c.beginPath();
  for (const x of [29.5, 36.5]) { c.moveTo(x - 1.8, y); c.lineTo(x + 1.8, y + 3.4); c.moveTo(x + 1.8, y); c.lineTo(x - 1.8, y + 3.4); }
  c.stroke();
  c.fillStyle = '#cbe3f0';
  c.beginPath();
  [[23, y - 5], [25, y + 5], [27.5, y - 2], [30.5, y + 4], [33, y - 3], [36, y - 1], [38, y - 4], [42, y + 1], [43, y - 5], [33, y - 11]].forEach((p) => c.lineTo(...p));
  c.fill();
  c.strokeStyle = '#ffef7a';
  c.lineWidth = 2.6;
  c.beginPath();
  for (const [x, flip] of [[18, 1], [48, -1]]) [[0, 24], [4, 33], [-2, 42], [4, 52]].forEach(([d, v], i) => { const px = x + d * flip * (Math.floor(t * 1.5) % 2 ? 1 : -1); if (i) c.lineTo(px, v); else c.moveTo(px, v); });
  c.stroke();
  const j = 45 - Math.abs(Math.sin(t * 4)) * 4;
  c.strokeStyle = '#f3f0ea';
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(82, j + 12); c.lineTo(73, j + 1); c.moveTo(94, j + 12); c.lineTo(103, j + 1); c.stroke();
  c.fillStyle = '#f3f0ea';
  c.beginPath(); c.roundRect(80, j + 8, 16, 15, 4); c.fill();
  dot(c, '#ffdcc2', 88, j, 10, 9);
  c.fillStyle = '#7f4a2c';
  c.beginPath(); c.ellipse(88, j - 3, 11.5, 9, 0, Math.PI, 0); c.fill();
  c.fillRect(86, j - 4.5, 17, 3);
  dot(c, '#3d3147', 86, j + 2, 1.4); dot(c, '#3d3147', 92, j + 2, 1.4);
  c.fillStyle = 'rgba(20,14,34,.82)';
  c.fillRect(0, 0, w, 14);
  text(c, 9.5);
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = '#fffdf7';
  c.fillText('Liren 脑内直播', 15, 7.5);
  if (t % 1.4 < 0.9) dot(c, '#ff4a5e', 8, 7.3, 3);
}

export default {
  name: '幻觉植入机',
  at: [8.05, 7],
  size: [1.9, 1.9, 3.2],
  work: [[-0.85, 1.5]],
  cheer: ['加大剂量！', '他以为我被关着，哈哈', '再给他演一集', '梦里什么都有'],
  dream: {
    who: 'owner',             // 谁在做梦：真相里他坐在这里
    by: 'aguang',             // 谁植入的：露出真相时他在机器旁边大笑
    at: [SEAT[0], 0.27, SEAT[1]],
    face: 45,
    tall: 3.4,               // 他说的话显示在多高
    hides: ['reset-button'],  // 只在幻觉里才有的东西
    first: 12, real: 20, again: 28, // 进来几秒后露出真相、真相演几秒、幻觉再演几秒
    captions: { real: '真相：Liren 一直在做梦', dream: '幻觉：Liren 脑袋里的画面' },
    reveal: ['哈哈哈，全都是幻觉！', '被关住的是你的脑袋！', '我一直都在外面哦～'],
    says: ['嘿嘿……出不来了吧……', '钥匙……在我这里……', '地球……是我的了……', '阿桄……里面舒服吗……', '我来救你了……呼噜……'],
    ouch: ['嗯……再电他一次……', '我赢了……呼噜呼噜……'],
    wear({ head }) { helmet(head); },
  },
  build(k) {
    base(k, '幻觉植入机');
    // 椅子
    const [sx, sz] = SEAT;
    const box = (color, size, r, x, y, o = {}) => { const [px, pz] = front(r, x); k.box(color, size, [px, y, pz], { tilt: [0, 45, 0], round: 0.06, ...o }); };
    box('grape', [0.72, 0.26, 0.6], 0.06, 0, 0.3);
    box('grape', [0.72, 0.95, 0.17], -0.27, 0, 0.42);
    for (const s of [-1, 1]) {
      box('iron', [0.13, 0.46, 0.5], 0.02, s * 0.42, 0.34);
      box('toxic', [0.09, 0.03, 0.3], 0.06, s * 0.42, 0.8, { glow: true, round: 0.01, line: false });
      // 从椅子通到头盔的管子
      const pipe = [[-0.2, 0.5, 0.5], [-0.24, 0.64, 1.1], [-0.18, 0.56, 1.62], [-0.06, 0.38, 1.76]].map(([r, x, y]) => { const [px, pz] = front(r, s * x); return [px, y, pz]; });
      for (let i = 1; i < pipe.length; i++) k.bar('pink', pipe[i - 1], pipe[i], 0.04);
    }
    // 后面的大屏幕
    for (const s of [-1, 1]) { const [px, pz] = front(-0.42, s * 0.42); k.bar('iron', [px, 0.2, pz], [px, 2.05, pz], 0.045); }
    box('iron', [1.66, 1.14, 0.12], -0.42, 0, 2.0, { round: 0.05 });
    const [qx, qz] = front(-0.352);
    k.picture({
      size: [1.53, 1.02], at: [qx, 2.06, qz], tilt: [0, 45, 0], glow: true, every: 0.1,
      draw(c, width, height, t, night, real) {
        const [w, h] = [120, 80];
        c.scale(width / w, height / h);
        if (real) { show(c, w, h, t); return; }
        c.fillStyle = '#1d1730';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(157,255,87,${0.05 + 0.1 * ((i * 7) % 3)})`; c.fillRect((i * 37 + t * 11) % w, (i * 23 + t * 5) % h, 9, 1.6); }
        text(c, 14.5);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#9dff57';
        c.fillText('这里什么都没有', w / 2, h / 2);
      },
    });
    // 操作台：阿桄推这根拉杆
    k.box('slate', [0.27, 0.6, 0.27], [-0.62, 0, 0.62], { round: 0.04 });
    k.part('lever', [-0.62, 0.6, 0.62]).bar('steel', [0, 0, 0], [0, 0.24, 0], 0.026).ball('berry', [0.14, 0.14, 0.14], [0, 0.2, 0]);
    // 没人坐的时候，头盔挂在椅子上面
    helmet(k.part('spare', [sx, 0.98, sz]));
  },
  live({ spare, lever }, t, night, since, inside, real) {
    spare.visible = !real;
    spare.rotation.y = FACE;
    lever.rotation.z = since < 1.6 ? 0.5 * Math.cos((since / 1.6) * Math.PI * 2) : 0.5;
  },
};
