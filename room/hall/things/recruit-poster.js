export default {
  name: '招募海报',
  wall: 'right',
  at: [2.05, 1.55],
  size: [1.55, 2.05, 0.1],
  build(k) {
    k.box('wood', [1.55, 0.11, 0.1], [0, 1.94, 0.05], { round: 0.04 });
    k.box('wood', [1.55, 0.11, 0.1], [0, 0, 0.05], { round: 0.04 });
    k.picture({
      size: [1.42, 1.9], at: [0, 0.08, 0.05],
      draw(c, w, h) {
        c.fillStyle = '#f7e6bb';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#a4632f';
        c.lineWidth = 3;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const text = (s, y, size, color) => { c.font = `900 ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`; c.fillStyle = color; c.fillText(s, w / 2, y); };
        text('盟主亲自', 23, 15, '#7a4a22');
        text('诚征', 47, 27, '#c22f4b');
        // 自画像：粉色双马尾，红角，笑得很得意
        const [x, y] = [w / 2, 92];
        c.fillStyle = '#f7a3c6';
        for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 33, y + 10, 9, 27, s * -0.25, 0, 7); c.fill(); }
        c.beginPath(); c.arc(x, y - 1, 27, 0, 7); c.fill();
        c.fillStyle = '#ffe3d0';
        c.beginPath(); c.ellipse(x, y + 6, 21, 18, 0, 0, 7); c.fill();
        c.fillStyle = '#f7a3c6';
        c.beginPath(); c.ellipse(x, y - 13, 22, 10, 0, 0, 7); c.fill();
        c.fillStyle = '#d5304c';
        c.beginPath(); c.moveTo(x - 6, y - 24); c.lineTo(x, y - 42); c.lineTo(x + 6, y - 24); c.fill();
        c.fillStyle = '#3f6fd0';
        for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 9, y + 4, 3.6, 5, 0, 0, 7); c.fill(); }
        c.fillStyle = '#b5323f';
        c.beginPath(); c.arc(x, y + 12, 6.5, 0, Math.PI); c.fill();
        text('暗黑使者', 139, 26, '#3a2352');
        text('魔王也可以！', 160, 14, '#3a2352');
        text('包吃蜂蜜・会飞优先', 177, 11.5, '#a4632f');
      },
    });
  },
};
