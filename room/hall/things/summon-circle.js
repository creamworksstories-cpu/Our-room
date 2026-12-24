// 召唤法阵：点一下，随机冒出一位来应征的人（room/hall/guests/ 里的）
const ring = (c, w, r, wide, color) => { c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); c.arc(w / 2, w / 2, r, 0, 7); c.stroke(); };
const paint = (draw) => (c, w) => { c.clearRect(0, 0, w, w); c.lineJoin = 'round'; c.shadowColor = '#b9a2ff'; c.shadowBlur = 16; draw(c, w); };

export default {
  name: '召唤法阵',
  summons: true,
  rug: true,
  at: [3.7, 2.3],
  size: [2.6, 2.6, 2.4],
  work: [[-1.75, 0]],
  cheer: ['出来吧！我的暗黑使者！', '盟主召唤，速速报到！', '哇哈哈哈！来者何人！'],
  build(k) {
    k.tube('#5a4b86', [1.29, 1.26, 0.05], [0, 0, 0], { round: 0.02, sides: 40 });
    k.tube('#3a2f63', [1.16, 1.16, 0.01], [0, 0.046, 0], { round: 0.003, sides: 40, line: false, shade: 0 });
    // 外圈的字和里面的星星各转各的
    k.part('outer', [0, 0.066, 0]).picture({ size: [2.3, 2.3], at: [0, -1.15, 0], tilt: [-90, 0, 0], glow: true, draw: paint((c, w) => {
      ring(c, w, 108, 4, '#d9ccff');
      ring(c, w, 80, 3, '#d9ccff');
      const text = [...'诚征暗黑使者・包吃蜂蜜・'].concat([...'诚征各种魔王・会飞优先・']);
      c.fillStyle = '#fff3b8';
      c.font = '900 17px "PingFang SC", "Microsoft YaHei", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      text.forEach((s, i) => { c.save(); c.translate(w / 2, w / 2); c.rotate((i / text.length) * Math.PI * 2); c.fillText(s, 0, -94); c.restore(); });
    }) });
    k.part('inner', [0, 0.074, 0]).picture({ size: [1.6, 1.6], at: [0, -0.8, 0], tilt: [-90, 0, 0], glow: true, draw: paint((c, w) => {
      c.strokeStyle = '#9ff3ff';
      c.lineWidth = 4;
      for (const off of [0, Math.PI / 7]) {
        c.beginPath();
        for (let i = 0; i <= 7; i++) { const a = off + (i * 3 * Math.PI * 2) / 7; c.lineTo(w / 2 + Math.sin(a) * 72, w / 2 - Math.cos(a) * 72); }
        c.globalAlpha = off ? 0.35 : 1;
        c.stroke();
      }
      c.globalAlpha = 1;
      ring(c, w, 32, 4, '#ffd6f2');
      c.fillStyle = '#ffd6f2'; // 正中间一对龙角
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 4, w / 2 + 14); c.quadraticCurveTo(w / 2 + s * 24, w / 2 + 6, w / 2 + s * 18, w / 2 - 19); c.quadraticCurveTo(w / 2 + s * 12, w / 2 - 2, w / 2 + s * 4, w / 2 + 14); c.fill(); }
    }) });
    for (let i = 0; i < 8; i++) k.part(`spark${i}`, [0, 0.2, 0]).ball(i % 2 ? 'screen' : 'pink', [0.08, 0.08, 0.08], [0, -0.04, 0], { glow: true, line: false });
    for (let i = 0; i < 9; i++) k.part(`smoke${i}`, [0, 0.3, 0]).ball(i % 3 ? 'white' : '#d9ccff', [0.62, 0.56, 0.62], [0, -0.28, 0], { line: false });
    k.light({ at: [0, 0.6, 0], color: '#a88bff', reach: 3.4 });
  },
  live(parts, t, night, since) {
    const hot = since < 2 ? 1 - since / 2 : 0;
    // 转得越来越快，点一下会冲一下
    parts.outer.rotation.y = t * 0.12 + (since < 2 ? (1 - hot * hot) * 3 : 3);
    parts.inner.rotation.y = -t * 0.2 - (since < 2 ? (1 - hot * hot) * 4 : 4);
    for (let i = 0; i < 8; i++) {
      const k = (t * (0.22 + (i % 3) * 0.05) + i / 8) % 1;
      const a = i * 2.4;
      parts[`spark${i}`].position.set(Math.sin(a) * 1.05, 0.1 + k * (0.9 + hot * 1.2), Math.cos(a) * 1.05);
      parts[`spark${i}`].scale.setScalar(Math.sin(k * Math.PI) * (0.8 + hot) + 0.001);
    }
    // 冒烟：0.3 秒开始变大，散开以后消失
    for (let i = 0; i < 9; i++) {
      const k = Math.min(1, Math.max(0, (since - 0.25 - (i % 3) * 0.08) / 1.3));
      const a = i * 2.4 + 0.5;
      const p = parts[`smoke${i}`];
      p.visible = k > 0 && k < 1;
      p.position.set(Math.sin(a) * (0.18 + k * 0.72), 0.35 + (i % 3) * 0.42 + k * 0.5, Math.cos(a) * (0.18 + k * 0.72));
      p.scale.setScalar(Math.max(0.001, Math.sin(Math.min(1, k * 1.15) * Math.PI) * 1.15));
    }
  },
};
