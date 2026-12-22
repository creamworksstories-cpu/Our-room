export default {
  name: '奶油色碎花墙',
  for: 'wall',
  // 画一列墙纸：宽 w（一格）、高 h（整面墙），x 是第几列
  draw(c, w, h, x) {
    c.fillStyle = '#fbe9c6';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const [px, py] = [(i + x) % 2 ? w * 0.75 : w * 0.25, (i + 0.5) * (h / 8)];
      c.fillStyle = '#f6bfa0';
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        c.beginPath();
        c.arc(px + Math.cos(a) * 4.5, py + Math.sin(a) * 4.5, 3.2, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#fff6df';
      c.beginPath();
      c.arc(px, py, 2.6, 0, Math.PI * 2);
      c.fill();
    }
  },
};
