export default {
  name: '大窗户',
  wall: 'right',           // 挂在右墙
  at: [3, 1.4],            // 离墙角几格、离地多高
  size: [2, 2, 0.3],       // 宽、高、突出墙面多少
  build(k) {
    // 窗外：白天有云，晚上有星星
    k.picture({
      size: [1.76, 1.7],
      at: [0, 0.16, 0.02],
      glow: true,
      every: 0.5,
      draw(c, w, h, t, night) {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, night ? '#1d2150' : '#6cc3ee');
        g.addColorStop(1, night ? '#5a4a92' : '#d9f3f7');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        if (night) {
          c.fillStyle = '#fff3c4';
          for (let i = 0; i < 26; i++) {
            const r = Math.sin(t * 1.5 + i) > 0.6 ? 1.6 : 1;
            c.fillRect((i * 67) % w, (i * 41) % (h * 0.7), r, r);
          }
          c.beginPath();
          c.arc(w * 0.72, h * 0.26, 15, 0, 7);
          c.fill();
        } else {
          c.fillStyle = 'rgba(255,255,255,.92)';
          for (const [x, y, s] of [[0, 34, 1], [110, 66, 0.8]]) {
            const px = ((x + t * 2) % (w + 80)) - 40;
            for (const [dx, dy, r] of [[-16, 4, 10], [0, -3, 15], [17, 3, 11]]) { c.beginPath(); c.arc(px + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }
          }
        }
        c.fillStyle = night ? '#2c2a5e' : '#7fc07a';
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) c.lineTo(x, h - 26 - Math.sin(x / 26) * 9);
        c.lineTo(w, h);
        c.fill();
      },
    });
    for (const y of [0.06, 1.84]) k.box('white', [1.96, 0.12, 0.12], [0, y, 0.06]);
    for (const x of [-0.92, 0.92]) k.box('white', [0.12, 1.86, 0.12], [x, 0.08, 0.06]);
    k.box('white', [0.07, 1.74, 0.08], [0, 0.14, 0.05]);
    k.box('white', [1.76, 0.07, 0.08], [0, 1.1, 0.05]);
    k.box('white', [2, 0.07, 0.24], [0, 0, 0.12]);
  },
};
