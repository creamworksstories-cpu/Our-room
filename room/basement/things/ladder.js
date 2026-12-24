export default {
  name: '上楼的梯子',
  stairs: true,
  wall: 'left',
  at: [6.6, 0],
  size: [0.95, 4, 0.4],
  build(k) {
    // 上面的地窖口，漏下来楼上的光
    k.box('darkwood', [0.94, 0.12, 0.36], [0, 3.86, 0.18], { round: 0.03 });
    k.picture({
      size: [0.8, 3.7], at: [0, 0.14, 0.02], glow: true,
      draw(c, w, h) {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, 'rgba(255,214,130,.85)');
        g.addColorStop(0.35, 'rgba(255,190,100,.3)');
        g.addColorStop(1, 'rgba(255,180,90,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      },
    });
    for (const x of [-0.3, 0.3]) k.bar('lightwood', [x, 0.05, 0.3], [x, 3.88, 0.16], 0.05);
    for (let i = 0; i < 9; i++) { const y = 0.36 + i * 0.4; k.bar('wood', [-0.3, y, 0.3 - y * 0.036], [0.3, y, 0.3 - y * 0.036], 0.04); }
  },
};
