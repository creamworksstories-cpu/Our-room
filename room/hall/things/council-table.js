// 魔王圆桌：一整块大树桩，桌面是森林地图。坐满了就上菜
export default {
  name: '魔王圆桌',
  council: true,
  at: [6.95, 6.95],
  size: [2.75, 2.75, 2],
  top: 0.74,
  build(k) {
    k.lathe('darkwood', [[0, 0], [1.24, 0], [1.02, 0.2], [0.98, 0.42], [1.18, 0.62], [1.3, 0.68], [1.3, 0.74], [0, 0.74]], [0, 0, 0], { sides: 30 });
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4; k.bar('darkwood', [Math.sin(a) * 0.98, 0.3, Math.cos(a) * 0.98], [Math.sin(a) * 1.26, 0.06, Math.cos(a) * 1.26], 0.1, { end: 0.05 }); }
    k.picture({
      size: [2.5, 2.5], at: [0, 0.748 - 1.25, 0], tilt: [-90, 0, 0],
      draw(c, w) {
        c.clearRect(0, 0, w, w);
        const m = w / 2;
        c.fillStyle = '#e8bd86';
        c.beginPath(); c.arc(m, m, m - 1, 0, 7); c.fill();
        c.strokeStyle = 'rgba(150,95,50,.45)';
        c.lineWidth = 2;
        for (const r of [118, 106, 97]) { c.beginPath(); c.ellipse(m, m, r, r * 0.985, 0.4, 0, 7); c.stroke(); }
        // 地图
        c.fillStyle = '#f6e6bb';
        c.beginPath(); c.arc(m, m, 88, 0, 7); c.fill();
        c.fillStyle = '#7fb56b';
        for (const [x, y, r] of [[-30, -22, 34], [8, -36, 28], [30, -8, 30], [-8, 10, 34], [-42, 14, 22]]) { c.beginPath(); c.arc(m + x, m + y, r, 0, 7); c.fill(); }
        c.strokeStyle = '#5fb4e6';
        c.lineWidth = 6;
        c.beginPath(); c.moveTo(m - 78, m - 30); c.bezierCurveTo(m - 20, m - 40, m + 10, m + 30, m + 70, m + 44); c.stroke();
        c.fillStyle = '#2f7550';
        for (let i = 0; i < 16; i++) { const [x, y] = [m - 52 + ((i * 37) % 100), m - 48 + ((i * 53) % 74)]; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 6, y + 4); c.lineTo(x - 6, y + 4); c.fill(); }
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#8a3a2c';
        c.font = '900 17px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText('朱拉大森林', m, m + 60);
        c.fillStyle = '#d5304c';
        c.font = '900 13px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText('× 本盟主在这', m + 16, m - 62);
      },
    });
    // 平时放蜡烛和蜂蜜罐
    const calm = k.part('calm', [0, 0.75, 0]);
    for (const [x, z, s] of [[-0.62, 0.62, 1], [-0.48, 0.74, 0.7], [0.74, -0.5, 0.9]]) { calm.tube('cream', [0.055, 0.05, 0.2 * s], [x, 0, z]); calm.ball('mango', [0.06, 0.12, 0.06], [x, 0.2 * s, z], { glow: true, line: false }); }
    calm.lathe('clay', [[0, 0], [0.11, 0], [0.17, 0.1], [0.13, 0.23], [0.16, 0.28], [0, 0.28]], [0.6, 0, 0.6]);
    calm.ball('mango', [0.24, 0.12, 0.24], [0.6, 0.23, 0.6]);
    // 盛宴：蜂蜜塔、蛋糕和饮料
    const feast = k.part('feast', [0, 0.75, 0]);
    for (const [r, y, c] of [[0.42, 0.04, 'cream'], [0.32, 0.26, 'pink'], [0.22, 0.48, 'cream']]) { feast.tube(c, [r, r, 0.22], [0, y, 0], { round: 0.05 }); feast.ring('mango', [r - 0.01, 0.035], [0, y + 0.18, 0]); }
    feast.ball('mango', [0.36, 0.14, 0.36], [0, 0.68, 0]);
    feast.tube('berry', [0.05, 0.005, 0.26], [0, 0.78, 0], { round: 0.005 });
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; const [x, z] = [Math.sin(a) * 0.86, Math.cos(a) * 0.86]; feast.tube('white', [0.16, 0.17, 0.03], [x, 0, z]); feast.ball(['orange', 'berry', 'lime'][i % 3], [0.17, 0.13, 0.17], [x, 0.03, z]); }
    for (let i = 0; i < 8; i++) k.part(`star${i}`, [0, 1, 0]).flat(['mango', 'pink', 'screen'][i % 3], [[0, 0.1], [0.03, 0.03], [0.1, 0], [0.03, -0.03], [0, -0.1], [-0.03, -0.03], [-0.1, 0], [-0.03, 0.03]], 0.03, [0, 0, 0], { glow: true, line: false });
    k.light({ at: [0, 1.1, 0.2], color: '#ffcf7a', reach: 3 });
  },
  live(parts, t, night, since, info) {
    const f = info?.feast ?? Infinity;
    const on = f < 13 ? Math.min(1, Math.max(0, (f - 0.4) * 3), Math.max(0, (13 - f) * 2)) : 0;
    parts.feast.visible = on > 0;
    parts.feast.scale.setScalar(Math.max(0.001, on * (1 + Math.sin(Math.min(1, f) * Math.PI) * 0.15)));
    parts.calm.visible = on < 0.5;
    for (let i = 0; i < 8; i++) {
      const s = parts[`star${i}`];
      const k = (f * 0.42 + i / 8) % 1;
      s.visible = f < 10;
      s.position.set(Math.sin(i * 2.4) * (0.3 + k * 1.0), 1.1 + k * 0.85, Math.cos(i * 2.4) * (0.3 + k * 1.0));
      s.rotation.set(0, Math.PI / 4, t * 3 + i);
      s.scale.setScalar(f < 10 ? Math.sin(k * Math.PI) * 1.4 + 0.001 : 0.001);
    }
  },
};
