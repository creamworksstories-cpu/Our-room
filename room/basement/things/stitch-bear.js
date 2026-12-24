// 整间实验室的主角：雷劈下来，缝合熊就坐起来
const zigzag = (from, to, seed) => {
  const n = 6;
  return Array.from({ length: n + 1 }, (_, i) => from.map((v, a) => {
    const wild = i === 0 || i === n ? 0 : Math.sin(seed * 12.9 + i * 78.2 + a * 37.7) * 0.2;
    return v + (to[a] - v) * (i / n) + wild * (a === 2 ? 0.6 : 1);
  }));
};
const COIL = 1.84; // 两根线圈离中间多远

export default {
  name: '缝合熊复活台',
  at: [2.75, 3.4],
  size: [4.5, 1.5, 2.75],
  work: [[0.4, 1.2]],
  build(k) {
    // 手术台
    for (const x of [-0.85, 0.85]) {
      k.box('iron', [0.16, 0.62, 0.7], [x, 0.06, 0], { round: 0.04 });
      k.box('iron', [0.3, 0.1, 1.0], [x, 0, 0], { round: 0.04 });
    }
    k.box('steel', [2.35, 0.14, 1.06], [0, 0.66, 0], { round: 0.06 });
    k.box('jade', [2.2, 0.06, 0.92], [0, 0.79, 0], { round: 0.03, line: false });

    // 两根特斯拉线圈
    for (const s of [-1, 1]) {
      k.tube('iron', [0.36, 0.3, 0.26], [s * COIL, 0, 0]);
      k.tube('walnut', [0.13, 0.13, 1.6], [s * COIL, 0.22, 0]);
      for (let i = 0; i < 9; i++) k.ring('orange', [0.17, 0.045], [s * COIL, 0.34 + i * 0.145, 0], { line: i % 2 === 0 });
      k.ring('steel', [0.25, 0.1], [s * COIL, 1.72, 0]);
      k.ball('steel', [0.44, 0.42, 0.44], [s * COIL, 1.86, 0]);
      k.bar('berry', [s * COIL, 0.2, 0.3], [s * 1.0, 0.68, 0.42], 0.035);
    }

    // 熊：平躺，头在左边。torso 以屁股为轴坐起来
    const [L, R] = ['darkwood', 'grape']; // 左半边是熊，右半边是兔子
    for (const [z, c] of [[-0.2, L], [0.2, R]]) {
      k.ball(c, [0.62, 0.27, 0.27], [0.62, 0.84, z]);
      k.ball(c === L ? 'lightwood' : 'pink', [0.1, 0.24, 0.22], [0.92, 0.87, z]);
    }
    const b = k.part('torso', [0.32, 1.02, 0]);
    const half = (w, h, d, at) => {
      b.ball(L, [w, h, d], at, { detail: true });
      b.ball(R, [w * 1.02, h * 1.02, d * 1.02], [at[0], at[1] - h * 0.01, at[2]], { detail: true, warp: ([x, y, z]) => [x, y, Math.max(0.012, z)] });
    };
    half(0.86, 0.56, 0.66, [-0.36, -0.22, 0]);
    b.ball('cream', [0.46, 0.12, 0.36], [-0.32, 0.25, 0], { line: false });
    const head = b.part('bearHead', [-0.72, 0.06, 0]);
    const old = b;
    // 头
    head.ball(L, [0.7, 0.62, 0.72], [-0.26, -0.3, 0], { detail: true });
    head.ball(R, [0.714, 0.632, 0.734], [-0.26, -0.306, 0], { detail: true, warp: ([x, y, z]) => [x, y, Math.max(0.012, z)] });
    head.ball(L, [0.26, 0.14, 0.28], [-0.54, -0.08, -0.26]);
    head.ball('lightwood', [0.15, 0.05, 0.16], [-0.54, 0.04, -0.26], { line: false });
    head.ball(R, [0.62, 0.13, 0.2], [-0.8, -0.08, 0.2], { tilt: [0, 14, 0] });
    head.ball('pink', [0.44, 0.04, 0.11], [-0.79, 0.03, 0.2], { tilt: [0, 14, 0], line: false });
    head.ball('cream', [0.24, 0.12, 0.3], [-0.14, 0.23, 0], { line: false });
    head.ball('ink', [0.08, 0.06, 0.11], [-0.19, 0.31, 0], { line: false });
    // 左眼是纽扣，右眼是一个叉
    head.tube('ink', [0.085, 0.085, 0.04], [-0.32, 0.27, -0.17], { line: false });
    head.ball('white', [0.04, 0.03, 0.04], [-0.35, 0.3, -0.19], { line: false });
    for (const s of [-1, 1]) head.bar('ink', [-0.39, 0.28, 0.17 - s * 0.07], [-0.25, 0.28, 0.17 + s * 0.07], 0.02, { line: false });
    // 缝线
    for (let i = 0; i < 4; i++) head.bar('white', [-0.56 + i * 0.08, 0.13 + i * 0.05, -0.06], [-0.55 + i * 0.08, 0.13 + i * 0.05, 0.07], 0.014, { line: false });
    for (let i = 0; i < 4; i++) old.bar('white', [-0.68 + i * 0.22, 0.26 + (i % 3 ? 0.07 : 0), -0.09], [-0.66 + i * 0.22, 0.26 + (i % 3 ? 0.07 : 0), 0.09], 0.017, { line: false });
    for (const s of [-1, 1]) old.bar('steel', [-0.72, 0, s * 0.18], [-0.72, 0, s * 0.42], 0.05); // 脖子上的螺丝
    const glare = head.part('glare', [0, 0, 0]);
    for (const s of [-1, 1]) glare.ball('toxic', [0.2, 0.1, 0.2], [-0.32, 0.25, s * 0.17], { glow: true, line: false });
    for (const [name, s, c] of [['pawL', -1, L], ['pawR', 1, R]]) {
      const arm = old.part(name, [-0.6, 0.04, s * 0.34]);
      arm.ball(c, [0.5, 0.2, 0.2], [0.2, -0.1, s * 0.05]);
    }

    // 闪电：每边三种形状，轮流亮
    for (let i = 0; i < 3; i++) {
      const arc = k.part(`arc${i}`, [0, 0, 0]);
      for (const s of [-1, 1]) {
        const p = zigzag([s * COIL, 2.12, 0], [s * 0.25, 1.5, 0], i * 3 + s);
        for (let j = 1; j < p.length; j++) arc.bar(j % 2 ? 'white' : 'screen', p[j - 1], p[j], 0.032, { glow: true, line: false, sides: 6 });
      }
    }
    k.light({ at: [0, 2.1, 0.5], color: '#7fc8ff', reach: 3.6 });
  },
  // 每 14 秒自己劈一次；被点到或阿桄来开，马上劈
  live(parts, t, night, since) {
    const { torso, bearHead, glare, pawL, pawR } = parts;
    const e = since < 5.4 ? since : t % 14;
    const zap = e < 1.7;
    for (let i = 0; i < 3; i++) parts[`arc${i}`].visible = zap && Math.floor(t * 17) % 4 === i;
    const up = Math.min(1, Math.max(0, (e - 0.9) / 0.5)) - Math.min(1, Math.max(0, (e - 4.7) / 0.35));
    const wake = up * up * (3 - 2 * up);
    glare.visible = wake > 0.5;
    torso.rotation.z = -1.25 * wake + (zap ? Math.sin(t * 60) * 0.03 : 0);
    bearHead.rotation.x = wake * Math.sin(t * 2.2) * 0.3;
    bearHead.rotation.z = zap ? 0 : Math.sin(t * 1.2) * 0.02;
    const reach = wake * 1.5;
    pawL.rotation.z = reach + Math.sin(t * 5) * 0.12 * wake;
    pawR.rotation.z = reach - Math.sin(t * 5) * 0.12 * wake;
  },
};
