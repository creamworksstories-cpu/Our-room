import test from 'node:test';
import assert from 'node:assert/strict';
import { Kit, shapes } from '../site/kit.js';
import { placeAll, problems, walkMap, route, cellAt, nearestFree, seatsOf, jobsOf, cageOf, resetOf, shock, fry, inRoom, dreamOf, LURK, lurkDay, lurkSpot } from '../site/layout.js';
import { check, checkGuest, checkTalk, tryBuild } from '../tools/check.mjs';
import { readTune, readSong } from '../site/music.js';
import { files, load, manifest } from '../tools/scan.mjs';
import { visit, greeting } from '../site/greet.js';

const room = { size: [10, 10], height: 4, door: { wall: 'left', at: 7.6 } };
const thing = (id, def) => ({ id, def: { name: id, build() {}, ...def } });
const issues = (...t) => problems(placeAll(t), room);

test('每个房间都没有问题', async () => {
  const r = await check();
  assert.deepEqual(r.bad, []);
  assert.deepEqual(r.floors.map((f) => f.dir), ['room', 'room/basement', 'room/hall']);
  for (const f of r.floors) assert.ok(f.placed.length > 0, f.dir);
});

test('重叠会被发现，刚好贴着不算', () => {
  const a = thing('a', { at: [1, 1], size: [2, 1, 1] });
  assert.equal(issues(a, thing('b', { at: [2.5, 1.5], size: [1, 1, 1] })).length, 1);
  assert.deepEqual(issues(a, thing('b', { at: [3, 1], size: [1, 1, 1] })), []);
});

test('转 90 度后宽和深对调', () => {
  const [p] = placeAll([thing('a', { at: [0, 0], size: [2, 1, 3], turn: 1 })]);
  assert.ok(Math.abs(p.rect.x1 - 1) < 1e-9 && Math.abs(p.rect.y1 - 2) < 1e-9);
});

test('放到房间外、挡门、墙上重叠都会被发现', () => {
  assert.match(issues(thing('a', { at: [9.5, 0], size: [1, 1, 1] }))[0], /外面/);
  assert.match(issues(thing('a', { wall: 'left', at: [8, 1], size: [1, 1, 0.1] }))[0], /门/);
  assert.match(issues(thing('a', { wall: 'right', at: [1, 1], size: [2, 1, 0.1] }), thing('b', { wall: 'right', at: [2, 1.5], size: [2, 1, 0.1] }))[0], /重叠/);
  assert.deepEqual(issues(thing('a', { wall: 'right', at: [1, 1], size: [2, 1, 0.1] }), thing('b', { wall: 'left', at: [1, 1], size: [2, 1, 0.1] })), []);
});

test('桌上的东西跟着桌子走，也跟着转', () => {
  const cup = thing('cup', { on: 'table', at: [0.5, 0], size: [0.2, 0.2, 0.2] });
  const at = (table) => placeAll([thing('table', { size: [2, 1, 0.7], top: 0.7, ...table }), cup]).find((p) => p.id === 'cup');
  const a = at({ at: [2, 2] });
  assert.deepEqual([a.x, a.y, a.z], [3.5, 2.5, 0.7]);
  const b = at({ at: [2, 2], turn: 1 });
  assert.ok(Math.abs(b.x - 2.5) < 1e-9 && Math.abs(b.y - 2.5) < 1e-9);
});

test('放在不存在的东西上，或互相叠，会说清楚而不是卡死', () => {
  assert.match(issues(thing('a', { on: 'nope', at: [0, 0], size: [1, 1, 1] }))[0], /没有这样东西/);
  assert.equal(issues(thing('a', { on: 'b', at: [0, 0], size: [1, 1, 1] }), thing('b', { on: 'a', at: [0, 0], size: [1, 1, 1] })).length, 2);
});

test('小人会绕路，被围住就走不到', () => {
  const wall = placeAll([thing('w', { at: [4, 0], size: [1, 9, 1] })]);
  const m = walkMap(wall, room);
  const path = route(m, cellAt(m, 2, 2), cellAt(m, 7, 2));
  assert.ok(Math.max(...path.map((p) => p[1])) > 9);
  const full = walkMap(placeAll([thing('w', { at: [4, 0], size: [1, 10, 1] })]), room);
  assert.equal(route(full, cellAt(full, 2, 2), cellAt(full, 7, 2)), null);
  assert.ok(nearestFree(m, 4.5, 4) >= 0);
});

