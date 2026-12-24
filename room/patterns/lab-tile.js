export default {
  name: '实验室铁板地',
  for: 'floor',
  // 一格一块铁板，四角有螺丝，有几块沾到药水
  draw(c, s, x, y) {
    const odd = (x * 7 + y * 13) % 5;
    c.fillStyle = ['#5a5a6c', '#54546a', '#5f5f70', '#575768', '#515166'][odd];
    c.fillRect(0, 0, s, s);
    c.strokeStyle = '#34334a';
    c.lineWidth = 5;
    c.strokeRect(0, 0, s, s);
    c.strokeStyle = 'rgba(255,255,255,.09)';
    c.lineWidth = 2;
    c.strokeRect(5, 5, s - 10, s - 10);
    c.fillStyle = '#3b3a50';
    for (const u of [13, s - 13]) for (const v of [13, s - 13]) { c.beginPath(); c.arc(u, v, 4, 0, 7); c.fill(); }
    if ((x * 5 + y * 3) % 11 !== 0) return;
    c.fillStyle = 'rgba(140,240,90,.34)';
    for (const [u, v, r] of [[46, 52, 21], [66, 44, 12], [36, 72, 8], [74, 70, 6]]) { c.beginPath(); c.arc(u, v, r, 0, 7); c.fill(); }
  },
};
