// 上线前的检查：每样东西能不能画出来、有没有超出自己写的尺寸、有没有重叠。
import { fileURLToPath } from 'node:url';
import { Kit, hex } from '../site/kit.js';
import { placeAll, problems, walkMap, nearestFree, route, seatsOf, jobsOf, cellAt, inRoom } from '../site/layout.js';
import { OPTIONS, buildPerson } from '../site/person.js';
import { readSong } from '../site/music.js';
import { FLOORS, files, floorId, load } from './scan.mjs';

const MAX_POINTS = 20000;
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const nums = (v, n) => Array.isArray(v) && v.length === n && v.every(num);

// 假画布：什么都接受，用来试跑 draw
const fakeCanvas = () => {
  const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 10 : k === 'width' ? 10 : any), apply: () => any, set: () => true });
  return any;
};
const xyz = () => ({ x: 0, y: 0, z: 0, set() {}, setScalar() {} });
const fakePart = () => ({ position: xyz(), rotation: xyz(), scale: xyz(), visible: true, userData: {} });
const ACTS = ['laugh', 'wave', 'stab', 'ouch']; // 聊天时可以做的动作
const short = (s) => typeof s === 'string' && s && [...s].length <= 24;

export function tryBuild(def) {
  const k = new Kit();
  def.build(k);
  const parts = {};
  (function walk(kit) {
    for (const p of kit.pictures) {
      if (!nums(p.size, 2)) throw new Error('picture 的 size 要写成 [宽, 高]');
      for (const night of [false, true]) for (const real of [false, true]) p.draw(fakeCanvas(), p.size[0] * 100, p.size[1] * 100, 1.5, night, real);
    }
    for (const [name, p] of Object.entries(kit.parts)) { parts[name] = fakePart(); walk(p); }
  })(k);
  for (const t of [0, 1.5, 100]) for (const since of [Infinity, 0.5, 3]) for (const real of [false, true]) def.live?.(parts, t, t > 1, since, undefined, real);
  return k;
}

// 小人会说的话、会聊的天，写错就报出来
export function checkTalk(def, ids) {
  for (const key of ['poked', 'hailed', 'says', 'recruiter']) if (def[key] !== undefined && !(Array.isArray(def[key]) && def[key].every(short))) throw new Error(`${key} 要写成 ['一句话', ...]，每句最多 24 个字`);
  if (def.chats !== undefined && !Array.isArray(def.chats)) throw new Error('chats 要写成 [{ who, lines }, ...]');
  for (const c of def.chats ?? []) {
    if (!ids.includes(c?.who)) throw new Error(`chats 的 who 没有「${c?.who}」这个人，要写 room/people/ 里的文件名`);
    checkLines('chats', c.lines);
  }
}
function checkLines(key, lines) {
  if (!Array.isArray(lines) || !lines.length) throw new Error(`${key} 的 lines 要写成 [{ me: 自己说的话 }, { them: 对方说的话 }, ...]`);
  for (const l of lines) {
    if (!short(l.me ?? l.them) || (l.me && l.them)) throw new Error(`${key} 每一句只写 me 或 them，最多 24 个字`);
    if (l.act !== undefined && !ACTS.includes(l.act)) throw new Error(`${key} 的 act 没有「${l.act}」，可以用：${ACTS.join('、')}`);
  }
}
// 来应征的人：一句打招呼的话，几场面试
export function checkGuest(def) {
  if (!short(def.hello)) throw new Error('要有 hello（冒出来时说的话），最多 24 个字');
  if (!Array.isArray(def.interviews) || !def.interviews.length) throw new Error('要有 interviews，写成 [{ hired: true, lines: [{ me }, { them }] }, ...]');
  for (const v of def.interviews) checkLines('interviews', v?.lines);
}

