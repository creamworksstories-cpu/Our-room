const LIREN = '#ffab3d'; // Liren 的粉笔颜色

export default {
  name: '统治世界计划',
  wall: 'left',
  at: [4.25, 1.75],
  size: [2.2, 1.7, 0.12],
  build(k) {
    k.box('darkwood', [2.18, 1.66, 0.08], [0, 0.02, 0.04], { round: 0.03 });
    k.picture({
      size: [2.02, 1.5], at: [0, 0.1, 0.09],
      // real：真相。Liren 涂改的那些只在他的幻觉里
      draw(c, w, h, t, night, real) {
        c.fillStyle = '#274a41';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,.05)';
        for (const [x, y, r] of [[40, 110, 46], [150, 50, 40], [110, 130, 30]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.5, 0.3, 0, 7); c.fill(); }
        const font = (n) => { c.font = `700 ${n}px "Hannotate SC", "HanziPen SC", "Kaiti SC", KaiTi, "Microsoft YaHei", sans-serif`; };
        font(21);
        c.fillStyle = '#ffd95c';
        c.textAlign = 'center';
        c.fillText('统治世界计划', w / 2, 25);
        c.fillRect(34, 31, w - 68, 2);
        c.textAlign = 'left';
        font(real ? 13 : 14.5);
        // 0 还没做，1 阿桄打的勾，2 Liren 偷偷用橘色粉笔打的勾
        const plans = real
          ? [['养章鱼宝宝', 1], ['唤醒缝合熊', 1], ['控制 Liren 的脑', 1], ['抓回三号', 0], ['霸占沙发', 0], ['统治世界', 0]]
          : [['养章鱼宝宝', 1], ['唤醒缝合熊', 1], ['抓回三号', 2], ['霸占沙发', 2], ['统治世界', 0]];
        plans.forEach(([text, done], i) => {
          const y = real ? 50 + i * 18 : 53 + i * 21;
          c.strokeStyle = '#f4f1e4';
          c.lineWidth = 1.8;
          c.strokeRect(13, y - 11, 11, 11);
          c.fillStyle = '#f4f1e4';
          c.fillText(text, 31, y);
          if (!done) return;
          c.strokeStyle = done === 2 ? LIREN : '#9dff57';
          c.lineWidth = 3;
          c.beginPath(); c.moveTo(14, y - 7); c.lineTo(18, y - 1); c.lineTo(27, y - 14); c.stroke();
        });
        // 戴皇冠的地球
        c.strokeStyle = '#8fd8ff';
        c.lineWidth = 2.4;
        c.beginPath(); c.arc(158, 96, 25, 0, 7); c.moveTo(133, 96); c.lineTo(183, 96); c.moveTo(158, 71); c.ellipse(158, 96, 11, 25, 0, -1.57, 4.71); c.stroke();
        c.fillStyle = '#ffd95c';
        c.beginPath();
        for (const [x, y] of [[141, 72], [138, 53], [149, 62], [158, 48], [167, 62], [178, 53], [175, 72]]) c.lineTo(x, y);
        c.fill();
        c.fillStyle = '#ff8a9a';
        font(13);
        c.fillText('← 我的', 106, 141);
        if (real) return;
        // 「我的」被划掉，旁边改成 Liren 的
        c.strokeStyle = LIREN;
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(119, 139); c.lineTo(149, 133); c.moveTo(120, 133); c.lineTo(148, 140); c.stroke();
        c.fillStyle = LIREN;
        c.fillText('Liren 的', 153, 141);
      },
    });
    for (const [x, c] of [[-0.5, 'white'], [-0.36, 'mango']]) k.box(c, [0.12, 0.035, 0.035], [x, 0.06, 0.1], { round: 0.012 });
  },
};
