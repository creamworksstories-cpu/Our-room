// 边缘柔柔的一团光
const puff = (c, x, y, rx, ry, rgb, alpha) => {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.5, `rgba(${rgb},${alpha * 0.4})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(-rx, -rx, rx * 2, rx * 2);
  c.restore();
};

// 平底的云：先画被照亮的边，再叠上比较暗的云身
const cloud = (c, x, y, s, edge, body) => {
  c.save();
  c.beginPath();
  c.rect(x - 80 * s, y - 60 * s, 160 * s, 61 * s);
  c.clip();
  for (const [color, dx, dy, k] of [[edge, 0, 0, 1], [body, -2.5, -3.5, 0.93]]) {
    c.fillStyle = color;
    for (const [px, py, r] of [[-50, 0, 11], [-31, -6, 17], [-7, -14, 23], [20, -9, 19], [40, -2, 14], [57, 1, 8]]) {
      c.beginPath();
      c.arc(x + (px + dx) * s, y + (py + dy) * s, r * s * k, 0, 7);
      c.fill();
    }
  }
  c.restore();
};

// 一层山：越尖的地方越高
const hills = (c, w, h, base, tall, p, color) => {
  const up = (x, f) => 1 - Math.abs(Math.sin(x * f + p));
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 3) c.lineTo(x, base - tall * (0.62 * up(x, 0.0085) + 0.26 * up(x, 0.023) + 0.12 * up(x, 0.061)));
  c.lineTo(w, h);
  c.fill();
};

const DAY = {
  sky: ['#54618c', '#9a8bab', '#eda98f', '#ffd9a0'], hills: ['#b98d99', '#8d6f86', '#5d5069'],
  sea: ['#f3b58d', '#6f6a8a', '#3f4566'], edge: '#ffd2a6', body: '#c79aa8', far: '#e3b0a5',
  town: '#7a6079', shore: '#2f2c40', glow: '255,214,150', shine: '#fff0c4', orb: '#fff3cf',
};
const NIGHT = {
  sky: ['#0f1433', '#222a57', '#453f73', '#7b5a7d'], hills: ['#3f3c68', '#2c2c53', '#1d1f3f'],
  sea: ['#5a4a74', '#262a55', '#12152f'], edge: '#8d8fbd', body: '#3d4170', far: '#4d4a78',
  town: '#191a36', shore: '#0c0d1f', glow: '206,214,255', shine: '#dfe4ff', orb: '#fdf6dc',
};

export default {
  name: '海景落地窗',
  wall: 'right',           // 挂在右墙
  at: [0.25, 0.1],         // 离墙角几格、离地多高
  size: [5.35, 3.75, 0.36], // 宽、高、突出墙面多少
  build(k) {
    // 窗外的海湾：白天是落日，晚上有月亮、星星和对岸的灯
    k.picture({
      size: [5.1, 3.5],
      at: [0, 0.12, 0.02],
      glow: true,
      every: 0.25,
      draw(c, w, h, t, night) {
        const o = night ? NIGHT : DAY;
        const sea = 212;                              // 海平面
        const [ox, oy] = night ? [338, 122] : [338, 186]; // 月亮、太阳
        const shade = (y0, y1, colors) => { const g = c.createLinearGradient(0, y0, 0, y1); colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v)); return g; };
        c.fillStyle = shade(0, sea, o.sky);
        c.fillRect(0, 0, w, sea);
        if (night) {
          c.fillStyle = '#fff6dc';
          for (let i = 0; i < 70; i++) {
            const r = i % 9 ? 1.3 : 2.4;
            c.globalAlpha = 0.45 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.3) + i * 2);
            c.fillRect((i * 89 + 7) % w, (i * i * 13 + i * 31) % 168, r, r);
          }
          c.globalAlpha = 1;
          // 每 14 秒一颗流星
          const s = (t % 14) / 1.2;
          if (s < 1) { c.strokeStyle = `rgba(255,250,230,${1 - s})`; c.lineWidth = 1.8; c.beginPath(); c.moveTo(170 + s * 90, 96 + s * 34); c.lineTo(146 + s * 90, 87 + s * 34); c.stroke(); }
        }
        puff(c, ox, oy, 170, 120, o.glow, night ? 0.45 : 0.95);
        c.fillStyle = o.orb;
        c.beginPath();
        c.arc(ox, oy, night ? 19 : 22, 0, 7);
        c.fill();
        if (night) { c.fillStyle = '#e6dcc0'; for (const [x, y, r] of [[-6, -4, 4], [5, 5, 5], [6, -8, 2.5]]) { c.beginPath(); c.arc(ox + x, oy + y, r, 0, 7); c.fill(); } }
        // 云慢慢飘：远的小而淡，近的大
        const drift = (x, v) => ((x + t * v) % (w + 220)) - 110;
        for (const [x, y, s] of [[40, 150, 0.55], [250, 162, 0.5], [430, 146, 0.6], [590, 158, 0.5]]) cloud(c, drift(x, 0.7), y, s, o.edge, o.far);
        for (const [x, y, s] of [[215, 62, 1.15], [420, 44, 0.95], [560, 112, 0.85], [20, 108, 0.9]]) cloud(c, drift(x, 1.6), y, s, o.edge, o.body);
        hills(c, w, sea, sea, 66, 0.9, o.hills[0]);
        hills(c, w, sea, sea + 2, 44, 2.3, o.hills[1]);
        hills(c, w, sea, sea + 4, 24, 4.1, o.hills[2]);
        c.fillStyle = shade(sea, h, o.sea);
        c.fillRect(0, sea, w, h - sea);
        // 对岸小城，晚上亮灯，灯影落在水里
        for (let i = 0; i < 17; i++) {
          const [x, tall] = [112 + i * 9.5, 7 + ((i * 7) % 5) * 4.5];
          c.fillStyle = o.town;
          c.fillRect(x, sea - tall, 8, tall);
          if (!night) continue;
          c.fillStyle = i % 3 ? '#ffce7d' : '#ffe9bd';
          for (let y = sea - tall + 2.5; y < sea - 2; y += 4.5) if ((i * 3 + Math.round(y)) % 4) { c.fillRect(x + 1.5, y, 1.9, 2); c.fillRect(x + 4.8, y, 1.9, 2); }
          c.globalAlpha = 0.28 + 0.14 * Math.sin(t * 1.6 + i * 1.7);
          c.fillRect(x + 2, sea + 2, 4, 12 + tall * 1.4);
          c.globalAlpha = 1;
        }
        // 水面：横横的波光，正下方最亮
        for (let i = 0; i < 17; i++) {
          const y = sea + 3 + i * 4.6;
          const wide = (16 + i * 3.4) * (0.72 + 0.28 * Math.sin(t * 1.7 + i * 2.1));
          c.fillStyle = o.shine;
          c.globalAlpha = (night ? 0.72 : 0.9) * (1 - i / 21);
          c.fillRect(ox - wide / 2 + Math.sin(t * 1.1 + i * 1.3) * 5, y, wide, 2.2);
          c.globalAlpha = 0.16;
          c.fillRect(((i * 83 + t * 3) % (w + 60)) - 60, y + 1, 46, 1.6);
        }
        c.globalAlpha = 1;
        // 小帆船
        const boat = 205 + Math.sin(t * 0.05) * 34;
        const bob = 240 + Math.sin(t * 1.2) * 0.8;
        c.fillStyle = night ? '#c9cbe6' : '#fff1dc';
        c.beginPath(); c.moveTo(boat, bob - 24); c.lineTo(boat + 13, bob - 3); c.lineTo(boat, bob - 3); c.fill();
        c.beginPath(); c.moveTo(boat - 2, bob - 19); c.lineTo(boat - 10, bob - 3); c.lineTo(boat - 2, bob - 3); c.fill();
        c.fillStyle = o.shore;
        c.beginPath(); c.moveTo(boat - 13, bob - 1); c.lineTo(boat + 15, bob - 1); c.lineTo(boat + 9, bob + 5); c.lineTo(boat - 8, bob + 5); c.fill();
        if (!night) {
          c.strokeStyle = '#4b4260';
          c.lineWidth = 1.8;
          for (let i = 0; i < 4; i++) {
            const [x, y, f] = [((i * 19 + t * 7) % (w + 80)) - 40, 128 + ((i * 11) % 23), 3 + Math.sin(t * 5 + i) * 2];
            c.beginPath(); c.moveTo(x - 6, y - f); c.quadraticCurveTo(x - 2, y - f, x, y); c.quadraticCurveTo(x + 2, y - f, x + 6, y - f); c.stroke();
          }
        }
        // 近处的树影
        c.fillStyle = o.shore;
        for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(i * 18, h - 8 - Math.abs(Math.sin(i * 0.33 + 0.6)) * 22, 16 + (i % 3) * 3, 0, 7); c.fill(); }
        c.fillRect(0, h - 16, w, 16);
      },
    });
    // 外面在下雪：飘在风景前面，窗台上也积了一点
    k.picture({
      size: [5.1, 3.5],
      at: [0, 0.12, 0.03],
      glow: true,
      every: 0.1,
      draw(c, w, h, t, night) {
        c.clearRect(0, 0, w, h);
        c.fillStyle = night ? '#e6ecff' : '#ffffff';
        for (let i = 0; i < 110; i++) {
          const near = (i % 10) / 9;
          const x = (i * 97.3 + t * (3 + near * 6) + Math.sin(t * 0.9 + i) * 7) % (w + 10) - 5;
          const y = (i * 61.7 + t * (16 + near * 30)) % (h + 10) - 5;
          c.globalAlpha = 0.55 + near * 0.4;
          c.beginPath(); c.arc(x, y, 1.3 + near * 2.1, 0, 7); c.fill();
        }
        c.globalAlpha = 1;
        c.beginPath(); c.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) c.lineTo(x, h - 13 - Math.sin(x * 0.021) * 4 - Math.sin(x * 0.057) * 2);
        c.lineTo(w, h); c.fill();
      },
    });
    const frame = '#6d4a35';
    for (const y of [0, 3.6]) k.box(frame, [5.3, 0.13, 0.14], [0, y, 0.07]);
    for (const x of [-2.6, 0, 2.6]) k.box(frame, [0.13, 3.66, 0.14], [x, 0.03, 0.07]);
    k.box(frame, [5.2, 0.09, 0.1], [0, 2.86, 0.06]);
    // 窗帘：一褶一褶的亚麻布，顶上藏一条灯
    for (const [from, to] of [[-2.56, -1.55], [1.75, 2.56]]) {
      let i = 0;
      for (let x = from; x <= to; x += 0.135) k.tube(i++ % 2 ? 'linen' : '#c2a682', [0.085, 0.075, 3.56], [x, 0.04, i % 2 ? 0.24 : 0.2], { sides: 10, line: false, shade: 0.3 });
    }
    k.box('warm', [5.2, 0.05, 0.08], [0, 3.68, 0.2], { lamp: true, line: false });
  },
};
