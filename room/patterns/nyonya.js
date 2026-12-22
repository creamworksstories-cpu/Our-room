export default {
  name: '娘惹花砖',
  for: 'floor',
  draw(c, s) {
    c.fillStyle = '#f7ecd2';
    c.fillRect(0, 0, s, s);
    const petal = (x, y, a, len, wide, color) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(wide, -len * 0.5, 0, -len);
      c.quadraticCurveTo(-wide, -len * 0.5, 0, 0);
      c.fill();
      c.restore();
    };
    // 四角的扇形，拼起来会变成一个圆
    for (const [x, y] of [[0, 0], [s, 0], [s, s], [0, s]]) {
      for (const [r, color] of [[0.36, '#2f9c90'], [0.28, '#f7ecd2'], [0.22, '#f8c544'], [0.12, '#e2506a']]) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, s * r, 0, Math.PI * 2);
        c.fill();
      }
    }
    for (let i = 0; i < 4; i++) petal(s / 2, s / 2, (i * Math.PI) / 2, s * 0.36, s * 0.15, '#e2506a');
    for (let i = 0; i < 4; i++) petal(s / 2, s / 2, Math.PI / 4 + (i * Math.PI) / 2, s * 0.26, s * 0.1, '#2f9c90');
    c.fillStyle = '#f8c544';
    c.beginPath();
    c.arc(s / 2, s / 2, s * 0.07, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(120,90,60,.35)';
    c.lineWidth = 1.5;
    c.strokeRect(0, 0, s, s);
  },
};
