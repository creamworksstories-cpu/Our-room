const STONES = ['#a3a894', '#979f8e', '#b0b19b', '#8f9b8c', '#a8a48f'];

export default {
  name: '长青苔的石板',
  for: 'floor',
  // 大小不一的圆角石板，缝里长青苔，偶尔冒一朵小花
  draw(c, s, x, y) {
    const n = x * 7 + y * 13;
    c.fillStyle = '#5b8650';
    c.fillRect(0, 0, s, s);
    const cut = [[[0, 0, 1, 0.52], [0, 0.52, 0.55, 0.48], [0.55, 0.52, 0.45, 0.48]], [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.46], [0.5, 0.46, 0.5, 0.54]], [[0, 0, 0.58, 0.5], [0.58, 0, 0.42, 0.5], [0, 0.5, 1, 0.5]]][n % 3];
    cut.forEach(([a, b, w, h], i) => {
      c.fillStyle = STONES[(n + i * 2) % STONES.length];
      c.beginPath();
      c.roundRect(a * s + 3.5, b * s + 3.5, w * s - 7, h * s - 7, 12);
      c.fill();
      c.fillStyle = 'rgba(255,255,240,.13)';
      c.beginPath();
      c.roundRect(a * s + 9, b * s + 7, w * s - 18, 5, 3);
      c.fill();
    });
    // 爬上石板的青苔
    c.fillStyle = 'rgba(98,150,78,.75)';
    for (let i = 0; i < 1 + (n % 3); i++) { const [a, b, r] = [((n * 37 + i * 61) % 90) + 5, ((n * 53 + i * 29) % 90) + 5, 6 + ((n + i * 5) % 7)]; for (const [u, v, k] of [[0, 0, 1], [0.9, 0.3, 0.7], [-0.7, 0.6, 0.6]]) { c.beginPath(); c.arc(a + u * r, b + v * r, r * k, 0, 7); c.fill(); } }
    if (n % 9 !== 4) return;
    const [a, b] = [26 + (n % 5) * 10, 30 + (n % 4) * 12];
    c.fillStyle = '#fff3f8';
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(a + Math.sin(i * 1.257) * 5, b + Math.cos(i * 1.257) * 5, 4, 0, 7); c.fill(); }
    c.fillStyle = '#f8c544';
    c.beginPath(); c.arc(a, b, 3, 0, 7); c.fill();
  },
};
