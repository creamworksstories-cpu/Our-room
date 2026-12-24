// 读 room/ 里有什么，加上 Git 记录里「谁、什么时候」，整理成网站要用的清单。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ID = /^[a-z0-9][a-z0-9-]*$/;

// 客厅，加上 room/ 里每个有 room.js 的文件夹（地下室、盟主厅……）。人、花样和颜色大家共用
export const FLOORS = ['room', ...readdirSync(join(ROOT, 'room')).sort().filter((d) => existsSync(join(ROOT, 'room', d, 'room.js'))).map((d) => `room/${d}`)];
export const floorId = (dir) => dir.split('/').at(-1);

export function files(kind, floor = 'room') {
  const dir = join(ROOT, floor, kind);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => ({ id: f.slice(0, -3), file: `${floor}/${kind}/${f}`, okName: ID.test(f.slice(0, -3)) }));
}

const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 10);
export const load = async (file) => {
  const path = join(ROOT, file);
  return (await import(`${pathToFileURL(path)}?v=${hash(readFileSync(path))}`)).default;
};

export const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 });

// 每个文件是谁加的、谁最后改的，以及最近的改动
function history() {
  const byFile = new Map();
  const commits = [];
  let raw = '';
  try {
    if (git('rev-parse', '--show-prefix').trim()) return { byFile, commits }; // 外层文件夹的仓库不算
    raw = git('log', '--no-merges', '--format=%x01%an%x1f%aI%x1f%s', '--name-status', '-M', '--', 'room');
  } catch { return { byFile, commits }; }
  const alias = new Map(); // 改过名的文件：旧名 → 现在的名字
  for (const block of raw.split('\x01').slice(1)) {
    const [head, ...rest] = block.split('\n');
    const [who, when, what] = head.split('\x1f');
    const quiet = what.startsWith('悄悄'); // 想给大家惊喜的改动，网站上不提
    if (!quiet) commits.push({ who, when, what });
    for (const l of rest) {
      const [status, a, b] = l.split('\t');
      if (!a) continue;
      const now = alias.get(b ?? a) ?? b ?? a;
      if (b) alias.set(a, now);
      if (quiet) continue;
      const f = byFile.get(now) ?? {};
      f.changed ??= { who, when };
      if (status === 'A') f.added ??= { who, when };
      byFile.set(now, f);
    }
  }
  return { byFile, commits };
}

export async function manifest({ local = false } = {}) {
  const { byFile, commits } = history();
  const people = files('people');
  const names = new Map();
  const owners = new Map();
  for (const p of people) {
    const def = await load(p.file).catch(() => null);
    for (const g of def?.git ?? []) { names.set(String(g).toLowerCase(), def.name); owners.set(String(g).toLowerCase(), p.id); }
  }
  // 自己电脑上的预览才知道是谁在看，打包上线的清单里没有这个
  let me;
  if (local) try { me = owners.get(git('config', 'user.name').trim().toLowerCase()); } catch { /* 没设定名字就算了 */ }
  const who = (x) => x && { who: names.get(x.who.toLowerCase()) ?? x.who, when: x.when };
  const floors = FLOORS.map((dir) => ({
    id: floorId(dir),
    file: `${dir}/room.js`,
    things: files('things', dir).map(({ id, file }) => ({ id, file, added: who(byFile.get(file)?.added), changed: who(byFile.get(file)?.changed) })),
    guests: files('guests', dir).map(({ id, file }) => ({ id, file })),
  }));
  const all = [...floors.flatMap((f) => [...f.things, ...f.guests]), ...people, ...files('patterns')].map((f) => f.file).concat(FLOORS.map((floor) => `${floor}/room.js`), 'room/palette.js', ...readdirSync(join(ROOT, 'site')).sort().map((f) => `site/${f}`));
  return {
    rev: hash(all.map((f) => f + hash(readFileSync(join(ROOT, f)))).join() + JSON.stringify(commits[0] ?? '')),
    local,
    ...(me && { me }),
    floors,
    people: people.map(({ id, file }) => ({ id, file })),
    patterns: files('patterns').map(({ id, file }) => ({ id, file })),
    changes: commits.slice(0, 40).map((c) => ({ ...who(c), what: c.what })),
  };
}
