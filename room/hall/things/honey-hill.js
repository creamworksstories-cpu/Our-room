const HONEY = '#ffb52e';

export default {
  name: '蜂蜜山',
  at: [0.15, 0.15],
  size: [1.8, 1.8, 2],
  work: [[0.55, 1.35]],
  cheer: ['就一口！……再一口', '唔唔唔（嘴巴满了）', '这是盟主的公费！', '不许跟别人说哦'],
  build(k) {
    // 流了一地的蜂蜜
    for (const [x, z, a, b] of [[0.1, 0.62, 0.5, 0.2], [0.5, 0.42, 0.33, 0.34], [-0.5, 0.5, 0.3, 0.22]]) k.ball(HONEY, [a * 2, 0.07, b * 2], [x, -0.01, z], { shade: 0 });
    const pot = (into, [x, y, z], s, color, cap) => {
      into.lathe(color, [[0, 0], [0.27, 0], [0.4, 0.17], [0.42, 0.34], [0.31, 0.54], [0.25, 0.59], [0.3, 0.68], [0.25, 0.7], [0, 0.68]].map(([r, h]) => [r * s, h * s]), [x, y, z]);
      if (cap) into.lathe(cap, [[0.36, 0.6], [0.31, 0.72], [0.18, 0.79], [0, 0.8]].map(([r, h]) => [r * s, h * s]), [x, y, z]);
      else {
        into.ball(HONEY, [0.58 * s, 0.24 * s, 0.58 * s], [x, y + 0.58 * s, z]);
        for (const [a, d] of [[0.5, 0.3], [1.5, 0.18], [-0.5, 0.22]]) into.bar(HONEY, [x + Math.sin(a) * 0.29 * s, y + 0.68 * s, z + Math.cos(a) * 0.29 * s], [x + Math.sin(a) * 0.4 * s, y + (0.62 - d) * s, z + Math.cos(a) * 0.4 * s], 0.06 * s);
      }
    };
    pot(k, [-0.42, 0, -0.42], 1.05, 'clay', 'berry');
    pot(k, [0.42, 0, -0.4], 1.05, 'orange');
    pot(k, [0.02, 0, 0.26], 1.0, 'clay');
    pot(k.part('top', [0.02, 0.76, -0.24]), [0, 0, 0], 1.05, 'orange');
    k.picture({ size: [0.36, 0.36], at: [0.02, 0.11, 0.69], tilt: [-4, 0, 0], draw(c, w, h) {
      c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.47, 0, 7); c.fill();
      c.fillStyle = '#8a4a1c'; c.font = '900 25px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('蜜', w / 2, h / 2 + 1);
    } });
    // 蜂蜜棒
    k.bar('lightwood', [0.58, 0.72, -0.3], [0.74, 1.22, -0.12], 0.026);
    for (let i = 0; i < 3; i++) {
      const bee = k.part(`bee${i}`, [Math.sin(i * 2.1) * 0.7, 1.6, Math.cos(i * 2.1) * 0.7]);
      bee.ball('mango', [0.12, 0.12, 0.17], [0, -0.06, 0]);
      for (const z of [-0.03, 0.035]) bee.ring('ink', [0.054, 0.012], [0, -0.012, z], { tilt: [90, 0, 0], line: false });
      for (const s of [-1, 1]) bee.ball('white', [0.11, 0.02, 0.08], [s * 0.075, 0.05, -0.01], { tilt: [0, 0, s * 24], line: false });
    }
    k.light({ at: [0.1, 1.2, 0.5], color: '#ffc04a', reach: 2.4 });
  },
  // 蜜蜂绕着飞；有人偷吃，最上面那罐会晃，蜜蜂也会急
  live(parts, t, night, since) {
    const busy = since < 4 ? 1 : 0;
    parts.top.rotation.z = busy ? Math.sin(since * 13) * 0.12 * (1 - since / 4) : 0;
    for (let i = 0; i < 3; i++) {
      const a = t * (1.1 + busy * 2.4) + i * 2.1;
      const bee = parts[`bee${i}`];
      bee.position.set(Math.sin(a) * 0.74, 1.62 + Math.sin(t * 3 + i * 2) * 0.13, Math.cos(a) * 0.74);
      bee.rotation.y = a + Math.PI / 2;
    }
  },
};
