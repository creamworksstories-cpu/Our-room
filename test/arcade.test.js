import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, step, LANES, LIVES, period, warning, danger, titleOf, mostIn } from '../site/dodge.js';
import { createScores, rank, weekOf, cleanName } from '../site/scores.js';

const seeded = (n) => () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
// 会玩的人：红灯亮后隔 react 秒，往最近的安全格跑
function play(seed, react, limit = 600) {
  const g = newGame(seeded(seed));
  let seenAt = 0;
  while (!g.over && g.t < limit) {
    if (!g.hot) seenAt = g.t;
    let input = 0;
    if (g.hot && g.t - seenAt >= react) {
      const safe = Array.from({ length: LANES }, (_, i) => i).filter((i) => !g.hot.includes(i)).sort((a, b) => Math.abs(a + 0.5 - g.x) - Math.abs(b + 0.5 - g.x))[0];
      if (Math.floor(g.x) !== safe) input = Math.sign(safe + 0.5 - g.x);
    }
    step(g, input, 1 / 60);
    g.events.length = 0;
  }
  return g;
}

test('躲电击：反应快就一定躲得开，站着不动很快烧焦', () => {
  for (let s = 1; s <= 25; s++) {
    const g = play(s, 0.1, 180);
    assert.ok(g.burns <= 1, `第 ${s} 局反应很快还被电 ${g.burns} 次`);
  }
  const lazy = Array.from({ length: 25 }, (_, i) => play(i + 1, 99));
  for (const g of lazy) { assert.equal(g.burns, LIVES); assert.ok(g.t < 60, `站着不动撑了 ${g.t} 秒`); }
});

test('躲电击：越来越快，永远留一格安全', () => {
  for (let n = 1; n < 80; n++) {
    assert.ok(period(n) <= period(n - 1) && warning(n) <= warning(n - 1) && danger(n) >= danger(n - 1));
    assert.ok(danger(n) < LANES && warning(n) < period(n));
  }
});

test('躲电击：分数不会超过上限，称号跟着分数走', () => {
  for (let s = 1; s <= 25; s++) { const g = play(s, 0.1, 180); assert.ok(g.score <= mostIn(g.t), `${g.score} > ${mostIn(g.t)}`); }
  assert.equal(titleOf(0), '三分熟');
  assert.equal(titleOf(5000), '电不死的阿桄');
});

test('躲电击：蜂蜜挡一次，连续躲过 5 次分数两倍', () => {
  const g = newGame(seeded(3));
  Object.assign(g, { shield: true, hot: [2], x: 2.5, t: 5, next: 5, second: 5, dropAt: 99 });
  step(g, 0, 0.001);
  assert.deepEqual([g.burns, g.shield, g.score], [0, false, 0]);
  Object.assign(g, { streak: 5, hot: [0], next: g.t });
  step(g, 0, 0.001);
  assert.equal(g.score, 20);
});

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
// 假的数据库
function fake() {
  const db = {};
  let down = false;
  return {
    db, off(v) { down = v; },
    async fetch(url, o) {
      if (down) throw new Error('断网');
      const where = new URL(url).pathname.slice(1).replace('.json', '');
      db[where] ??= {};
      if (o?.method === 'POST') { const row = JSON.parse(o.body); assert.deepEqual(row.t, { '.sv': 'timestamp' }); db[where][Object.keys(db[where]).length] = { ...row, t: Object.keys(db[where]).length }; }
      return { ok: true, json: async () => db[where] };
    },
  };
}

test('排行榜：每人只留最高分，同分先到的在前', () => {
  const row = (p, s, t) => ({ p, n: p, s, t });
  assert.deepEqual(rank([row('a', 5, 1), row('b', 9, 2), row('a', 9, 3), row('c', 1, 1), null, { p: 'x', n: 'x', s: 'NaN' }]).map((r) => r.p), ['b', 'a', 'c']);
  assert.equal(rank(Array.from({ length: 30 }, (_, i) => row(`p${i}`, i, 0))).length, 10);
});

test('排行榜：大家看到同一个榜，断网先记着，之后补传', async () => {
  const server = fake();
  const open = () => createScores({ url: 'https://x.test/', store: memory(), fetch: server.fetch });
  const [a, b] = [open(), open()];
  assert.equal(await a.submit('dodge', { s: 50, d: 20 }, { name: '阿桄', face: 'aguang' }), true);
  server.off(true);
  assert.equal(await b.submit('dodge', { s: 80, d: 30 }, { name: 'Yuki', face: 'friend' }), false);
  assert.equal((await b.top('dodge')).live, false);
  server.off(false);
  assert.equal(await b.flush(), true);
  await b.submit('dodge', { s: 10, d: 5 }, { name: 'Yuki', face: 'friend' }); // 比较低，不会再传
  for (const which of ['all', 'week']) {
    const { rows, live } = await a.top('dodge', which);
    assert.equal(live, true);
    assert.deepEqual(rows.map((r) => [r.n, r.s]), [['Yuki', 80], ['阿桄', 50]]);
  }
  assert.equal(Object.keys(server.db['dodge/all']).length, 2);
});

test('排行榜：没接数据库就记在自己的设备里，每周一重新算', async () => {
  let t = Date.parse('2026-12-27T23:59:00+08:00'); // 周日晚上
  const s = createScores({ url: '', store: memory(), fetch: () => assert.fail('不该连线'), now: () => t });
  await s.submit('dodge', { s: 30, d: 9 }, { name: 'Liren', face: 'owner' });
  assert.equal((await s.top('dodge', 'week')).rows[0].s, 30);
  t += 2 * 60e3;
  assert.equal(weekOf(t), weekOf(t - 2 * 60e3) + 1);
  assert.equal((await s.top('dodge', 'week')).rows.length, 0);
  assert.equal((await s.top('dodge', 'all')).rows[0].s, 30);
  assert.equal(cleanName('  一二三四五六七八九 '), '一二三四五六七八');
});

test('排行榜：选了自己的小人就不用写名字，换手机也算同一个人；访客才用昵称', async () => {
  const server = fake();
  const open = () => createScores({ url: 'https://x.test', store: memory(), fetch: server.fetch });
  const [phone, computer, guest] = [open(), open(), open()];
  await phone.submit('dodge', { s: 40, d: 20 }, { name: '', face: 'owner' });
  await computer.submit('dodge', { s: 70, d: 30 }, { name: '随便', face: 'owner' });
  await guest.submit('dodge', { s: 50, d: 20 }, { name: '路人', face: 'none' });
  assert.deepEqual((await phone.top('dodge')).rows.map((r) => [r.n, r.s]), [['Liren', 70], ['路人', 50]]);
});
