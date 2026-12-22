export default {
  name: '霓虹灯牌',
  wall: 'right',
  at: [5.7, 2.5],
  size: [2.6, 0.9, 0.15],
  build(k) {
    k.picture({
      size: [2.6, 0.9],
      at: [0, 0, 0.09],
      glow: true,
      every: 0.12,
      draw(c, w, h, t, night) {
        c.clearRect(0, 0, w, h);
        c.font = '58px "ZCOOL KuaiLe", "PingFang SC", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const flicker = Math.sin(t * 13) + Math.sin(t * 5.3) > 1.86 ? 0.45 : 1;
        c.globalAlpha = flicker;
        c.shadowColor = '#ff3d8b';
        c.shadowBlur = night ? 44 : 16;
        c.lineWidth = 7;
        c.lineJoin = 'round';
        c.strokeStyle = '#ff4f97';
        c.strokeText('一起住', w / 2, h / 2 + 3);
        c.shadowBlur = 0;
        c.fillStyle = '#fff1f6';
        c.fillText('一起住', w / 2, h / 2 + 3);
      },
    });
    k.light({ at: [0, 0.4, 0.5], color: '#ff5fa2', reach: 3 });
  },
};
