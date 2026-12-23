export default {
  name: '暖灰灰泥墙',
  for: 'wall',
  // 手抹灰泥：上面暗一点，几道大板缝
  draw(c, w, h, x) {
    c.fillStyle = '#a18b79';
    c.fillRect(0, 0, w, h);
    const n = 10;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n * 4; j++) {
        const [u, v] = [x + i / n, j / n];
        const k = Math.sin(u * 1.7 + Math.sin(v * 1.4) * 1.3) + Math.sin(v * 2.1 + u * 0.9);
        c.fillStyle = k > 0 ? `rgba(255,228,200,${k * 0.045})` : `rgba(50,32,24,${-k * 0.05})`;
        c.fillRect((i * w) / n, (j * h) / (n * 4), w / n, h / (n * 4));
      }
    }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(50,32,24,.22)');
    g.addColorStop(0.5, 'rgba(50,32,24,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  },
};