// 幻觉植入机：谁在做梦、谁植入的、说的话，还有做梦的人戴上头盔画不画得出来
async function checkDream({ dream, work }) {
  const people = files('people');
  for (const key of ['who', 'by']) if (!people.some((p) => p.id === dream[key])) throw new Error(`dream.${key} 没有「${dream[key]}」这个人，要写 room/people/ 里的文件名`);
  if (!work?.length) throw new Error('有 dream 就要写 work，植入幻觉的人才有地方站');
  if (!nums(dream.at, 3)) throw new Error('dream.at 要写成 [左右, 高, 前后]');
  for (const key of ['first', 'real', 'again']) if (!(num(dream[key]) && dream[key] >= 5)) throw new Error(`dream.${key} 是几秒后切换，至少 5 秒`);
  for (const key of ['reveal', 'says', 'ouch']) if (!(Array.isArray(dream[key]) && dream[key].length && dream[key].every(short))) throw new Error(`dream.${key} 要写成 ['一句话', ...]，每句最多 24 个字`);
  if (!short(dream.captions?.real) || !short(dream.captions?.dream)) throw new Error('dream.captions 要写 real 和 dream 两句，每句最多 24 个字');
  const def = await load(people.find((p) => p.id === dream.who).file);
  buildPerson({ ...def, wear(h) { def.wear?.(h); dream.wear?.(h); } });
}

// 一个人的一种样子：外观选得对不对、话有没有太长、画不画得出来
function checkLook(one, ids) {
  for (const [key, opts] of Object.entries(OPTIONS)) {
    const v = one.look?.[key];
    if (v !== undefined && !Object.hasOwn(opts, v)) throw new Error(`look.${key} 没有「${v}」，可以用：${Object.keys(opts).join('、')}`);
  }
  for (const [key, v] of Object.entries(one.look ?? {})) if (/color$|skin/i.test(key)) hex(v);
  if ([one.laugh ?? '', one.salute?.line ?? ''].some((s) => [...String(s)].length > 24)) throw new Error('laugh 和 salute 的话最多 24 个字');
  const k = buildPerson(one);
  const n = k.count();
  if (n > MAX_POINTS) throw new Error(`小人太复杂了（${n} 个点，上限 ${MAX_POINTS}）`);
  checkTalk(one, ids);
  tryLive(one, k);
  if (one.at && !nums(one.at, 2)) throw new Error('at 要写成 [数字, 数字]');
  if (one.tall !== undefined && !num(one.tall)) throw new Error('tall 是说的话显示在多高，写数字');
}

// 会动的配件：每种动作都试跑一次
function tryLive(def, kit) {
  if (!def.live) return;
  const parts = {};
  (function walk(k) { for (const [name, p] of Object.entries(k.parts)) { parts[name] = fakePart(); walk(p); } })(kit);
  for (const act of ['idle', 'walk', 'sit', 'talk', 'work', ...ACTS]) for (const t of [0, 1.5, 100]) def.live(parts, t, act, 0.016);
}