test('座位上放了东西就不能坐', () => {
  const sofa = thing('sofa', { at: [3, 0], size: [2, 1, 1], top: 0.5, seats: [[-0.4, 0.5, 0], [0.4, 0.5, 0]] });
  const cat = thing('cat', { on: 'sofa', at: [0.4, 0], size: [0.5, 0.5, 0.5] });
  assert.equal(seatsOf(placeAll([sofa])).length, 2);
  assert.deepEqual(seatsOf(placeAll([sofa, cat])).map((s) => s.key), ['sofa:0']);
});

test('做事的位置跟着东西转，而且面向它', () => {
  const at = (turn) => jobsOf(placeAll([thing('lab', { at: [4, 4], size: [2, 2, 1], turn, work: [[0, 1.5]] })]))[0];
  const near = (a, b) => assert.ok(a.every((v, i) => Math.abs(v - b[i]) < 1e-9), `${a} 应该是 ${b}`);
  near([at(0).x, at(0).y], [5, 6.5]);
  near([at(1).x, at(1).y], [6.5, 5]);
  for (const j of [at(0), at(1)]) near([j.x + Math.sin(j.face) * 1.5, j.y + Math.cos(j.face) * 1.5], [5, 5]);
});

test('被关的人待在舱里，舱搬走或转身都跟着', () => {
  const tank = (more) => placeAll([thing('tank', { at: [4, 0], size: [2, 1, 2], cage: { who: 'ming', at: [0.5, 0.3, 0], face: 45 }, ...more })]);
  const a = cageOf(tank(), 'ming');
  assert.deepEqual([a.key, a.x, a.y, a.h], ['tank', 5.5, 0.5, 0.3]);
  const b = cageOf(tank({ turn: 1 }), 'ming');
  assert.ok(Math.abs(b.x - 4.5) < 1e-9 && Math.abs(b.y - 0.5) < 1e-9);
  assert.ok(Math.abs(b.face - a.face - Math.PI / 2) < 1e-9);
  assert.equal(cageOf(tank(), 'mei'), null);
});

test('每 5 秒电一次，一次 1.2 秒，骨头一次只闪两下', () => {
  const at = (t) => shock(t, 5);
  assert.equal(at(0), null);
  assert.equal(at(3.7), null);
  assert.ok(at(3.9) && at(4.95) && at(8.9) && !at(5.1));
  let flashes = 0;
  for (let t = 0, was = false; t < 5; t += 0.01) { const now = !!at(t)?.bones; if (now && !was) flashes++; was = now; }
  assert.equal(flashes, 2);
});

test('越电越黑，第三次烧焦就停住，等人复原', () => {
  const at = (t) => fry(t, 5, 3);
  assert.deepEqual(at(-0.5), { zap: null, burn: 0, done: false });
  assert.equal(at(2).burn, 0);
  assert.equal(at(6).burn, 1);
  assert.equal(at(11).burn, 2);
  let last = 0;
  for (let t = 0; t < 16; t += 0.05) { assert.ok(at(t).burn >= last - 1e-9 && at(t).burn <= 3); last = at(t).burn; }
  assert.ok(!at(14.9).done && at(15).done && at(500).done && !at(500).zap);
  const never = fry(123, 5);
  assert.deepEqual([never.burn, never.done], [0, false]);
});

test('复原按钮知道是谁的，也知道按的人站哪里', () => {
  const placed = placeAll([thing('tank', { at: [4, 0], size: [1, 1, 2], cage: { who: 'ming' } }), thing('btn', { at: [6, 1], size: [1, 1, 1], resets: 'tank', stand: [0, 1], call: '来了' })]);
  const b = resetOf(placed, 'tank');
  assert.deepEqual([b.key, b.x, b.y, b.call], ['btn', 6.5, 2.5, '来了']);
  assert.ok(Math.abs(Math.abs(b.face) - Math.PI) < 1e-9); // 面向按钮
  assert.equal(resetOf(placed, 'other'), null);
});

