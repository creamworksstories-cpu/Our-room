export default {
  name: '薄荷墙裙',
  for: 'wall',
  draw(c, w, h) {
    c.fillStyle = '#bfe6d6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fillRect(w * 0.25, 0, w * 0.5, h);
    // 下半截是木板墙裙
    const top = h - 130;
    c.fillStyle = '#fdf6e6';
    c.fillRect(0, top, w, 130);
    c.fillStyle = '#e4d6bb';
    c.fillRect(0, top + 10, w, 3);
    for (let i = 0; i < 4; i++) c.fillRect((i * w) / 4, top + 13, 2, 117);
  },
};
