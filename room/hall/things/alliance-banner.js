export default {
  name: '盟主旗',
  wall: 'right',
  at: [6.45, 2.0],
  size: [1.4, 1.8, 0.12],
  build(k) {
    k.bar('gold', [-0.66, 1.72, 0.06], [0.66, 1.72, 0.06], 0.045);
    for (const s of [-1, 1]) k.ball('gold', [0.09, 0.13, 0.1], [s * 0.65, 1.655, 0.06]);
    const cloth = k.part('cloth', [0, 1.7, 0.055]);
    cloth.flat('grape', [[-0.55, 0], [0.55, 0], [0.55, -1.3], [0, -1.66], [-0.55, -1.3]], 0.03, [0, 0, 0]);
    cloth.picture({
      size: [1.06, 1.4], at: [0, -1.42, 0.02],
      draw(c, w, h) {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = '#ffd45e';
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(7, 0); c.lineTo(7, 112); c.lineTo(w / 2, 137); c.lineTo(w - 7, 112); c.lineTo(w - 7, 0); c.stroke();
        c.fillStyle = '#ffd45e'; // 龙头徽章：两只角、两只眼
        c.beginPath(); c.moveTo(w / 2, 70); c.quadraticCurveTo(w / 2 - 30, 56, w / 2 - 22, 32); c.lineTo(w / 2 + 22, 32); c.quadraticCurveTo(w / 2 + 30, 56, w / 2, 70); c.fill();
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 12, 34); c.quadraticCurveTo(w / 2 + s * 40, 26, w / 2 + s * 30, 6); c.quadraticCurveTo(w / 2 + s * 24, 20, w / 2 + s * 5, 32); c.fill(); }
        c.fillStyle = '#5b2f7a';
        for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * 10, 45, 4.5, 6, s * 0.4, 0, 7); c.fill(); }
        c.fillStyle = '#fff3cf';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 27px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText('盟主', w / 2, 88);
        c.font = '700 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText('（真的）', w / 2, 110);
      },
    });
  },
  live({ cloth }, t) { cloth.rotation.z = Math.sin(t * 0.9) * 0.018; cloth.rotation.x = Math.max(0, Math.sin(t * 1.3)) * -0.02; },
};