test('有人被植入幻觉：幻觉里照旧关着人，真相里做梦的人坐在机器上', () => {
  const placed = placeAll([
    thing('tank', { at: [4, 0], size: [1, 1, 2], cage: { who: 'ming' } }),
    thing('btn', { at: [6, 1], size: [1, 1, 1], resets: 'tank', stand: [0, 1], call: '来了' }),
    thing('machine', { at: [6, 6], size: [2, 2, 2], work: [[0, 1.5]], dream: { who: 'mei', by: 'ming', at: [0, 0.3, 0], hides: ['btn'] } }),
  ]);
  const d = dreamOf(placed);
  assert.equal(cageOf(d.imagined, 'ming').key, 'tank');
  assert.equal(cageOf(d.imagined, 'mei'), null);
  assert.equal(resetOf(d.imagined, 'tank').key, 'btn');
  assert.deepEqual(jobsOf(d.imagined), []); // 做梦的人不会去碰机器
  assert.equal(cageOf(d.truth, 'ming'), null);
  assert.equal(cageOf(d.truth, 'mei').sit, true);
  assert.equal(resetOf(d.truth, 'tank'), null);
  assert.equal(jobsOf(d.truth)[0].of, 'machine');
  assert.equal(dreamOf(placeAll([thing('cup', { at: [1, 1], size: [1, 1, 1] })])), null);
});

test('每种形状的尺寸和位置都对', () => {
  const size = (f) => { const k = new Kit(); f(k); const b = k.bounds(); return b.max.map((v, i) => +(v - b.min[i]).toFixed(3)); };
  assert.deepEqual(size((k) => k.box('berry', [1, 2, 3])), [1, 2, 3]);
  assert.deepEqual(size((k) => k.ball('berry', [1, 2, 3])), [1, 2, 3]);
  assert.deepEqual(size((k) => k.tube('berry', [0.5, 0.5, 2])), [1, 2, 1]);
  const k = new Kit();
  k.flat('mango', shapes.star(0.2), 0.05, [0, 1, 0]);
  k.bar('wood', [0, 0, 0], [0, 1, 0], 0.05);
  assert.equal(new Kit().box('berry', [1, 1, 1], [0, 0.5, 0]).bounds().min[1], 0.5);
  assert.throws(() => new Kit().box('nocolor', [1, 1, 1]), /没有/);
});

test('曲子的音高和拍子都对，写错会报出来', () => {
  const { notes, beats } = readTune('A4 -:2 F#5:.5 C4');
  assert.deepEqual(notes.map((n) => [n.beat, Math.round(n.hz * 10) / 10]), [[0, 440], [3, 740], [3.5, 261.6]]);
  assert.equal(beats, 4.5);
  assert.deepEqual(readSong({ beat: 0.5, tunes: ['A4 A4', 'A3:4'] }).long, 2);
  for (const wrong of ['H4', 'A', 'A4:0', '']) assert.throws(() => readTune(wrong), /看不懂音符/);
  assert.throws(() => readSong({ tunes: ['A4'] }), /music/);
  assert.throws(() => readSong({ beat: 1, tunes: ['-'] }), /没有音符/);
});

test('小人说的话和聊的天，写错会报出来', () => {
  const chat = (...lines) => ({ chats: [{ who: 'mei', lines }] });
  checkTalk({ poked: ['干嘛？'], hailed: ['免礼！'], ...chat({ me: '在吗？' }, { them: '在', act: 'wave' }) }, ['mei']);
  checkTalk({}, []);
  assert.throws(() => checkTalk(chat({ me: '在吗？' }), ['ming']), /没有「mei」/);
  assert.throws(() => checkTalk(chat({ me: '长'.repeat(25) }), ['mei']), /24/);
  assert.throws(() => checkTalk(chat({ me: '一', them: '二' }), ['mei']), /只写/);
  assert.throws(() => checkTalk(chat({ me: '一', act: 'work' }), ['mei']), /act/);
  assert.throws(() => checkTalk(chat(), ['mei']), /lines/);
  assert.throws(() => checkTalk({ poked: '干嘛？' }, []), /poked/);
});

test('每个房间里的样子：客厅照本来的，其他房间看有没有写', () => {
  const def = { name: '阿明', at: [1, 1], below: { at: [2, 2] }, hall: { at: [3, 3], name: '盟主' } };
  assert.deepEqual(inRoom(def, 'room').at, [1, 1]);
  assert.deepEqual([inRoom(def, 'basement').at, inRoom(def, 'basement').name], [[2, 2], '阿明']);
  assert.deepEqual([inRoom(def, 'hall').at, inRoom(def, 'hall').name], [[3, 3], '盟主']);
  assert.equal(inRoom({ name: '阿明' }, 'hall'), null);
});

