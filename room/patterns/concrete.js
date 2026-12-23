export default {
  name: '微水泥地',
  for: 'floor',
  // 整片连着的淡淡云纹，没有接缝
  draw(c, s, x, y) {
    c.fillStyle = '#8b7d72';
    c.fillRect(0, 0, s, s);
    const n = 10;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const [u, v] = [x + i / n, y + j / n];
        const k = Math.sin(u * 1.3 + Math.sin(v * 1.1) * 1.6) + Math.sin(v * 1.9 - u * 0.7);
        c.fillStyle = k > 0 ? `rgba(255,232,208,${k * 0.045})` : `rgba(40,26,20,${-k * 0.06})`;
        c.fillRect((i * s) / n, (j * s) / n, s / n, s / n);
      }
    }
  },
};
