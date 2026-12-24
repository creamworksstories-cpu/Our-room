// 客厅里的传送阵：点一下去朱拉大森林盟主厅
export default {
  name: '去盟主厅的传送阵',
  stairs: 'hall',
  rug: true,
  at: [8.15, 2.35],
  size: [1.6, 1.6, 1.1],
  build(k) {
    k.tube('#3f6b57', [0.78, 0.76, 0.04], [0, 0, 0], { round: 0.015, sides: 32 });
    k.part('ring', [0, 0.055, 0]).picture({
      size: [1.44, 1.44], at: [0, -0.72, 0], tilt: [-90, 0, 0], glow: true,
      draw(c, w) {
        const m = w / 2;
        c.clearRect(0, 0, w, w);
        const g = c.createRadialGradient(m, m, 4, m, m, m);
        g.addColorStop(0, '#e6ffd8'); g.addColorStop(0.45, '#7fd9a0'); g.addColorStop(1, 'rgba(60,140,110,.25)');
        c.fillStyle = g;
        c.beginPath(); c.arc(m, m, m - 3, 0, 7); c.fill();
        c.strokeStyle = '#f4ffe6';
        c.lineWidth = 4;
        c.beginPath(); c.arc(m, m, m - 7, 0, 7); c.stroke();
        c.lineCap = 'round';
        for (let i = 0; i < 4; i++) { c.lineWidth = 5; c.beginPath(); for (let k = 0; k <= 20; k++) { const a = i * 1.571 + k * 0.13; const r = 6 + k * 2.5; c.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); } c.stroke(); }
      },
    });
    // 小路牌
    k.bar('darkwood', [-0.56, 0.05, -0.56], [-0.56, 0.92, -0.56], 0.045);
    k.box('wood', [0.74, 0.3, 0.07], [-0.4, 0.62, -0.5], { round: 0.03, tilt: [0, 45, 0] });
    k.picture({ size: [0.68, 0.26], at: [-0.373, 0.64, -0.473], tilt: [0, 45, 0], draw(c, w, h) { c.fillStyle = '#fff3cf'; c.font = '900 19px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('盟主厅', w / 2, h / 2 + 1); } });
    for (const [x, z, s] of [[0.6, -0.5, 1], [0.48, -0.62, 0.7]]) { k.tube('cream', [0.03 * s, 0.026 * s, 0.13 * s], [x, 0, z]); k.ball('screen', [0.19 * s, 0.13 * s, 0.19 * s], [x, 0.1 * s, z], { glow: true }); }
    for (let i = 0; i < 6; i++) k.part(`leaf${i}`, [0, 0.3, 0]).flat(i % 2 ? 'lime' : 'warm', [[0, -0.06], [0.035, 0], [0, 0.07], [-0.035, 0]], 0.015, [0, 0, 0], { glow: true, line: false });
  },
  live(parts, t) {
    parts.ring.rotation.y = t * 0.5;
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.2 + i / 6) % 1;
      const a = i * 1.047 + t * 0.6;
      const p = parts[`leaf${i}`];
      p.position.set(Math.sin(a) * 0.5 * (1 - k * 0.6), 0.1 + k * 0.95, Math.cos(a) * 0.5 * (1 - k * 0.6));
      p.rotation.set(0, a, t + i);
      p.scale.setScalar(Math.sin(k * Math.PI) + 0.001);
    }
  },
};
