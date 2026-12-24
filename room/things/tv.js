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

const text = (c, s, x, y, size, color, align = 'center') => {
  c.font = `900 ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(s, x, y);
};
const slab = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const back = (c, color, w, h) => slab(c, color, 0, 0, w, h);

// 恐怖片《半夜敲门》，18 秒一圈
function horror(c, w, h, t) {
  const s = t % 18;
  if (s < 6) house(c, w, h, s);
  else if (s < 14) hallway(c, w, h, s - 6);
  else if (s < 16) scare(c, w, h, s - 14);
  else snow(c, w, h, t);
}

// 天气预报：三个房间轮流报
function weather(c, w, h, t) {
  const [place, sky, what] = [['客厅', '#4d7fb8', '大雪，火锅晴'], ['地下室', '#3b5a3a', '毒雾，局部电击'], ['盟主厅', '#6a4f96', '多云，有飞龙']][Math.floor(t / 4) % 3];
  back(c, sky, w, h);
  blob(c, '#fffdf7', 34, 26, 17, 10); blob(c, '#fffdf7', 24, 30, 11, 8); blob(c, '#fffdf7', 46, 30, 11, 8);
  for (let i = 0; i < 7; i++) blob(c, place === '地下室' ? '#9dff57' : place === '客厅' ? '#ffffff' : '#ffd23e', 18 + i * 5.5, 41 + ((t * 13 + i * 6) % 16), 1.7, place === '客厅' ? 1.7 : 3);
  text(c, place, 98, 22, 19, '#ffe75e');
  text(c, what, 98, 44, 9.5, '#ffffff');
  slab(c, '#1d1730', 0, h - 13, w, 13);
  text(c, '出门记得带伞，不要带刀', w / 2 + Math.sin(t * 0.8) * 8, h - 6, 9, '#ffffff');
}

// 盟主的招募广告
function advert(c, w, h, t) {
  back(c, '#e2468c', w, h);
  c.save();
  c.translate(38, 42);
  for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); poly(c, i % 2 ? '#f39bbd' : '#e2468c', [0, 0], [-14, 90], [14, 90]); }
  c.restore();
  const y = 42 + Math.sin(t * 5) * 2;
  for (const s of [-1, 1]) { blob(c, '#ff7fb6', 38 + s * 19, y + 10, 7, 17); }
  blob(c, '#ff7fb6', 38, y - 3, 19, 18); blob(c, '#ffdcc2', 38, y + 3, 15, 13);
  poly(c, '#ffd23e', [28, y - 18], [28, y - 28], [33, y - 22], [38, y - 30], [43, y - 22], [48, y - 28], [48, y - 18]);
  for (const s of [-1, 1]) blob(c, '#3d3147', 38 + s * 6, y + 2, 2, 3);
  blob(c, '#b5484f', 38, y + 10, 4, 1 + Math.abs(Math.sin(t * 7)) * 3);
  const [a, b] = [['诚征', '暗黑使者'], ['包吃', '蜂蜜另算'], ['现在来', '马上录取']][Math.floor(t / 2.5) % 3];
  text(c, a, 101, 25, 19, '#ffe75e');
  text(c, b, 101, 50, 14.5, '#ffffff');
}

// 地下室的监视器
function camera(c, w, h, t) {
  back(c, '#0d2416', w, h);
  for (let y = 0; y < h; y += 4) slab(c, 'rgba(157,255,87,.05)', 0, y, w, 1.5);
  poly(c, '#17402a', [0, h], [0, 56], [w, 56], [w, h]);
  for (const x of [24, 54]) { slab(c, '#2c7a4a', x - 9, 24, 18, 34); blob(c, '#5fdc8c', x, 38 + Math.sin(t * 1.4 + x) * 4, 5, 6); }
  // 走来走去的人，走到一半突然看镜头
  const s = t % 9;
  const close = s > 6.5;
  const x = close ? 100 : 78 + Math.sin(t * 0.9) * 34;
  const k = close ? 2.3 : 1;
  blob(c, '#0a1a10', x, 52 + (close ? 12 : 0), 7 * k, 10 * k); blob(c, '#7bd89c', x, 38, 7 * k, 7 * k); blob(c, '#c6f7d6', x, 35 - k, 7.4 * k, 5 * k);
  for (const e of [-2.8, 2.8]) blob(c, '#ffffff', x + e * k, 39, 1.2 * k, 1.2 * k);
  if (Math.floor(t * 1.4) % 2) blob(c, '#ff3b45', 9, 9, 3, 3);
  text(c, '三号舱　录影中', 16, 9.5, 8.5, '#c6f7d6', 'left');
  if (close) text(c, '……他在看镜头', w / 2, h - 7, 9, '#c6f7d6');
}

// 半夜购物台
function shop(c, w, h, t) {
  back(c, '#f8c544', w, h);
  slab(c, '#e2506a', 0, 0, w, 17);
  text(c, '阿桄严选', w / 2, 9, 11, '#ffffff');
  const [name, price, draw] = [
    ['毒药（买一送一）', '只要 9 块', () => { blob(c, '#9dff57', 34, 48, 14, 13); slab(c, '#9dff57', 29, 28, 10, 14); slab(c, '#8a5638', 28, 24, 12, 6); }],
    ['二手幻觉头盔', '头洗干净再戴', () => { blob(c, '#9868cc', 34, 46, 17, 17); slab(c, '#3d3147', 19, 46, 30, 9); for (const e of [-7, 7]) blob(c, '#ff5fa8', 34 + e, 50, 4, 3.4); }],
    ['被关过的沙发', '其实还没抢到', () => { slab(c, '#756b3c', 15, 34, 38, 14); slab(c, '#8d8249', 12, 44, 44, 15); }],
  ][Math.floor(t / 4) % 3];
  draw();
  text(c, name, 99, 34, 9.8, '#3a1f35');
  text(c, price, 99, 52, 12, '#c22f3e');
  text(c, Math.floor(t * 1.5) % 2 ? '电话打不通哦' : '马上打电话！', 99, 68, 9, '#3a1f35');
}

// 猫看着你
function cat(c, w, h, t) {
  back(c, '#ffe1b8', w, h);
  const y = 50 + Math.sin(t * 1.2) * 1.5;
  for (const s of [-1, 1]) poly(c, '#f4893b', [71 + s * 40, y - 12], [71 + s * 34, y - 47], [71 + s * 12, y - 29]);
  blob(c, '#f4893b', 71, y, 43, 34);
  for (const x of [-9, 0, 9]) slab(c, '#d96f27', 71 + x - 2, y - 33, 4, 12);
  blob(c, '#fffdf7', 71, y + 15, 18, 11);
  const shut = t % 5 > 4.7;
  for (const s of [-1, 1]) { blob(c, '#9cc94f', 71 + s * 18, y - 3, 9, shut ? 1 : 9); if (!shut) blob(c, '#3d3147', 71 + s * 18 + Math.sin(t * 0.7) * 3, y - 3, 3, 8); }
  blob(c, '#e2506a', 71, y + 9, 4, 3);
  if (t % 11 > 8) text(c, '……', 71, 9, 14, '#8a5638');
}

const CHANNELS = [['恐怖片《半夜敲门》', horror], ['天气预报', weather], ['盟主招募广告', advert], ['地下室监视器', camera], ['半夜购物台', shop], ['猫看着你', cat]];
const set = { on: 0, at: -Infinity };

export default {
  name: '壁炉电视柜',
  at: [0.1, 1.95],
  turn: 1,
  size: [2.9, 0.8, 1.6],
  // 点一下换一台
  tap(t) {
    Object.assign(set, { on: (set.on + 1) % CHANNELS.length, at: t });
    return { note: `第 ${set.on + 1} 台：${CHANNELS[set.on][0]}` };
  },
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
    // 屏幕：换台的时候先闪一下雪花
    k.picture({
      size: [1.42, 0.76],
      at: [0, 0.73, 0.005],
      glow: true,
      every: 0.08,
      draw(c, w, h, t) {
        c.save();
        c.beginPath(); c.rect(0, 0, w, h); c.clip();
        if (t - set.at < 0.35) snow(c, w, h, t); else CHANNELS[set.on][1](c, w, h, t);
        c.restore();
      },
    });
  },
};
