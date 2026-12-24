// 排行榜：每个人只算最高分，分「本周」和「历史最高」。
// 接了数据库就是大家同一个榜；没接、或断网，就先记在这台设备里，下次再补传。
import { SCORES_URL } from './scores-config.js';

const HOUR = 3600e3;
const WEEK = 168 * HOUR;
const MONDAY = 4 * 24 * HOUR - 8 * HOUR; // 每周一凌晨（马来西亚、新加坡、台湾时间）重新算
export const weekOf = (t) => Math.floor((t - MONDAY) / WEEK);
export const FACES = ['aguang', 'friend', 'owner', 'none'];
// 选了自己的小人就用小人的名字，不用再填；none 是访客，才要自己写昵称
export const NAMES = { aguang: '阿桄', friend: 'Yuki', owner: 'Liren' };
export const whoIs = (r) => (NAMES[r.f] ? r.f : r.p); // 住在这里的人换手机玩也算同一个
export const nameOf = (r) => NAMES[r.f] ?? r.n;
export const cleanName = (s) => [...String(s ?? '').replace(/[\s\p{C}]+/gu, ' ').trim()].slice(0, 8).join('');

// 一人只留最高的一笔；同分先打到的在前面
export function rank(rows, size = 10) {
  const best = new Map();
  for (const r of rows) {
    if (!r || typeof r.n !== 'string' || !Number.isInteger(r.s) || !r.p) continue;
    const old = best.get(whoIs(r));
    if (!old || r.s > old.s || (r.s === old.s && r.t < old.t)) best.set(whoIs(r), r);
  }
  return [...best.values()].sort((a, b) => b.s - a.s || a.t - b.t).slice(0, size);
}

export function createScores({ url = SCORES_URL, store, fetch: get, now = Date.now, id = () => Math.random().toString(36).slice(2, 12).padEnd(10, '0') } = {}) {
  const root = url.replace(/\/+$/, '');
  const read = () => { try { return JSON.parse(store?.getItem('arcade')) ?? {}; } catch { return {}; } };
  const mine = { best: {}, ...read() };
  mine.id ??= id();
  const save = () => { try { store?.setItem('arcade', JSON.stringify(mine)); } catch { /* 浏览器不给存就算了 */ } };
  save();
  const places = (game, t) => [`${game}/all`, `${game}/w${weekOf(t)}`];

  async function send(where, row) {
    const body = JSON.stringify({ p: mine.id, n: row.n, f: row.f, s: row.s, d: row.d, t: { '.sv': 'timestamp' } });
    const r = await get(`${root}/${where}.json`, { method: 'POST', body });
    if (!r.ok) throw new Error(`scores ${r.status}`);
  }
  // 还没传上去的，一笔一笔补传
  async function flush() {
    if (!root) return false;
    let ok = true;
    for (const [where, row] of Object.entries(mine.best)) {
      if (row.sent || !row.n) continue;
      try { await send(where, row); row.sent = true; } catch { ok = false; }
    }
    save();
    return ok;
  }

  return {
    shared: !!root,
    me: () => ({ name: mine.name ?? '', face: mine.face ?? 'none', id: mine.id }),
    best: (game) => mine.best[`${game}/all`]?.s ?? 0,
    // 打完一局：s 分数，d 秒数。回传有没有传上去
    async submit(game, { s, d }, { name, face }) {
      mine.face = FACES.includes(face) ? face : 'none';
      if (mine.face === 'none') mine.name = cleanName(name);
      const n = NAMES[mine.face] ?? mine.name;
      const t = now();
      for (const where of places(game, t)) {
        if (s > (mine.best[where]?.s ?? 0)) mine.best[where] = { s, d: Math.round(d), n, f: mine.face, t };
      }
      for (const where of Object.keys(mine.best)) if (/\/w\d+$/.test(where) && where !== places(game, t)[1] && where.startsWith(`${game}/`)) delete mine.best[where]; // 上周的不用留
      save();
      return flush();
    },
    flush,
    // which：'week' 或 'all'。回传 { rows, live }，live 是不是大家的榜
    async top(game, which = 'all') {
      const where = places(game, now())[which === 'week' ? 1 : 0];
      const own = mine.best[where] ? [{ ...mine.best[where], p: mine.id }] : [];
      if (!root) return { rows: rank(own), live: false };
      try {
        const r = await get(`${root}/${where}.json?orderBy="s"&limitToLast=100`);
        if (!r.ok) throw new Error(`scores ${r.status}`);
        return { rows: rank([...Object.values((await r.json()) ?? {}), ...own]), live: true };
      } catch { return { rows: rank(own), live: false, offline: true }; }
    },
  };
}

// 街机的屏幕要知道现在谁是第一名
export const champion = { row: null };
