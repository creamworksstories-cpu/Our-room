export default {
  name: '海边日落画',
  wall: 'left',
  at: [2.2, 2.1],
  size: [1.8, 1.4, 0.12],
  build(k) {
    k.box('gold', [1.76, 1.36, 0.08], [0, 0.02, 0.04], { round: 0.03 });
    k.picture({
      size: [1.54, 1.14],
      at: [0, 0.13, 0.085],
      draw(c, w, h) {
        ['#7a5bb0', '#e2468c', '#f4893b', '#f8c544', '#fff0a8'].forEach((color, i) => { c.fillStyle = color; c.fillRect(0, i * 15, w, 16); });
        c.fillStyle = '#d8394a';
        c.beginPath();
        c.arc(w * 0.6, 68, 22, Math.PI, 0);
        c.fill();
        c.fillStyle = '#2f7fb8';
        c.fillRect(0, 68, w, h);
        c.fillStyle = '#f8c544';
        for (let i = 0; i < 6; i++) c.fillRect(w * 0.6 - 18 + i * 2.6, 72 + i * 6, 36 - i * 5.2, 2.5);
        c.fillStyle = '#3d2a4e';
        c.fillRect(20, 40, 4, 66);
        for (const a of [-2.7, -2.1, -1.2, -0.5, 0.2]) { c.beginPath(); c.ellipse(22 + Math.cos(a) * 14, 40 + Math.sin(a) * 7, 15, 4, a, 0, 7); c.fill(); }
        c.beginPath();
        c.ellipse(26, h + 2, 50, 14, 0, 0, 7);
        c.fill();
      },
    });
  },
};
