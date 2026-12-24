export default {
  name: '危险！别踩黄线',
  rug: true,
  at: [2.35, 2.95],
  size: [5.3, 2.4, 0.05],
  build(k) {
    const [X, Z] = [5.24, 2.34];
    k.picture({
      size: [X, Z], at: [0, 0.03 - Z / 2, 0], tilt: [-90, 0, 0],
      draw(c, w, h) {
        c.beginPath(); c.roundRect(0, 0, w, h, 26); c.clip();
        c.fillStyle = '#2a2438';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f8c544';
        for (let x = -h; x < w + h; x += 46) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 23, 0); c.lineTo(x + 23 - h, h); c.lineTo(x - h, h); c.fill(); }
        c.fillStyle = '#44435a';
        c.beginPath(); c.roundRect(20, 20, w - 40, h - 40, 14); c.fill();
      },
    });
  },
};
