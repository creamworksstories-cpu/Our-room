// 固定的乱数：同一个 n 永远一样，隔壁两格才接得起来
const r = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export default {
  name: '朱拉大森林',
  for: 'wall',
  // 一整片森林：远处有雾，近处是大树干，墙脚长满蕨类和会发光的蘑菇
  draw(c, w, h, x) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2c6b62');
    sky.addColorStop(0.55, '#5fae8c');
    sky.addColorStop(1, '#3f8263');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(-x * w, 0); // 换成整面墙的位置来画，超出这一格的会自动剪掉
    const trunk = (at, wide, color, seed) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(at - wide * 0.9, h);
      c.quadraticCurveTo(at - wide * 0.42, h * 0.72, at - wide * 0.45, 0);
      c.lineTo(at + wide * 0.45, 0);
      c.quadraticCurveTo(at + wide * 0.4, h * 0.7, at + wide * 1.0, h);
      c.fill();
      c.lineWidth = wide * 0.26;
      c.strokeStyle = color;
      c.lineCap = 'round';
      for (const s of [-1, 1]) {
        const y = h * (0.2 + 0.22 * r(seed + s));
        c.beginPath();
        c.moveTo(at, y + wide * 0.7);
        c.quadraticCurveTo(at + s * wide, y + wide * 0.3, at + s * wide * 1.9, y - wide * 0.9);
        c.stroke();
      }
    };
    for (let i = -1; i < 14; i++) trunk(i * 84 + r(i) * 40, 15 + r(i + 40) * 9, '#4c9478', i * 3);
    // 从树叶缝里照下来的光
    c.fillStyle = 'rgba(226,255,190,.13)';
    for (let i = 0; i < 6; i++) { const a = i * 190 + r(i + 7) * 70; c.beginPath(); c.moveTo(a, 0); c.lineTo(a + 46, 0); c.lineTo(a - 70, h); c.lineTo(a - 170, h); c.fill(); }
    for (let i = -1; i < 9; i++) trunk(i * 132 + 50 + r(i + 90) * 46, 25 + r(i + 60) * 14, '#2f6b58', i * 5 + 100);
    for (let i = 0; i < 4; i++) trunk(i * 330 - 20 + r(i + 21) * 60, 46, '#254f43', i * 7 + 200);
    // 头顶的树叶和墙脚的草丛
    const row = (y, size, color, seed, step) => { c.fillStyle = color; for (let a = -40; a < 1080; a += step) { c.beginPath(); c.arc(a, y + (r(a + seed) - 0.5) * size, size * (0.75 + r(a + seed + 5) * 0.5), 0, 7); c.fill(); } };
    row(8, 46, '#2a6a53', 1, 34);
    row(-6, 38, '#1e5143', 2, 30);
    row(h + 6, 34, '#2c6b4c', 3, 30);
    c.strokeStyle = '#3f8f5c';
    c.lineWidth = 4;
    for (let a = 0; a < 1000; a += 17) { const tall = 22 + r(a + 9) * 34; c.beginPath(); c.moveTo(a, h); c.quadraticCurveTo(a + 2, h - tall * 0.7, a + (r(a) - 0.5) * 34, h - tall); c.stroke(); }
    // 发光的小蘑菇和萤火虫
    for (let i = 0; i < 15; i++) {
      const [a, y, s] = [i * 68 + r(i + 300) * 40, h - 12 - r(i + 310) * 26, 8 + r(i + 320) * 6];
      c.fillStyle = '#e9fbe9';
      c.fillRect(a - s * 0.22, y, s * 0.44, s * 1.3);
      c.fillStyle = i % 3 ? '#8ff0e0' : '#ffb3dc';
      c.beginPath(); c.arc(a, y, s, Math.PI, 0); c.fill();
    }
    for (let i = 0; i < 46; i++) {
      const [a, y] = [r(i + 500) * 1000, h * (0.16 + r(i + 560) * 0.68)];
      c.fillStyle = 'rgba(245,255,170,.2)';
      c.beginPath(); c.arc(a, y, 7, 0, 7); c.fill();
      c.fillStyle = '#fbffd0';
      c.beginPath(); c.arc(a, y, 2.3, 0, 7); c.fill();
    }
    c.restore();
  },
};
