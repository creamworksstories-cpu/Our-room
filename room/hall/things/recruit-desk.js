// 招募处：面试结果会显示在牌子上，盖章也在这里
let state = { hired: 0, last: null, since: Infinity };

export default {
  name: '招募处',
  stamps: true,
  at: [0.2, 2.72],
  turn: 1,
  size: [1.95, 1.1, 2.3],
  work: [[1.5, 0]],
  cheer: ['盖章好好玩！', '全部录取！……不行吗？', '下一位！没有下一位？'],
  build(k) {
    k.box('walnut', [1.86, 0.1, 0.98], [0, 0.74, 0], { round: 0.03 });
    k.box('darkwood', [1.72, 0.74, 0.8], [0, 0, -0.04], { round: 0.04 });
    // 桌布和龙角徽章
    k.box('grape', [1.2, 0.56, 0.05], [0, 0.22, 0.4], { round: 0.02 });
    for (let i = 0; i < 6; i++) k.flat('gold', [[-0.1, 0], [0.1, 0], [0, -0.13]], 0.04, [-0.5 + i * 0.2, 0.25, 0.41], { line: false });
    k.tube('gold', [0.17, 0.17, 0.04], [0, 0.52, 0.43], { tilt: [90, 0, 0], round: 0.01 });
    for (const s of [-1, 1]) k.bar('berry', [s * 0.03, 0.43, 0.47], [s * 0.1, 0.62, 0.47], 0.035, { end: 0.01, line: false });
    // 申请表、印泥、收到的见面礼
    k.box('cream', [0.5, 0.02, 0.38], [-0.1, 0.84, 0.16], { round: 0.005, tilt: [0, 8, 0] });
    for (let i = 0; i < 3; i++) k.box('grey', [0.32, 0.008, 0.024], [-0.12, 0.862, 0.06 + i * 0.075], { line: false, tilt: [0, 8, 0], round: 0.003 });
    k.tube('ink', [0.13, 0.13, 0.05], [0.42, 0.84, 0.24]);
    k.tube('berry', [0.1, 0.1, 0.02], [0.42, 0.885, 0.24], { line: false });
    k.lathe('clay', [[0, 0], [0.09, 0], [0.13, 0.08], [0.1, 0.18], [0.12, 0.22], [0, 0.22]], [0.74, 0.84, 0.12]);
    k.ball('mango', [0.2, 0.09, 0.2], [0.74, 1.03, 0.12]);
    const stamp = k.part('stamp', [-0.1, 0.9, 0.16]);
    stamp.box('berry', [0.24, 0.08, 0.16], [0, 0, 0], { round: 0.02 });
    stamp.tube('lightwood', [0.05, 0.04, 0.16], [0, 0.08, 0]);
    stamp.ball('lightwood', [0.14, 0.14, 0.14], [0, 0.2, 0]);
    // 后面的牌子
    for (const x of [-0.78, 0.78]) k.bar('darkwood', [x, 0.7, -0.4], [x, 2.2, -0.4], 0.055);
    k.box('darkwood', [1.8, 0.98, 0.09], [0, 1.24, -0.4], { round: 0.05 });
    k.picture({
      size: [1.66, 0.86], at: [0, 1.3, -0.345], every: 0.1,
      draw(c, w, h) {
        const { hired, last, since } = state;
        c.fillStyle = '#fbf0d2';
        c.fillRect(0, 0, w, h);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const show = last && since < 7;
        c.fillStyle = '#4a2f5e';
        c.font = `900 ${show ? 20 : 34}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        c.fillText(show ? last.name : '招 募 处', w / 2, show ? 20 : 31);
        if (!show) {
          c.fillStyle = '#b5486a';
          c.font = '700 16px "PingFang SC", "Microsoft YaHei", sans-serif';
          c.fillText(`已录取 ${hired} 位`, w / 2, 66);
          return;
        }
        // 章从大到小盖下去
        const k = Math.min(1, Math.max(0, (since - 0.35) / 0.2));
        if (!k) return;
        const color = last.hired ? '#d5304c' : '#5c6b8a';
        c.save();
        c.translate(w / 2, 55);
        c.rotate(-0.1);
        c.scale(2.2 - k * 1.2, 2.2 - k * 1.2);
        c.globalAlpha = k;
        c.strokeStyle = c.fillStyle = color;
        c.lineWidth = 4;
        c.strokeRect(-46, -20, 92, 40);
        c.font = '900 31px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText(last.hired ? '录取' : '退件', 0, 1);
        c.restore();
      },
    });
  },
  live({ stamp }, t, night, since, info) {
    state = { hired: info?.hired ?? 0, last: info?.last ?? null, since };
    const up = since < 0.35 ? since / 0.35 : since < 0.5 ? 1 - (since - 0.35) / 0.15 : since < 0.7 ? Math.sin(((since - 0.5) / 0.2) * Math.PI) * 0.1 : 0;
    stamp.position.y = 0.9 + up * 0.45;
    stamp.rotation.z = up * 0.25;
  },
};
