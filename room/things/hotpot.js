// 点一下丢一样料。偶尔会丢到阿桄藏的毒药，吃到的人脸会变绿
const FOOD = [
  ['fish', '鱼丸', (p) => { for (const x of [-0.06, 0.06]) p.ball('white', [0.11, 0.11, 0.11], [x, 0, 0]); }],
  ['shrimp', '虾', (p) => { p.ring('orange', [0.055, 0.03], [0, 0.03, 0], { tilt: [90, 0, 0], arc: 250 }); p.ball('berry', [0.07, 0.05, 0.05], [0.05, 0.02, 0]); }],
  ['greens', '青菜', (p) => { for (const a of [-40, 0, 40]) p.ball('leaf', [0.07, 0.17, 0.04], [a / 700, 0, 0], { tilt: [0, a, a * -0.7] }); }],
  ['mushroom', '香菇', (p) => { p.tube('cream', [0.03, 0.03, 0.07], [0, 0, 0]); p.ball('darkwood', [0.16, 0.09, 0.16], [0, 0.05, 0]); }],
  ['meat', '肉片', (p) => { p.box('berry', [0.18, 0.05, 0.11], [0, 0.03, 0], { round: 0.02, tilt: [0, 0, 12] }); p.box('white', [0.18, 0.02, 0.05], [0, 0.065, 0], { round: 0.01, line: false, tilt: [0, 0, 12] }); }],
  ['poison', '……毒药？！', (p) => { p.lathe('toxic', [[0, 0], [0.05, 0.005], [0.075, 0.05], [0.05, 0.1], [0.025, 0.13], [0, 0.13]], [0, 0, 0], { glow: true }); p.tube('darkwood', [0.03, 0.03, 0.04], [0, 0.12, 0]); }],
];
const pot = { food: null, at: -Infinity, n: 0 };
const FALL = 0.55;

export default {
  name: '鸳鸯火锅',
  on: 'round-table',
  at: [0, 0],
  size: [1, 0.9, 0.9],
  build(k) {
    k.box('ink', [0.5, 0.1, 0.5], [0, 0, 0], { round: 0.03 });
    k.lathe('steel', [[0.3, 0.1], [0.38, 0.14], [0.4, 0.3], [0.37, 0.3], [0.36, 0.2], [0, 0.2]], [0, 0, 0], { sides: 28 });
    // 一半红汤，一半白汤
    const half = (s) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 0.36, s * Math.sin(a) * 0.36]; });
    k.flat('#d8452f', half(1), 0.02, [0, 0.26, 0], { tilt: [-90, 0, 0], line: false });
    k.flat('#f6e3bd', half(-1), 0.02, [0, 0.26, 0], { tilt: [-90, 0, 0], line: false });
    k.box('steel', [0.74, 0.12, 0.03], [0, 0.18, 0]);
    for (const x of [-0.43, 0.43]) k.ring('ink', [0.05, 0.018], [x, 0.22, 0]);
    k.ball('orange', [0.09, 0.07, 0.09], [-0.12, 0.25, -0.14]);
    k.ball('lime', [0.13, 0.06, 0.09], [0.14, 0.25, -0.17]);
    k.ball('white', [0.1, 0.08, 0.1], [0.02, 0.25, 0.16]);
    k.ball('white', [0.1, 0.08, 0.1], [-0.15, 0.25, 0.12]);
    k.ball('pink', [0.12, 0.05, 0.07], [0.18, 0.25, 0.13]);
    k.part('green', [0, 0.272, 0]).tube('toxic', [0.355, 0.355, 0.012], [0, 0, 0], { glow: true, line: false, sides: 26 });
    for (const [id, , draw] of FOOD) draw(k.part(id, [id === 'greens' ? 0.05 : -0.03, 0.25, 0.02]));
    // 热气
    for (let i = 0; i < 3; i++) k.part(`steam${i}`, [(i - 1) * 0.14, 0.32, (i % 2) * 0.1 - 0.05]).ball('white', [0.12, 0.12, 0.12], [0, 0, 0], { glass: true });
  },
  tap(t) {
    // 第一样一定正常，之后大约五次有一次是毒药，不会连着两次
    const good = FOOD.filter(([id]) => id !== 'poison' && id !== pot.food);
    const [id, name] = pot.n > 0 && pot.food !== 'poison' && Math.random() < 0.22 ? FOOD.at(-1) : good[Math.floor(Math.random() * good.length)];
    Object.assign(pot, { food: id, at: t, n: pot.n + 1 });
    return id === 'poison'
      ? { note: '你丢了……毒药？！', gather: { sick: true, lines: ['呕……好绿的味道', '这汤会发光！！', '谁放的？！阿桄！！', '我看到两个月亮……'] } }
      : { note: `你丢了${name}下去`, gather: { lines: [`${name}是我的！`, '好烫好烫！', '再加一点辣！', '留一口给我！'] } };
  },
  live(parts, t) {
    const since = t - pot.at;
    for (const [id] of FOOD) {
      const p = parts[id];
      p.visible = id === pot.food && since < 9;
      const k = Math.min(1, since / FALL);
      p.position.y = 0.25 + (1 - k * k) * 0.45 + (k === 1 ? Math.sin(t * 3) * 0.012 : 0);
      p.rotation.y = since < FALL ? since * 9 : Math.sin(t * 0.7) * 0.5;
    }
    parts.green.visible = pot.food === 'poison' && since > FALL && since < 9;
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.45 + i / 3) % 1;
      const s = parts[`steam${i}`];
      s.position.y = 0.3 + p * 0.5;
      s.scale.setScalar(Math.sin(p * Math.PI) * 1.1 + 0.001);
    }
  },
};
