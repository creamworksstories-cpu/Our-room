export default {
  name: '糖果条纹',
  for: 'wall',
  draw(c, w, h) {
    ['#fff3e0', '#f9c6d6', '#fff3e0', '#fbdc9a'].forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect((i * w) / 4, 0, w / 4 + 1, h);
    });
  },
};
