export default {
  name: '挂钟',
  wall: 'left',
  at: [5.2, 2.5],
  size: [0.9, 0.9, 0.15],
  build(k) {
    k.tube('orange', [0.42, 0.42, 0.08], [0, 0.41, 0.04], { tilt: [90, 0, 0], sides: 32 });
    // 走的是看的人自己的时间
    k.picture({
      size: [0.72, 0.72],
      at: [0, 0.09, 0.086],
      every: 1,
      draw(c, w, h) {
        const now = new Date();
        c.clearRect(0, 0, w, h);
        c.translate(w / 2, h / 2);
        c.fillStyle = '#fffdf7';
        c.beginPath();
        c.arc(0, 0, 35, 0, 7);
        c.fill();
        const hand = (turn, len, wide, color) => {
          c.save();
          c.rotate(turn * Math.PI * 2);
          c.strokeStyle = color;
          c.lineWidth = wide;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(0, 3);
          c.lineTo(0, -len);
          c.stroke();
          c.restore();
        };
        c.fillStyle = '#3d3147';
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillRect(Math.sin(a) * 29 - 1.2, -Math.cos(a) * 29 - 1.2, 2.4, 2.4); }
        const m = now.getMinutes() / 60;
        hand((now.getHours() % 12 + m) / 12, 15, 4, '#3d3147');
        hand(m, 24, 2.8, '#3d3147');
        hand(now.getSeconds() / 60, 25, 1.2, '#e2506a');
      },
    });
  },
};
