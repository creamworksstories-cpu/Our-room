export default {
  name: '原木地板',
  for: 'floor',
  // 画一格地板：c 是画布，s 是一格的大小，x y 是第几格
  draw(c, s, x, y) {
    const tones = ['#e9b87c', '#e2ad70', '#edc188', '#dea668'];
    const h = s / 2;
    for (let i = 0; i < 2; i++) {
      const row = y * 2 + i;
      const shift = (row * 37) % 100;
      const cut = ((x * 100 + shift) % 300 + 300) % 300;
      const plank = Math.floor((x * 100 + shift) / 300);
      const tone = (p) => tones[(((p * 7 + row * 3) % 4) + 4) % 4];
      c.fillStyle = tone(plank);
      c.fillRect(0, i * h, s, h);
      const edge = 300 - cut;
      if (edge < 100) {
        c.fillStyle = tone(plank + 1);
        c.fillRect((edge / 100) * s, i * h, s, h);
        c.fillStyle = '#b97f49';
        c.fillRect((edge / 100) * s, i * h, 1.5, h);
      }
      c.fillStyle = '#b97f49';
      c.fillRect(0, i * h, s, 1.5);
      c.strokeStyle = 'rgba(160,100,50,.22)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, i * h + h * 0.4);
      c.lineTo(s, i * h + h * 0.4);
      c.moveTo(s * 0.2, i * h + h * 0.72);
      c.lineTo(s * 0.8, i * h + h * 0.72);
      c.stroke();
    }
  },
};
