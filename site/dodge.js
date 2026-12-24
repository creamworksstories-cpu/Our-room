// 「躲电击」的规则和算分。只管数字，不管画面，所以可以单独测试。画面在 arcade.js。
export const LANES = 5;      // 地板分几格
export const LIVES = 3;      // 被电几次烧焦
const SPEED = 4.4;           // 一秒跑几格
const HALF = 0.3;            // 离墙最近多远
const CLOSE = 0.3;           // 放电前几秒内才离开，算「好险」

// 第 n 次大电击：隔几秒、先亮几秒红灯、几格有电
export const period = (n) => (n < 12 ? 5 - n * 0.25 : Math.max(1.6, 2 - (n - 12) * 0.03));
export const warning = (n) => Math.max(0.36, 1.7 - n * 0.055);
export const danger = (n) => (n < 3 ? 2 : n < 7 ? 3 : 4);

const TITLES = [[0, '三分熟'], [120, '外焦里嫩'], [350, '人体避雷针'], [800, '绝缘体'], [1800, '电不死的阿桄']];
export const titleOf = (score) => TITLES.filter(([s]) => score >= s).at(-1)[1];

export function newGame(rng = Math.random) {
  return { rng, t: 0, x: LANES / 2, dir: 0, score: 0, burns: 0, streak: 0, best: 0, shield: false, stun: 0, n: 0, next: 3.2, hot: null, left: -9, zapAt: -9, zapped: [], drops: [], dropAt: 1.6, second: 0, over: false, events: [] };
}

const laneOf = (x) => Math.min(LANES - 1, Math.max(0, Math.floor(x)));
const times = (g) => (g.streak >= 5 ? 2 : 1); // 连续躲过 5 次，分数变两倍
function gain(g, points, kind) {
  const got = points * times(g);
  g.score += got;
  if (kind) g.events.push({ kind, got, x: g.x });
}

// 红灯亮：先挑一格一定跑得到的当安全格，再从其他格里抽
function light(g) {
  const reach = SPEED * (g.next - g.t - 0.16);
  const far = (i) => Math.max(0, i + 0.05 - g.x, g.x - (i + 0.95));
  const all = Array.from({ length: LANES }, (_, i) => i);
  const near = all.filter((i) => far(i) <= reach);
  const pick = (list) => list.splice(Math.floor(g.rng() * list.length), 1)[0];
  const safe = pick([...near]);
  const rest = all.filter((i) => i !== safe);
  g.hot = [];
  const count = danger(g.n);
  // 脚下多半会有电，不然站着不动也没事
  if (rest.includes(laneOf(g.x)) && g.rng() < 0.8) g.hot.push(rest.splice(rest.indexOf(laneOf(g.x)), 1)[0]);
  while (g.hot.length < count) g.hot.push(pick(rest));
  g.left = -9;
  g.events.push({ kind: 'warn' });
}

function zap(g) {
  const hit = g.hot.includes(laneOf(g.x));
  Object.assign(g, { zapped: g.hot, zapAt: g.t, hot: null });
  if (!hit) {
    g.streak++;
    g.best = Math.max(g.best, g.streak);
    gain(g, 10, 'dodge');
    if (g.t - g.left < CLOSE) gain(g, 10, 'close');
    if (g.streak === 5) g.events.push({ kind: 'double' });
  } else if (g.shield) {
    g.shield = false;
    g.events.push({ kind: 'block' });
  } else {
    g.burns++;
    g.streak = 0;
    g.events.push({ kind: 'burn' });
    if (g.burns >= LIVES) { g.over = true; g.events.push({ kind: 'over' }); }
  }
  g.n++;
  g.next = g.t + period(g.n);
}

// 掉下来的东西。毒药不会刚好在红灯亮的时候落地，免得晕住躲不开
function drop(g) {
  const roll = g.rng();
  const kind = roll < 0.05 && !g.shield && g.t > 10 ? 'honey' : roll < 0.42 ? 'tea' : 'poison';
  const fall = Math.max(1, 1.8 - g.t * 0.008);
  const lands = g.t + fall;
  g.dropAt = g.t + Math.max(0.5, 1.15 - g.t * 0.007);
  if (kind === 'poison') {
    const zapNear = lands <= g.next ? g.next : g.next + period(g.n + 1);
    if (zapNear - lands < warning(g.n + 1) + 0.6 || lands - g.next < 0.05 && lands > g.next - 0.05) return;
  }
  g.drops.push({ kind, x: 0.4 + g.rng() * (LANES - 0.8), y: 1, v: 1 / fall });
}

// input：-1 左、0 不动、1 右
export function step(g, input, dt) {
  if (g.over) return;
  g.t += dt;
  while (g.t >= g.second + 1) { g.second++; gain(g, 1); }

  g.dir = g.t < g.stun ? 0 : Math.sign(input);
  const was = laneOf(g.x);
  g.x = Math.min(LANES - HALF, Math.max(HALF, g.x + g.dir * SPEED * dt));
  if (g.hot?.includes(was) && !g.hot.includes(laneOf(g.x))) g.left = g.t;

  if (!g.hot && g.t >= g.next - warning(g.n)) light(g);
  if (g.hot && g.t >= g.next) zap(g);

  if (g.t >= g.dropAt) drop(g);
  g.drops = g.drops.filter((d) => {
    d.y -= d.v * dt;
    if (d.y < 0.3 && d.y > 0.02 && Math.abs(d.x - g.x) < 0.46) {
      if (d.kind === 'tea') gain(g, 5, 'tea');
      else if (d.kind === 'honey') { g.shield = true; g.events.push({ kind: 'honey' }); }
      else if (g.t > g.stun) { g.stun = g.t + 0.6; g.events.push({ kind: 'stun' }); }
      return false;
    }
    if (d.y > 0) return true;
    g.events.push({ kind: 'land', what: d.kind, x: d.x });
    return false;
  });
}

// 这么多秒内最多可能拿几分，用来挡掉乱填的分数
export const mostIn = (seconds) => 100 + Math.ceil(seconds) * 40;