test('盟主厅：椅子留给应征者，坐得下所有人，每个人都有机会被录取', async () => {
  const { floors, guests } = await check();
  const { placed } = floors.find((f) => f.dir === 'room/hall');
  const seats = seatsOf(placed);
  assert.ok(seats.filter((s) => s.reserved).length >= guests.length, '椅子要比应征的人多，不然有人永远坐不到');
  assert.ok(seats.some((s) => !s.reserved), '盟主自己也要有位子');
  for (const g of guests) assert.ok(g.def.interviews.some((v) => v.hired), `${g.def.name} 永远不会被录取`);
  for (const p of placed) if (p.def.summons) assert.ok(jobsOf(placed).some((j) => j.of === p.key));
});

test('应征的人写错会报出来', () => {
  const ok = { hello: '你好', interviews: [{ hired: true, lines: [{ me: '你好' }, { them: '录取！' }] }] };
  checkGuest(ok);
  assert.throws(() => checkGuest({ ...ok, hello: undefined }), /hello/);
  assert.throws(() => checkGuest({ ...ok, interviews: [] }), /interviews/);
  assert.throws(() => checkGuest({ ...ok, interviews: [{ hired: true, lines: [{ me: '长'.repeat(25) }] }] }), /24/);
});

test('画错的东西会报出来', () => {
  assert.throws(() => tryBuild({ build(k) { k.box('berry', [1, 1, 1]); oops(); } }));
  assert.throws(() => tryBuild({ build(k) { k.picture({ size: [1, 1], draw(c) { c.fillRect(0, 0, 1, 1); nope.x = 1; } }); } }));
  assert.throws(() => tryBuild({ build(k) { k.part('a').box('berry', [1, 1, 1]); }, live({ b }) { b.rotation.x = 1; } }));
});

test('只有他看得见的人：每天往前站一步，走完空一天再从头来', async () => {
  const day = 86400e3;
  assert.deepEqual([0, 0.9, 1, 6.5, 7.5, 8].map((d) => lurkDay(d * day, 0)), [0, 0, 1, 6, 7, 0]);
  assert.equal(lurkDay(0, day), 0); // 电脑时间被往回调也不会出错
  const { floors } = await check();
  const { room: def, placed } = floors.find((f) => f.dir === 'room');
  const map = walkMap(placed, def);
  const near = LURK.map((_, i) => lurkSpot(i, map, def.size)).map(([x, y]) => { assert.ok(!map.block[cellAt(map, x, y)]); return x + y; });
  for (let i = 1; i < near.length; i++) assert.ok(near[i] > near[i - 1], `第 ${i} 天没有更靠近`);
});

test('谁在看：只有自己电脑上的预览知道，上线的清单里没有；写了 lurk 的人要等得到对方', async () => {
  assert.equal('me' in await manifest(), false);
  const ids = files('people').map((p) => p.id);
  const { me } = await manifest({ local: true });
  if (me) assert.ok(ids.includes(me));
  for (const p of files('people')) {
    const { lurk } = await load(p.file);
    if (lurk) { assert.ok(ids.includes(lurk.who)); assert.ok([...lurk.line].length <= 24); }
  }
});

test('小人记得你：隔几天、连续几天、半夜来，说的话不一样，也不会自己招呼自己', () => {
  const at = (d, h) => new Date(2026, 11, d, h).getTime();
  let log = null;
  assert.equal(greeting(log, at(1, 14)).who, 'owner');
  for (const d of [1, 2, 3]) log = visit(log, at(d, 14));
  assert.deepEqual([log.count, log.streak], [3, 3]);
  assert.match(greeting(log, at(4, 14)).line, /连来 4 天/);
  assert.match(greeting(log, at(6, 14)).line, /3 天没来/);
  assert.match(greeting(log, at(20, 14)).line, /终于来了/);
  assert.match(greeting(log, at(4, 2)).line, /还不睡/);
  assert.match(greeting(log, at(3, 14) + 60e3).line, /又是你/);
  assert.equal(visit(log, at(9, 14)).streak, 1);
  for (const face of ['owner', 'friend', 'aguang']) for (const [d, h] of [[3, 15], [4, 9], [4, 2], [4, 14], [6, 14], [20, 14]]) {
    const g = greeting(log, at(d, h), { face, name: '一二三四五六七八' });
    assert.notEqual(g.who, face);
    assert.ok([...g.line].length <= 24, g.line);
  }
});
