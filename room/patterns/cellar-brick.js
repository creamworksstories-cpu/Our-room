export default {
  name: '地窖石砖墙',
  for: 'wall',
  // 大块石砖，墙脚发霉，上面渗水
  draw(c, w, h, x) {
    c.fillStyle = '#2d2c3b';
    c.fillRect(0, 0, w, h);
    const [bw, bh] = [w, h / 9];
    for (let j = 0; j < 9; j++) {
      for (let i = -1; i < 2; i++) {
        const n = (x + i) * 17 + j * 31;
        c.fillStyle = ['#605e72', '#57566b', '#686579', '#5c5a70', '#524f66'][((n % 5) + 5) % 5];
        const left = i * bw + (j % 2 ? bw / 2 : 0);
        c.beginPath();
        c.roundRect(left + 2.5, j * bh + 2.5, bw - 5, bh - 5, 7);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.06)';
        c.fillRect(left + 9, j * bh + 6, bw - 18, 4);
      }
    }
    const top = c.createLinearGradient(0, 0, 0, h);
    top.addColorStop(0, 'rgba(18,16,34,.5)');
    top.addColorStop(0.45, 'rgba(18,16,34,0)');
    top.addColorStop(0.8, 'rgba(70,120,60,0)');
    top.addColorStop(1, 'rgba(80,140,60,.42)');
    c.fillStyle = top;
    c.fillRect(0, 0, w, h);
  },
};
