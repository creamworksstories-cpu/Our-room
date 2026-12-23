const blob = (c, color, x, y, rx, ry) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
const poly = (c, color, ...pts) => { c.fillStyle = color; c.beginPath(); for (const [x, y] of pts) c.lineTo(x, y); c.fill(); };

// 山上的鬼屋：窗户像眼睛，会眨；打一次雷，跳出片名
function house(c, w, h, s) {
  const flash = s > 2.4 && s < 2.65;
  c.fillStyle = flash ? '#a99fd6' : '#241b45';
  c.fillRect(0, 0, w, h);
  blob(c, '#f3e6b0', 108, 24, 16, 16);
  blob(c, '#d9c88c', 113, 20, 4, 4);
  blob(c, '#0c0818', 62, 84, 100, 28);
  poly(c, '#0c0818', [32, 66], [34, 30], [28, 32], [50, 8], [72, 30], [66, 30], [68, 66]);
  poly(c, '#0c0818', [64, 66], [65, 40], [60, 41], [76, 24], [90, 40], [85, 40], [86, 66]);
  const open = s % 2.6 > 2.4 ? 0.8 : 5;
  for (const x of [43, 57]) blob(c, '#ffb62e', x, 36, 4.5, open);
  poly(c, '#d3202f', [44, 60], [44, 50], [50, 46], [56, 50], [56, 60]);
  if (s < 2.65) return;
  c.font = '900 27px "PingFang SC", "Microsoft YaHei", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 6;
  c.lineJoin = 'round';
  c.strokeStyle = '#0c0818';
  c.strokeText('半夜敲门', w / 2, h / 2 + 2);
  c.fillStyle = '#ff3b45';
  c.fillText('半夜敲门', w / 2, h / 2 + 2);
}

function ghost(c, x, y, r) {
  c.fillStyle = '#e9eef2';
  c.beginPath();
  c.arc(x, y, r, Math.PI, 0);
  c.lineTo(x + r * 1.15, y + r * 2.4);
  for (let i = 1; i <= 4; i++) c.lineTo(x + r * (1.15 - i * 0.575), y + r * (i % 2 ? 2 : 2.4));
  c.fill();
  for (const e of [-0.42, 0.42]) blob(c, '#0c0818', x + e * r, y, r * 0.24, r * 0.34);
  blob(c, '#0c0818', x, y + r * 0.85, r * 0.26, r * 0.42);
}

// 走廊：灯每灭一次，鬼就更近一点
function hallway(c, w, h, s) {
  const step = Math.floor(s / 2);
  if (s % 2 > 1.5) {
    c.fillStyle = '#05040a';
    c.fillRect(0, 0, w, h);
    for (const x of [-7, 7]) blob(c, '#ff3b45', w / 2 + x, 32, 2.6, 2.6);
    return;
  }
  const [l, r, a, b] = [50, 92, 16, 54];
  poly(c, '#1a2e2a', [0, 0], [w, 0], [r, a], [l, a]);
  poly(c, '#345249', [0, 0], [l, a], [l, b], [0, h]);
  poly(c, '#345249', [w, 0], [r, a], [r, b], [w, h]);
  poly(c, '#4a332c', [0, h], [l, b], [r, b], [w, h]);
  poly(c, '#213a34', [l, a], [r, a], [r, b], [l, b]);
  poly(c, '#0c0818', [60, 22], [82, 22], [82, b], [60, b]);
  for (const x of [18, w - 18]) poly(c, '#14231f', [x - 9, 22], [x + 9, 22], [x + 9, 62], [x - 9, 62]);
  poly(c, '#fff3b8', [58, 2], [84, 2], [80, 9], [62, 9]);
  if (step) ghost(c, w / 2, [0, 33, 30, 27][step], [0, 7, 13, 27][step]);
}

