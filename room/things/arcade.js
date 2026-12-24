import { champion, nameOf } from '../../site/scores.js';

const BODY = '#5669cf';
const text = (c, n) => { c.font = `900 ${n}px "PingFang SC", "Microsoft YaHei", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; };

// 屏幕：一边播「躲电击」的样子，一边播第一名是谁
function screen(c, w, h, t) {
  c.fillStyle = '#1b1733';
  c.fillRect(0, 0, w, h);
  if (t % 9 > 4.5) {
    const { row } = champion;
    const name = row && nameOf(row);
    c.fillStyle = '#ffd23e'; text(c, 12); c.fillText('第一名', w / 2, 14);
    c.fillStyle = '#fffdf7'; text(c, row ? Math.min(17, (w - 8) / [...name].length) : 14); c.fillText(row ? name || '？？？' : '等你来', w / 2, 36);
    c.fillStyle = '#9dff57'; text(c, 15); c.fillText(row ? `${row.s} 分` : '挑战！', w / 2, 57);
    return;
  }
  const lane = w / 5;
  const beat = t % 1.5;
  const hot = Math.floor(t / 1.5) * 2 % 5;
  for (let i = 0; i < 5; i++) {
    const on = i === hot || i === (hot + 1) % 5;
    c.fillStyle = on ? '#ff4a5e' : '#39406b';
    c.fillRect(i * lane + 1, h - 9, lane - 2, 7);
    if (!on || beat < 1) continue;
    c.strokeStyle = '#8fd8ff'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo((i + 0.5) * lane, 0); c.lineTo((i + 0.2) * lane, h * 0.3); c.lineTo((i + 0.8) * lane, h * 0.55); c.lineTo((i + 0.5) * lane, h - 9); c.stroke();
  }
  // 逃跑的阿桄
  const to = (hot + 3) % 5;
  const from = (hot + 1) % 5;
  const x = (from + (to - from) * Math.min(1, beat / 0.9) + 0.5) * lane;
  const y = h - 25 - Math.abs(Math.sin(t * 12)) * 3;
  c.fillStyle = '#2b2636'; c.fillRect(x - 5, y + 5, 10, 11);
  c.fillStyle = '#dfad86'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
  c.fillStyle = '#d9d8e6'; c.beginPath(); c.arc(x, y - 2, 8.6, Math.PI, 0); c.fill();
  c.fillStyle = '#ff4a5e'; c.fillRect(x - 4.5, y, 3, 3); c.fillRect(x + 1.5, y, 3, 3);
}

export default {
  name: '街机「躲电击」',
  at: [10.35, 0.2],
  size: [1.25, 1.15, 2.6],
  play: 'dodge', // 点了就打开小游戏
  work: [[0, 1.0]],
  cheer: ['破纪录了！', '再来一局！', '我躲过了！', '看到没？绝缘体！'],
  sulk: ['💥 又被电到！', '不算！手滑了！', '机器坏了吧？！', '就差一点点！'],
  build(k) {
    for (const s of [-1, 1]) k.flat(BODY, [[-0.5, 0], [0.42, 0], [0.42, 0.86], [0.53, 0.98], [0.53, 1.08], [0.2, 1.2], [0.1, 1.86], [0.4, 1.98], [0.4, 2.36], [-0.5, 2.36]], 0.09, [s * 0.555, 0, 0], { tilt: [0, -90, 0] });
    k.box('ink', [1.04, 0.92, 0.84], [0, 0, -0.03], { round: 0.03 });
    k.box('ink', [1.04, 1.4, 0.5], [0, 0.9, -0.22], { round: 0.03 });
    k.box('mango', [0.34, 0.42, 0.04], [0, 0.26, 0.4], { round: 0.03 });
    for (const x of [-0.07, 0.07]) k.box('ink', [0.03, 0.13, 0.02], [x, 0.42, 0.425], { round: 0.008, line: false });
    // 屏幕
    k.box('iron', [1.02, 0.78, 0.07], [0, 1.13, 0.1], { round: 0.04, tilt: [-9, 0, 0] });
    k.picture({ size: [0.86, 0.62], at: [0, 1.21, 0.15], tilt: [-9, 0, 0], glow: true, every: 0.1, draw: screen });
    // 操作台：摇杆和按钮
    k.box('grape', [1.03, 0.12, 0.42], [0, 0.92, 0.28], { round: 0.04, tilt: [14, 0, 0] });
    for (const [x, z, color] of [[0.1, 0.32, 'berry'], [0.25, 0.26, 'mango'], [0.38, 0.34, 'lime']]) k.tube(color, [0.062, 0.055, 0.06], [x, 1.0, z], { round: 0.015 });
    k.part('stick', [-0.24, 1.02, 0.28]).bar('steel', [0, 0, 0], [0, 0.17, 0], 0.022).ball('berry', [0.13, 0.13, 0.13], [0, 0.14, 0]);
    // 招牌
    k.box('pink', [1.04, 0.34, 0.14], [0, 2.0, 0.32], { round: 0.03, lamp: true });
    k.picture({ size: [0.96, 0.28], at: [0, 2.03, 0.396], glow: true, draw(c, w, h) { text(c, 23); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#3a1f35'; c.strokeText('躲电击', w / 2, h / 2 + 1); c.fillStyle = '#ffe75e'; c.fillText('躲电击', w / 2, h / 2 + 1); } });
    k.flat('mango', [[0.03, 0.2], [-0.1, -0.02], [-0.01, -0.02], [-0.05, -0.2], [0.11, 0.04], [0.02, 0.04], [0.1, 0.2]], 0.06, [0, 2.39, 0.05], { glow: true });
  },
  live({ stick }, t, night, since) {
    const busy = since < 3;
    stick.rotation.z = Math.sin(t * (busy ? 16 : 1.2)) * (busy ? 0.4 : 0.06);
  },
};
