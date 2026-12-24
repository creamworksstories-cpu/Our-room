// 拳力机：打一下，数字一路往上跳，然后就坏了
let state = { since: Infinity, times: 0 };

export default {
  name: '拳力机（常常坏掉）',
  at: [0.2, 5.12],
  turn: 1,
  size: [1.25, 1.15, 2.6],
  work: [[0.95, 0.85]],
  cheer: ['我只用了一根手指！', '咦？又坏了', '这台太弱了，换一台！', '看到没！这就是盟主！'],
  build(k) {
    k.box('iron', [1.2, 0.14, 1.1], [0, 0, 0], { round: 0.05 });
    k.box('berry', [1.0, 1.0, 0.62], [0, 0.14, -0.2], { round: 0.08 });
    k.box('mango', [1.02, 0.1, 0.64], [0, 0.72, -0.2], { round: 0.03 });
    // 画着拳头的面板
    k.picture({ size: [0.62, 0.44], at: [0, 0.22, 0.115], draw(c, w, h) {
      c.fillStyle = '#ffcf4a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c22f4b'; c.font = '900 19px "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('用力打', w / 2, h / 2 + 1);
    } });
    // 沙包
    for (const s of [-1, 1]) k.bar('steel', [s * 0.4, 1.1, -0.1], [s * 0.4, 1.62, 0.02], 0.05);
    k.bar('steel', [-0.42, 1.62, 0.02], [0.42, 1.62, 0.02], 0.05);
    const bag = k.part('bag', [0, 1.62, 0.06]);
    bag.bar('ink', [0, 0, 0], [0, -0.12, 0], 0.03);
    bag.lathe('orange', [[0, -0.66], [0.17, -0.63], [0.24, -0.42], [0.19, -0.2], [0.08, -0.1], [0, -0.1]], [0, 0, 0]);
    bag.ring('white', [0.215, 0.03], [0, -0.3, 0]);
    bag.flat('white', [[0, 0.09], [0.026, 0.028], [0.088, 0.028], [0.038, -0.012], [0.056, -0.075], [0, -0.036], [-0.056, -0.075], [-0.038, -0.012], [-0.088, 0.028], [-0.026, 0.028]], 0.02, [0, -0.45, 0.238], { line: false });
    // 分数牌，坏了会歪掉
    const board = k.part('board', [0, 1.68, -0.3]);
    board.box('ink', [1.14, 0.62, 0.16], [0, 0, 0], { round: 0.06 });
    board.picture({
      size: [1.02, 0.5], at: [0, 0.06, 0.085], glow: true, every: 0.06,
      draw(c, w, h, t) {
        const { since, times } = state;
        c.fillStyle = '#24132c';
        c.fillRect(0, 0, w, h);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const count = since > 0.9 && since < 2.7;
        const broken = since >= 2.7 && since < 14;
        const score = count ? Math.floor(999999 * Math.min(1, ((since - 0.9) / 1.4) ** 3)) : 0;
        c.fillStyle = broken ? '#ff5a6e' : '#9dff57';
        c.font = `900 ${broken ? 22 : 24}px "Menlo", "Consolas", "PingFang SC", "Microsoft YaHei", monospace`;
        c.fillText(broken ? (Math.floor(t * 2) % 2 ? '坏 掉 了' : '× _ ×') : String(score).padStart(6, '0'), w / 2, h / 2 - 7);
        c.fillStyle = '#ffcf4a';
        c.font = '700 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.fillText(broken ? `今天坏的第 ${times} 台` : count ? '力量计算中…' : '盟主最高分：测不出来', w / 2, h - 10);
      },
    });
    for (const s of [-1, 1]) board.ball('mango', [0.12, 0.12, 0.12], [s * 0.44, 0.62, 0], { glow: true });
    for (let i = 0; i < 4; i++) k.part(`smoke${i}`, [0, 2.2, -0.3]).ball('grey', [0.3, 0.28, 0.3], [0, -0.14, 0], { line: false });
    k.part('spring', [0.3, 2.28, -0.3]).ring('steel', [0.07, 0.02], [0, 0, 0], { line: false });
  },
  live(parts, t, night, since) {
    if (since < state.since && since < 1) state.times++;
    state.since = since;
    const hit = since - 0.3;
    parts.bag.rotation.x = hit > 0 && hit < 3 ? -Math.sin(hit * 11) * 1.1 * (1 - hit / 3) : Math.sin(t * 1.1) * 0.03;
    const broken = since > 2.7 && since < 14;
    parts.board.rotation.z += ((broken ? -0.2 : 0) - parts.board.rotation.z) * 0.15;
    if (since > 0.9 && since < 2.7) parts.board.rotation.z = Math.sin(since * 50) * 0.03;
    parts.spring.visible = since > 2.7 && since < 3.9;
    const f = since - 2.7;
    parts.spring.position.set(0.3 + f * 0.5, 2.28 + f * 2.2 - f * f * 2.2, -0.2 + f * 0.4);
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.5 + i / 4) % 1;
      const p = parts[`smoke${i}`];
      p.visible = broken;
      p.position.set((i - 1.5) * 0.12 + Math.sin(k * 5 + i) * 0.08, 2.15 + k * 0.75, -0.3);
      p.scale.setScalar(Math.sin(k * Math.PI) + 0.001);
    }
  },
};