// 突脸
function scare(c, w, h, s) {
  c.fillStyle = '#8d0f1d';
  c.fillRect(0, 0, w, h);
  const x = w / 2 + Math.sin(s * 34) * 3;
  const y = h / 2 + Math.cos(s * 27) * 2;
  const grow = Math.min(1, 0.6 + s * 1.6);
  blob(c, '#f2f4ee', x, y, 52 * grow, 46 * grow);
  for (const e of [-1, 1]) {
    blob(c, '#0c0818', x + e * 21 * grow, y - 11 * grow, 13 * grow, 14 * grow);
    blob(c, '#ff3b45', x + e * 21 * grow, y - 9 * grow, 4, 4);
  }
  blob(c, '#0c0818', x, y + 20 * grow, 17 * grow, 17 * grow);
  for (const e of [-9, 0, 9]) poly(c, '#f2f4ee', [x + e - 4, y + 5 * grow], [x + e + 4, y + 5 * grow], [x + e, y + 13 * grow]);
}

// 没信号的雪花
function snow(c, w, h, t) {
  c.fillStyle = '#6f6a7c';
  c.fillRect(0, 0, w, h);
  let n = Math.floor(t * 12) * 7919 + 1;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    c.fillStyle = next() < 0.5 ? '#d9d6e0' : '#2c2738';
    c.fillRect(next() * w, next() * h, 5, 2.5);
  }
}

export default {
  name: '壁炉电视柜',
  at: [0.1, 1.95],
  turn: 1,
  size: [2.9, 0.8, 1.6],
  build(k) {
    // 长石柜，中间挖空烧火
    k.box('stone', [2.8, 0.15, 0.7], [0, 0.42, -0.03], { round: 0.03 });
    k.box('stone', [2.8, 0.12, 0.7], [0, 0, -0.03], { round: 0.03 });
    for (const x of [-1.15, 1.15]) k.box('stone', [0.5, 0.36, 0.66], [x, 0.09, -0.04], { round: 0.02 });
    k.box('#2b1c18', [1.84, 0.34, 0.1], [0, 0.1, -0.2], { line: false });
    k.picture({
      size: [1.8, 0.3],
      at: [0, 0.12, 0.1],
      glow: true,
      every: 0.1,
      draw(c, w, h, t) {
        c.clearRect(0, 0, w, h);
        for (const [color, tall, wide] of [['#e8641f', 1, 13], ['#ffae35', 0.72, 9], ['#fff0b0', 0.4, 5]]) {
          c.fillStyle = color;
          for (let i = 0; i < 11; i++) {
            const x = 14 + i * 15.2;
            const top = h - h * tall * (0.62 + 0.34 * Math.sin(t * (3 + (i % 3)) + i * 1.9));
            c.beginPath();
            c.moveTo(x - wide, h);
            c.quadraticCurveTo(x - wide * 0.7, (h + top) / 2, x + Math.sin(t * 4 + i) * 3, top);
            c.quadraticCurveTo(x + wide * 0.7, (h + top) / 2, x + wide, h);
            c.fill();
          }
        }
      },
    });
    k.light({ at: [0, 0.35, 0.6], color: '#ff9a45', reach: 3.2 });
    k.box('ink', [0.5, 0.04, 0.3], [0, 0.56, -0.05]);
    k.box('ink', [0.12, 0.1, 0.08], [0, 0.58, -0.08]);
    k.box('ink', [1.56, 0.9, 0.1], [0, 0.66, -0.06], { round: 0.04 });
    // 屏幕：恐怖片《半夜敲门》，18 秒一圈
    k.picture({
      size: [1.42, 0.76],
      at: [0, 0.73, 0.005],
      glow: true,
      every: 0.08,
      draw(c, w, h, t) {
        const s = t % 18;
        if (s < 6) house(c, w, h, s);
        else if (s < 14) hallway(c, w, h, s - 6);
        else if (s < 16) scare(c, w, h, s - 14);
        else snow(c, w, h, t);
      },
    });
  },
};
