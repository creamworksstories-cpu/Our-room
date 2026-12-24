// 偷看楼上的四个画面
let caught = Infinity;
const dot = (c, color, x, y, rx, ry = rx) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };

function sofa(c, w, h, t) {
  c.fillStyle = '#756b3c';
  c.beginPath(); c.roundRect(14, 26, w - 28, 26, 7); c.fill();
  c.beginPath(); c.roundRect(20, 14, w - 40, 24, 6); c.fill();
  dot(c, '#f4893b', 72, 27 + Math.sin(t * 1.3), 15, 9);
  dot(c, '#f4893b', 58, 23 + Math.sin(t * 1.3), 8);
  c.fillStyle = '#fffdf7';
  c.font = '700 12px sans-serif';
  c.fillText('z', 50 - (t % 2) * 4, 14 - (t % 2) * 4);
}
function door(c, w, h, t) {
  c.fillStyle = '#3e271c';
  c.fillRect(44, 6, 34, 54);
  const open = Math.max(0, Math.sin(t * 0.7)) * 12;
  c.fillStyle = '#050308';
  c.fillRect(44, 6, open, 54);
  if (open > 8 && t % 1.7 > 0.15) for (const x of [47, 52]) dot(c, '#fff4b0', x, 24, 1.8, 1.4);
}
function pot(c, w, h, t) {
  dot(c, '#c0ad99', w / 2, 46, 44, 11);
  dot(c, '#c3cbd6', w / 2, 38, 22, 9);
  dot(c, '#e2506a', w / 2 - 8, 36, 10, 5);
  dot(c, '#f8edd8', w / 2 + 9, 36, 9, 5);
  for (let i = 0; i < 3; i++) dot(c, `rgba(255,255,255,${0.5 - ((t * 0.5 + i / 3) % 1) * 0.5})`, w / 2 - 12 + i * 12, 28 - ((t * 0.5 + i / 3) % 1) * 22, 5);
}
function target(c, w, h, t) {
  // 锁定戴棕色帽子的 Liren
  const x = w / 2 + Math.sin(t * 0.8) * 24;
  c.fillStyle = '#5fb4e6';
  c.beginPath(); c.roundRect(x - 9, 38, 18, 20, 5); c.fill();
  dot(c, '#ffdcc2', x, 28, 13, 12);
  dot(c, '#7a4a2c', x, 21, 15, 9);
  c.strokeStyle = '#ff4a5e';
  c.lineWidth = 2.5;
  c.beginPath(); c.arc(x, 32, 20, 0, 7); c.moveTo(x - 27, 32); c.lineTo(x - 14, 32); c.moveTo(x + 14, 32); c.lineTo(x + 27, 32); c.moveTo(x, 5); c.lineTo(x, 17); c.stroke();
}
const SHOWS = [['沙发', '#37324f', sofa], ['怪门', '#5a4a48', door], ['火锅', '#4a3a3f', pot], ['目标', '#2c4a44', target]];

export default {
  name: '偷看楼上的监视器',
  wall: 'right',
  at: [6.6, 1.95],
  size: [2.9, 1.8, 0.35],
  build(k) {
    k.box('iron', [2.86, 1.76, 0.12], [0, 0.02, 0.06], { round: 0.05 });
    SHOWS.forEach(([name, back, show], i) => {
      const [x, y] = [i % 2 ? 0.7 : -0.7, i < 2 ? 0.92 : 0.08];
      k.box('slate', [1.34, 0.78, 0.2], [x, y, 0.2], { round: 0.07 });
      k.picture({
        size: [1.2, 0.64], at: [x, y + 0.07, 0.31], glow: true, every: 0.12,
        draw(c, w, h, t) {
          c.save();
          c.fillStyle = back;
          c.fillRect(0, 0, w, h);
          if (caught < 3) { // 被发现了：全部变成一只眼睛
            dot(c, '#fffdf7', w / 2, h / 2, 42, 24);
            dot(c, '#e2506a', w / 2 + Math.sin(t * 9 + i) * 8, h / 2, 15, 17);
            dot(c, '#1d1730', w / 2 + Math.sin(t * 9 + i) * 8, h / 2, 6, 12);
          } else show(c, w, h, t + i);
          c.fillStyle = 'rgba(0,0,0,.2)';
          for (let v = 0; v < h; v += 4) c.fillRect(0, v, w, 1.5);
          c.fillStyle = 'rgba(255,255,255,.1)';
          c.fillRect(0, ((t * 26 + i * 20) % (h + 14)) - 14, w, 12);
          c.font = '700 10px "PingFang SC", "Microsoft YaHei", sans-serif';
          c.fillStyle = '#fffdf7';
          c.fillText(name, 5, 12);
          if (t % 1 < 0.6) dot(c, '#ff4a5e', w - 9, 9, 3.4);
          c.restore();
        },
      });
    });
    k.light({ at: [0, 0.7, 0.8], color: '#8fb8ff', reach: 2.6 });
  },
  live(parts, t, night, since) { caught = since; },
};
