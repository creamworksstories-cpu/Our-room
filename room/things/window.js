// 边缘柔柔的一团，用来画云
const puff = (c, x, y, rx, ry, rgb, alpha) => {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.5, `rgba(${rgb},${alpha * 0.6})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(-rx, -rx, rx * 2, rx * 2);
  c.restore();
};

export default {
  name: '落地大窗',
  wall: 'right',           // 挂在右墙
  at: [0.25, 0.1],         // 离墙角几格、离地多高
  size: [5.35, 3.75, 0.36], // 宽、高、突出墙面多少
  build(k) {
    // 窗外：压得低低的云和远处的平原，晚上有城市灯火
    k.picture({
      size: [5.1, 3.5],
      at: [0, 0.12, 0.02],
      glow: true,
      every: 0.5,
      draw(c, w, h, t, night) {
        const g = c.createLinearGradient(0, 0, 0, h * 0.72);
        for (const [at, day, dark] of [[0, '#6d7385', '#20222f'], [0.55, '#a3a1a8', '#3d3b4a'], [1, '#e8c3a0', '#8a6250']]) g.addColorStop(at, night ? dark : day);
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 16; i++) {
          const wide = 60 + ((i * 37) % 70);
          const x = ((i * 97 + t * (1 + (i % 3) * 0.6)) % (w + wide * 2)) - wide;
          const y = 14 + ((i * 53) % (h * 0.56));
          const [rgb, alpha] = i % 2 ? (night ? ['22,22,34', 0.8] : ['84,88,108', 0.75]) : (night ? ['124,106,112', 0.4] : ['240,226,216', 0.7]);
          for (const [dx, dy, big] of [[0, 0, 1.2], [-wide * 0.6, 7, 0.8], [wide * 0.5, -5, 0.9]]) puff(c, x + dx, y + dy, wide * big, 26 * big, rgb, alpha);
        }
        const sky = h * 0.72;
        const land = c.createLinearGradient(0, sky, 0, h);
        land.addColorStop(0, night ? '#4a3d45' : '#9a8c86');
        land.addColorStop(1, night ? '#17151f' : '#5c5a55');
        c.fillStyle = land;
        c.fillRect(0, sky, w, h);
        for (let i = 0; i < 7; i++) puff(c, (i * 131) % w, sky + 16 + ((i * 29) % 70), 110, 9, night ? '20,18,28' : '70,68,70', 0.7);
        if (!night) return;
        for (let i = 0; i < 46; i++) {
          c.fillStyle = i % 4 ? '#ffcf87' : '#fff1cf';
          c.globalAlpha = Math.sin(t * 1.2 + i * 2) > 0.8 ? 0.4 : 0.95;
          c.fillRect((i * 83) % w, sky + 6 + ((i * 47) % 62), 2.4, 2.4);
        }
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
