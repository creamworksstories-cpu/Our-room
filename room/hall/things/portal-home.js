// 回客厅的传送门：两条树根绕成的圈，里面看得到客厅的灯光
export default {
  name: '回客厅的传送门',
  stairs: 'room',
  at: [0.15, 6.95],
  turn: 1,
  size: [2.1, 0.9, 2.75],
  build(k) {
    k.box('stone', [1.9, 0.14, 0.86], [0, 0, 0], { round: 0.05 });
    const [R, Y] = [0.94, 1.32];
    for (const [w, color, r, off] of [[0.13, 'darkwood', 0, 0], [0.08, 'walnut', 0.12, 1.4]]) {
      const at = (i) => { const a = (i / 22) * Math.PI * 2; return [Math.sin(a) * (R + Math.sin(a * 5 + off) * r * 0.5), Y + Math.cos(a) * (R + 0.18 + Math.sin(a * 5 + off) * r * 0.5), Math.cos(a * 5 + off) * r]; };
      for (let i = 0; i < 22; i++) k.bar(color, at(i), at(i + 1), w, { sides: 8 });
    }
    k.part('swirl', [0, Y, 0]).picture({
      size: [1.86, 2.2], at: [0, -1.1, 0], glow: true, every: 0.08,
      draw(c, w, h, t) {
        c.clearRect(0, 0, w, h);
        c.save();
        c.beginPath(); c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); c.clip();
        const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, h * 0.56);
        g.addColorStop(0, '#fff6cf'); g.addColorStop(0.4, '#ffc75a'); g.addColorStop(1, '#e2468c');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.translate(w / 2, h / 2);
        c.scale(1, h / w);
        c.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          c.strokeStyle = i % 2 ? 'rgba(255,250,225,.75)' : 'rgba(255,170,90,.7)';
          c.lineWidth = 7 - i * 0.8;
          c.beginPath();
          for (let k = 0; k <= 26; k++) { const a = -t * 0.9 + i * 1.257 + k * 0.13; const r = 14 + k * 3.1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.stroke();
        }
        c.restore();
      },
    });
    // 门上挂的牌子
    for (const s of [-1, 1]) k.bar('ink', [s * 0.24, 2.36, 0.12], [s * 0.24, 2.12, 0.2], 0.014, { line: false });
    k.box('wood', [0.74, 0.32, 0.06], [0, 1.86, 0.2], { round: 0.03 });
    k.picture({ size: [0.68, 0.28], at: [0, 1.88, 0.235], draw(c, w, h) { c.fillStyle = '#fff3cf'; c.font = '900 23px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('客厅', w / 2, h / 2 + 1); } });
    for (const [x, z, s] of [[-0.86, 0.3, 1], [-0.68, 0.36, 0.65], [0.86, 0.3, 0.9]]) { k.tube('cream', [0.04 * s, 0.035 * s, 0.16 * s], [x, 0.13, z]); k.ball('pink', [0.22 * s, 0.15 * s, 0.2 * s], [x, 0.13 + 0.12 * s, z], { glow: true }); }
    k.light({ at: [0, 1.3, 0.6], color: '#ffc46a', reach: 3 });
  },
  live({ swirl }, t) { swirl.scale.setScalar(1 + Math.sin(t * 1.7) * 0.012); },
};
