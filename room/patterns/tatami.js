export default {
  name: '榻榻米',
  for: 'floor',
  draw(c, s, x, y) {
    c.fillStyle = '#c9cf8f';
    c.fillRect(0, 0, s, s);
    c.strokeStyle = 'rgba(120,130,60,.28)';
    c.lineWidth = 1;
    for (let i = 4; i < s; i += 5) { c.beginPath(); c.moveTo(0, i); c.lineTo(s, i); c.stroke(); }
    c.fillStyle = '#4f7a4a';
    c.fillRect(0, 0, s, 5);
    if (x % 2 === y % 2) c.fillRect(0, 0, 5, s);
  },
};
