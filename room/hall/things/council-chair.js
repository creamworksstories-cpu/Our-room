// 留给应征者的椅子：没人坐的时候，上面立着「招募中」的牌子
export default {
  name: '魔王专用椅',
  reserved: true,
  at: [6.85, 5.85],
  more: [{ at: [7.88, 5.85] }, { at: [8.91, 5.85] }, { at: [5.85, 6.85], turn: 1 }, { at: [5.85, 7.88], turn: 1 }, { at: [5.85, 8.91], turn: 1 }],
  size: [0.95, 0.95, 1.6],
  seats: [[0, 0.62, 0.06]],
  build(k) {
    k.lathe('walnut', [[0, 0], [0.4, 0], [0.33, 0.14], [0.32, 0.36], [0.4, 0.46], [0, 0.46]], [0, 0, 0.02], { sides: 16 });
    k.tube('berry', [0.38, 0.36, 0.14], [0, 0.46, 0.02], { round: 0.06 });
    // 蘑菇形状的椅背
    k.box('cream', [0.3, 0.8, 0.12], [0, 0.4, -0.36], { round: 0.05 });
    k.flat('grape', [[-0.46, 0], [0.46, 0], [0.44, 0.16], [0.28, 0.34], [0, 0.42], [-0.28, 0.34], [-0.44, 0.16]], 0.16, [0, 1.12, -0.36]);
    for (const [x, y, r] of [[-0.24, 1.22, 0.12], [0.05, 1.32, 0.15], [0.27, 1.19, 0.1]]) k.ball('cream', [r, r, 0.05], [x, y - r * 0.2, -0.275], { line: false });
    const sign = k.part('sign', [0, 0.6, 0.08]);
    sign.bar('wood', [0, 0, 0], [0, 0.2, 0], 0.03);
    sign.box('lightwood', [0.72, 0.36, 0.06], [0, 0.16, 0], { round: 0.03 });
    sign.picture({ size: [0.66, 0.3], at: [0, 0.19, 0.035], draw(c, w, h) { c.fillStyle = '#c22f4b'; c.font = '900 19px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('招募中', w / 2, h / 2 + 1); } });
  },
  live({ sign }, t, night, since, info) {
    const u = sign.userData;
    u.k = (u.k ?? 1) + ((info?.taken ? 0 : 1) - (u.k ?? 1)) * 0.16;
    sign.visible = u.k > 0.03;
    sign.scale.setScalar(Math.max(0.03, u.k));
    sign.rotation.z = since < 1.2 ? Math.sin(since * 16) * 0.25 * (1 - since / 1.2) : 0;
  },
};