export async function check() {
  const bad = [];
  const warn = [];
  const say = (file, msg) => bad.push(`${file}：${msg}`);
  const out = { bad, warn, floors: [], things: [], people: [], guests: [] };
  for (const dir of FLOORS) {
    const file = `${dir}/room.js`;
    const room = await load(file).catch((e) => { say(file, `打不开，${e.message}`); return null; });
    if (!room) continue;
    if (!nums(room.size, 2) || room.size.some((n) => n < 4 || n > 30) || !num(room.height)) say(file, 'size 要写成 [宽, 深]，每边 4 到 30 格，height 是数字');
    else out.floors.push({ dir, file, room, placed: [], things: [] });
  }
  if (bad.length) return out;

  const patterns = new Map();
  for (const { id, file } of files('patterns')) {
    try {
      const p = await load(file);
      if (!p?.name || !['floor', 'wall'].includes(p.for)) throw new Error("要有 name，for 写 'floor' 或 'wall'");
      p.draw(fakeCanvas(), 100, p.for === 'wall' ? 400 : 1, 1);
      patterns.set(id, p.for);
    } catch (e) { say(file, e.message); }
  }
  for (const { room, file } of out.floors) {
    const need = [['floor', room.floor], ...(room.areas ?? []).map((a) => ['floor', a.pattern]), ['wall', room.walls?.left], ['wall', room.walls?.right]];
    for (const [kind, id] of need) if (patterns.get(id) !== kind) say(file, `没有「${id}」这种${kind === 'floor' ? '地板' : '墙纸'}`);
  }

  let total = 0;
  for (const [floor, { id, file, okName }] of out.floors.flatMap((floor) => files('things', floor.dir).map((f) => [floor, f]))) {
    if (!okName) say(file, '文件名只能用小写英文、数字和 -');
    try {
      const def = await load(file);
      if (!def?.name) throw new Error('要有 name（中文名字）');
      if (!nums(def.size, 3) || def.size.some((n) => n <= 0)) throw new Error(def.wall ? 'size 要写成 [宽, 高, 突出墙面]' : 'size 要写成 [宽, 深, 高]');
      for (const s of [def, ...(def.more ?? [])]) if (!nums(s.at, 2)) throw new Error('at 要写成 [数字, 数字]');
      for (const s of def.seats ?? []) if (!nums(s, 3)) throw new Error('seats 每个位置要写成 [左右, 高, 前后]');
      for (const s of def.work ?? []) if (!nums(s, 2)) throw new Error('work 每个位置要写成 [左右, 前后]');
      if (def.wall && !['left', 'right'].includes(def.wall)) throw new Error("wall 写 'left' 或 'right'");
      if (typeof def.build !== 'function') throw new Error('要有 build(k)');
      if (def.music !== undefined && !Array.isArray(def.music)) throw new Error('music 要写成 [一首歌, ...]');
      def.music?.forEach(readSong);
      if (def.stairs !== undefined && def.stairs !== true && !FLOORS.some((d) => floorId(d) === def.stairs)) throw new Error(`stairs 没有「${def.stairs}」这个房间，可以写 true 或 ${FLOORS.map(floorId).join('、')}`);
      if (def.tap !== undefined) { const r = typeof def.tap === 'function' && def.tap(1, false); if (!r || typeof r.note !== 'string' || (r.gather && !(Array.isArray(r.gather.lines) && r.gather.lines.every(short)))) throw new Error("tap 要写成 tap(t) { return { note: '卡片上的话' } }"); }
      if (def.play !== undefined && def.play !== 'dodge') throw new Error('play 是点了要打开的小游戏，现在只有 dodge');
      if (def.sulk !== undefined && !(Array.isArray(def.sulk) && def.sulk.length && def.sulk.every(short))) throw new Error("sulk 要写成 ['一句话', ...]，每句最多 24 个字");
      if (def.cheer !== undefined && !(Array.isArray(def.cheer) && def.cheer.length && def.cheer.every(short))) throw new Error("cheer 要写成 ['一句话', ...]，每句最多 24 个字");
      if (def.stand !== undefined && !nums(def.stand, 2)) throw new Error('stand 要写成 [左右, 前后]');
      if ([...(def.call ?? '')].length > 24) throw new Error('call 最多 24 个字');
      if (def.cage) {
        if (!files('people').some((p) => p.id === def.cage.who)) throw new Error(`cage.who 没有「${def.cage.who}」这个人，要写 room/people/ 里的文件名`);
        if (def.cage.zap !== undefined && !(num(def.cage.zap) && def.cage.zap >= 3)) throw new Error('cage.zap 是几秒电一次，至少 3 秒');
        if (def.cage.burns !== undefined && !(Number.isInteger(def.cage.burns) && def.cage.burns > 0)) throw new Error('cage.burns 是电几次烧焦，写 1 以上的整数');
        if (def.cage.at !== undefined && !nums(def.cage.at, 3)) throw new Error('cage.at 要写成 [左右, 高, 前后]');
        if ([def.cage.says ?? [], def.cage.ouch ?? [], def.cage.zapped ?? [], def.cage.charred ?? [], def.cage.revived ?? []].flat().some((s) => [...String(s)].length > 24)) throw new Error('cage 里的话每句最多 24 个字');
      }
      if (def.dream) await checkDream(def);
      const k = tryBuild(def);
      const n = k.count();
      total += n * (1 + (def.more?.length ?? 0));
      if (!n && !k.pictures.length) throw new Error('build 里什么都没画');
      if (n > MAX_POINTS) throw new Error(`太复杂了（${n} 个点，上限 ${MAX_POINTS}），少用一些圆形`);
      const b = k.bounds();
      if (![...b.min, ...b.max].every(Number.isFinite)) throw new Error('形状里有算不出来的数字');
      const [w, s1, s2] = def.size;
      const [h, d] = def.wall ? [s1, s2] : [s2, s1];
      const zMin = def.wall ? 0 : -d / 2;
      const zMax = def.wall ? d : d / 2;
      const over = [];
      const T = 0.03;
      if (b.min[0] < -w / 2 - T || b.max[0] > w / 2 + T) over.push(`左右画到 ${b.min[0].toFixed(2)} ~ ${b.max[0].toFixed(2)}，应在 ±${w / 2} 内`);
      if (b.min[2] < zMin - T || b.max[2] > zMax + T) over.push(`前后画到 ${b.min[2].toFixed(2)} ~ ${b.max[2].toFixed(2)}，应在 ${zMin} ~ ${zMax} 内`);
      if (b.min[1] < -T || b.max[1] > h + T) over.push(`上下画到 ${b.min[1].toFixed(2)} ~ ${b.max[1].toFixed(2)}，应在 0 ~ ${h} 内`);
      if (over.length) throw new Error(`画出来的样子超出 size：${over.join('；')}`);
      floor.things.push({ id, def });
      out.things.push({ id, def });
    } catch (e) { say(file, e.message); }
  }
  if (total > 500000) warn.push(`房间里的东西加起来很复杂了（${total} 个点），旧手机可能会卡`);

  for (const floor of out.floors) {
    floor.placed = placeAll(floor.things);
    bad.push(...problems(floor.placed, floor.room));
    for (const p of floor.placed) if (p.def.resets && !floor.things.some((q) => q.id === p.def.resets && q.def.cage)) bad.push(`${p.def.name}（${p.key}）的 resets 要写同一层里关着人的东西，没有「${p.def.resets}」`);
    floor.map = walkMap(floor.placed, floor.room);
  }

  for (const { id, file, okName } of files('people')) {
    if (!okName) say(file, '文件名只能用小写英文、数字和 -');
    try {
      const def = await load(file);
      if (!def?.name) throw new Error('要有 name');
      if (def.git !== undefined && !Array.isArray(def.git)) throw new Error("git 要写成 ['名字']");
      if ((def.git ?? []).some((g) => String(g).includes('@'))) throw new Error('git 里不要写邮箱，仓库是公开的，写 Git 名字就好');
      const ids = files('people').map((p) => p.id);
      for (const one of FLOORS.map((dir) => inRoom(def, floorId(dir))).filter(Boolean)) checkLook(one, ids); // 每个房间里的样子
      out.people.push({ id, def });
    } catch (e) { say(file, e.message); }
  }
  for (const { id, file, okName } of FLOORS.flatMap((dir) => files('guests', dir))) {
    if (!okName) say(file, '文件名只能用小写英文、数字和 -');
    try {
      const def = await load(file);
      if (!def?.name) throw new Error('要有 name');
      checkGuest(def);
      checkLook(def, []);
      out.guests.push({ id, def });
    } catch (e) { say(file, e.message); }
  }

  for (const { dir, room, placed, map } of out.floors) {
    const start = nearestFree(map, room.size[0] / 2, room.size[1] / 2);
    if (start < 0) { bad.push(`${room.name}塞满了，小人没有地方站`); continue; }
    for (const s of seatsOf(placed)) if (!route(map, start, nearestFree(map, s.x, s.y))) warn.push(`小人走不到座位 ${s.key}，旁边被堵住了`);
    for (const j of jobsOf(placed)) if (map.block[cellAt(map, j.x, j.y)] || !route(map, start, cellAt(map, j.x, j.y))) warn.push(`小人走不到 ${j.of} 做事的位置，那里有东西挡着`);
    for (const { id, def } of out.people) {
      const at = inRoom(def, floorId(dir))?.at;
      if (at && map.block[cellAt(map, ...at)]) warn.push(`${def.name}（${id}）一开始站的地方有东西，会自动挪到旁边`);
    }
  }
  return out;
}

export function report({ bad, warn, things, people, guests }) {
  for (const w of warn) console.log(`提醒：${w}`);
  if (bad.length) {
    console.log(`\n有 ${bad.length} 个问题要先改好：`);
    for (const b of bad) console.log(`- ${b}`);
    return false;
  }
  console.log(`检查通过：${things.length} 样东西，${people.length} 个人${guests.length ? `，${guests.length} 位来应征的` : ''}。`);
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(report(await check()) ? 0 : 1);
