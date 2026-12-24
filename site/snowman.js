// 院子里的雪人：大家一起堆，点一下加一团雪，100 团堆好一个。次数存在共用的数据库，连不上就先记在这台设备。
import { Kit } from './kit.js';
import { toObject } from './draw.js';
import { SCORES_URL } from './scores-config.js';

export const FULL = 100;      // 几团雪堆好一个
export const PER_DAY = 20;    // 每个人一天最多加几团，才会是大家一起堆的
const SNOW = '#e6f0ff';

// 总共 n 团：第几个雪人、这个堆了几团、已经堆好几个。刚好堆满的时候，先让大家看完成的样子
export function progress(n) {
  const full = n > 0 && n % FULL === 0;
  return { which: full ? n / FULL : Math.floor(n / FULL) + 1, now: full ? FULL : n % FULL, done: Math.floor(n / FULL) };
}
// 三颗雪球各长到多大，0 到 1
export const grown = (now) => [[0, 45], [45, 75], [75, 90]].map(([a, b]) => Math.min(1, Math.max(0, (now - a) / (b - a))));

export function createCounter({ url = SCORES_URL, store, fetch: get, now = Date.now } = {}) {
  const root = url.replace(/\/+$/, '');
  const read = () => { try { return JSON.parse(store?.getItem('snowman')) ?? {}; } catch { return {}; } };
  const mine = { mine: 0, day: 0, today: 0, ...read() };
  const save = () => { try { store?.setItem('snowman', JSON.stringify(mine)); } catch { /* 不给存就算了 */ } };
  const today = () => Math.floor((now() + 8 * 3600e3) / 86400e3);
  let shared = null; // 大家的数字，还没连上是 null
  const total = () => shared ?? mine.mine;
  const left = () => (mine.day === today() ? Math.max(0, PER_DAY - mine.today) : PER_DAY);
  return {
    total, left,
    live: () => shared !== null,
    async pull() {
      if (!root) return;
      try { const r = await get(`${root}/snowman.json`); if (r.ok) shared = Math.max(shared ?? 0, (await r.json()) ?? 0); } catch { /* 断网就用旧的 */ }
    },
    // 加一团，画面先动，再告诉数据库。回传 false 是今天已经加满了
    add() {
      if (!left()) return false;
      if (mine.day !== today()) Object.assign(mine, { day: today(), today: 0 });
      mine.today++;
      if (shared === null) { mine.mine++; save(); return true; }
      save();
      shared++;
      get(`${root}/snowman.json`, { method: 'PUT', body: JSON.stringify({ '.sv': { increment: 1 } }) })
        .then(async (r) => { if (!r.ok) throw new Error(`snowman ${r.status}`); shared = Math.max(shared, await r.json()); })
        .catch(() => { shared--; mine.today = Math.max(0, mine.today - 1); save(); });
      return true;
    },
  };
}

function draw(k, hat, board) {
  // 牌子：点这里，还有堆了几团
  k.bar('darkwood', [-0.95, -0.2, 0.95], [-0.95, 0.5, 0.95], 0.045);
  k.box('wood', [1.12, 0.6, 0.08], [-0.95, 0.38, 0.99], { round: 0.04 });
  k.picture({ size: [1.02, 0.5], at: [-0.95, 0.43, 1.036], glow: true, draw(c, w, h) {
    c.clearRect(0, 0, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fffaf0';
    c.font = '900 18px "PingFang SC", "Microsoft YaHei", sans-serif'; c.fillText('点我堆雪人', w / 2, 15);
    c.fillStyle = '#ffe75e'; c.font = '900 19px "PingFang SC", "Microsoft YaHei", sans-serif'; c.fillText(`${board.now} / ${FULL}`, w / 2, 37);
  } });
  // 堆雪人的小雪地
  k.ball(SNOW, [3.1, 0.6, 2.8], [0, -0.42, 0]);
  k.ball(SNOW, [1.3, 0.4, 1.1], [0.9, -0.28, 0.85]);
  k.ball(SNOW, [1.1, 0.34, 1], [-1, -0.26, 0.6]);
  const base = k.part('base', [0, 0.02, 0]);
  base.ball(SNOW, [1.25, 1.08, 1.2], [0, 0, 0]);
  const belly = k.part('belly', [0, 0.9, 0]);
  belly.ball(SNOW, [0.95, 0.84, 0.92], [0, 0, 0]);
  const head = k.part('top', [0, 1.55, 0]);
  head.ball(SNOW, [0.76, 0.7, 0.74], [0, 0, 0]);
  const face = k.part('face', [0, 1.55, 0]);
  for (const s of [-1, 1]) face.ball('ink', [0.1, 0.12, 0.05], [s * 0.15, 0.38, 0.32], { line: false });
  face.tube('orange', [0.06, 0.008, 0.3], [0, 0.3, 0.36], { tilt: [84, 0, 0], round: 0.006 });
  for (const [x, y] of [[-0.14, 0.2], [-0.05, 0.165], [0.05, 0.165], [0.14, 0.2]]) face.ball('ink', [0.05, 0.05, 0.04], [x, y, 0.34], { line: false });
  const arms = k.part('arms', [0, 1.35, 0]);
  for (const s of [-1, 1]) { arms.bar('darkwood', [s * 0.42, 0, 0], [s * 0.92, 0.32, 0.1], 0.03); arms.bar('darkwood', [s * 0.76, 0.21, 0.07], [s * 0.82, 0.42, 0.1], 0.02); }
  const scarf = k.part('scarf', [0, 1.55, 0]);
  scarf.ring('berry', [0.3, 0.085], [0, -0.02, 0]);
  scarf.box('berry', [0.16, 0.36, 0.07], [0.16, -0.36, 0.44], { round: 0.03, tilt: [-10, 0, 8] });
  for (const y of [1.08, 1.3]) scarf.ball('ink', [0.09, 0.09, 0.05], [0, y - 1.55 - 0.03, 0.44], { line: false });
  // 和 Liren 同款的帽子
  const cap = k.part('hat', [0, 2.06, 0]);
  cap.ball(hat, [0.86, 0.46, 0.84], [0, 0, -0.03], { warp: ([x, y, z]) => (y < 0 ? [x * 0.9, 0, z * 0.9] : [x, y, z]) });
  cap.ball(hat, [0.56, 0.06, 0.42], [0, 0.21, 0.34]);
  cap.ball('white', [0.1, 0.06, 0.1], [0, 0.43, -0.03]);
  // 之前堆好的，缩小站在旁边
  for (let i = 0; i < 3; i++) {
    const m = k.part(`old${i}`, [[1.1, 0, 0.55], [1.02, 0, -0.3], [-1.1, 0, -0.3]][i]);
    m.ball(SNOW, [0.42, 0.36, 0.42], [0, 0, 0]); m.ball(SNOW, [0.28, 0.26, 0.28], [0, 0.29, 0]);
    m.ball(hat, [0.27, 0.14, 0.27], [0, 0.45, 0]);
    m.tube('orange', [0.025, 0.004, 0.1], [0, 0.4, 0.13], { tilt: [84, 0, 0], round: 0.003 });
    for (const s of [-1, 1]) m.ball('ink', [0.035, 0.04, 0.02], [s * 0.055, 0.42, 0.125], { line: false });
  }
  k.part('ball', [0, 0, 0]).ball(SNOW, [0.3, 0.3, 0.3], [0, -0.15, 0]);
}

export function buildSnowman(hat, still) {
  const k = new Kit();
  const board = { now: 0 };
  draw(k, hat, board);
  const view = toObject(k);
  const { parts } = view;
  const flights = [];
  let shown = 0; // 画面上的数字，慢慢追上
  let bump = 0;
  parts.ball.visible = false;
  return {
    view, top: 2.6,
    throw() { if (!still) flights.push(0); },
    step(dt, t, total) {
      if (!shown || Math.abs(total - shown) > 30 || still) shown = total; else shown += (total - shown) * Math.min(1, dt * 4);
      if (Math.abs(total - shown) < 0.02) shown = total;
      const { now, done } = progress(Math.round(shown * 50) / 50);
      const count = progress(total).now;
      if (count !== board.now) { board.now = count; view.redraw(); }
      const size = grown(now);
      bump = Math.max(0, bump - dt * 3);
      const wob = 1 + Math.sin(bump * 9) * bump * 0.06;
      ['base', 'belly', 'top'].forEach((id, i) => { parts[id].visible = size[i] > 0; const s = Math.max(0.12, size[i] ** 0.6); parts[id].scale.set(s * wob, s / wob, s * wob); });
      // 下面还没长完，上面就先放低
      parts.belly.position.y = 0.9 * Math.max(0.12, size[0] ** 0.6);
      for (const [id, from] of [['face', 90], ['arms', 94], ['scarf', 97], ['hat', FULL]]) parts[id].visible = now >= from;
      parts.arms.rotation.z = Math.sin(t * 1.6) * 0.05;
      const old = done - (now === FULL ? 1 : 0);
      for (let i = 0; i < 3; i++) parts[`old${i}`].visible = old > i;
      // 飞过来的雪球
      if (flights.length) {
        const u = (flights[0] += dt / 0.55);
        parts.ball.visible = u < 1;
        parts.ball.position.set(3.4 * (1 - u), 0.9 + Math.sin(u * Math.PI) * 1.5, 3.4 * (1 - u));
        if (u >= 1) { flights.shift(); bump = 1; }
        if (flights.length > 3) flights.length = 3;
      } else parts.ball.visible = false;
    },
  };
}
