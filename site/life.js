// 小人自己过日子：走一走、坐一坐、做做事、偶尔说句话。
import { walkMap, nearestFree, cellAt, cellPos, route, seatsOf, jobsOf, cageOf, resetOf, fry } from './layout.js';
import { buildPerson, pose } from './person.js';
import { toObject } from './draw.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const SPEED = 1.35;
const BACK = 1.2; // 恶作剧时站在对方背后多远
const SOOT = [1, 0.55, 0.24, 0.035]; // 没烧到 → 烧焦，颜色剩下几成
const FRONT = 1.5; // 举牌鞠躬时站在对方面前多远
const NEAR = 1.25; // 聊天时站在对方面前多远
const LINE = 2.3;  // 聊天时一句话显示几秒
const POP = 0.55;  // 应征者冒出来、消失要几秒

// use(哪样东西)：有小人用了它。guests：会从召唤法阵冒出来应征的人，一开始都不在
export function moveIn(people, placed, room, still, use, guests = []) {
  const map = walkMap(placed, room);
  const roomy = Math.max(...room.size) / 10; // 房间大，隔远一点也会走过去打招呼、聊天
  const seats = seatsOf(placed);
  const jobs = jobsOf(placed);
  const circle = placed.find((p) => p.def.summons);
  const desk = placed.find((p) => p.def.stamps);
  const free = [...map.block.keys()].filter((c) => !map.block[c]);

  const folk = [...people, ...guests.map((g) => ({ ...g, guest: true }))].map(({ id, def, guest }, i) => {
    const view = toObject(buildPerson(def), { shaded: false });
    const at = def.at ?? [room.size[0] / 2 + i, room.size[1] / 2];
    const [x, y] = cellPos(map, nearestFree(map, ...at));
    const p = { id, def, view, guest, x, y, h: 0, face: 0.4 + i * 0.6, act: 'idle', path: [], seat: null, goal: null, until: rand(1, 4), seed: i + 1, line: null, sayAt: rand(3, 9) + i * 4, sneakAt: rand(5, 10), hailAt: rand(1, 4), chatAt: rand(6, 12) };
    if (guest) leave(p);
    return p;
  });
  for (const p of folk) {
    // 被关起来的人：待在里面拍玻璃，手上的东西也被没收
    p.cage = cageOf(placed, p.id);
    if (p.cage) {
      Object.assign(p, { x: p.cage.x, y: p.cage.y, h: p.cage.h, face: p.cage.face, want: p.cage.face, act: p.cage.sit ? 'sit' : 'caged', def: { ...p.def, says: p.cage.says ?? p.def.says } });
      if (p.view.parts.held) p.view.parts.held.visible = false;
      Object.assign(p, { from: 0, fry: fry(0, 1), soot: 0, button: resetOf(placed, p.cage.key), skin: [] });
      // 会被烧黑的部分用自己的颜料，不影响别人。眼睛留着，黑漆漆的脸上才看得到他在眨眼
      const keep = new Set();
      p.view.parts.eyes?.traverse((o) => keep.add(o));
      p.view.object.traverse((o) => { if (o.material?.color && o.material.vertexColors && !keep.has(o)) { o.material = o.material.clone(); p.skin.push(o.material); } });
    }
  }
  for (const p of folk) {
    p.prey = folk.find((q) => q !== p && !q.cage && q.id === p.def.sneak?.who);
    p.lord = folk.find((q) => q !== p && q.id === p.def.salute?.who);
    p.chats = (p.def.chats ?? []).map((chat) => ({ chat, q: folk.find((q) => q !== p && !q.cage && q.id === chat.who) })).filter((c) => c.q);
  }

  const say = (p, line, t) => { if (line) Object.assign(p, { line, hush: t + 2.5, sayAt: Math.max(p.sayAt, t + 6) }); };
  const toward = (p, q) => Math.atan2(q.x - p.x, q.y - p.y);
  // 聊天时稍微侧向镜头，像演戏一样，才看得到两个人的脸
  const aside45 = (a) => { const d = Math.atan2(Math.sin(Math.PI / 4 - a), Math.cos(Math.PI / 4 - a)); return a + Math.max(-0.75, Math.min(0.75, d)); };
  const behind = (q, face) => [q.x - Math.sin(face) * BACK, q.y - Math.cos(face) * BACK];
  const isFree = ([x, y]) => x > 0 && y > 0 && x < room.size[0] && y < room.size[1] && !map.block[cellAt(map, x, y)];

  function decide(p, t) {
    const here = nearestFree(map, p.x, p.y);
    p.seat = null;
    if (p.prey && t > p.sneakAt && p.prey.act !== 'sit') {
      [p.x, p.y] = cellPos(map, here);
      Object.assign(p, { h: 0, path: [], act: 'sneak', look: 0, until: t + 25 });
      say(p, p.def.sneak.start, t);
      return;
    }
    const mine = seats.filter((s) => s.reserved === !!p.guest); // 留给应征者的椅子，住在这里的人不坐
    const work = p.guest ? [] : jobs;
    const open = (work.length && Math.random() < 0.7 ? work : mine).filter((s) => s.key !== p.last && !folk.some((q) => q.seat === s.key || q.goal?.key === s.key));
    const goal = open.length && (p.guest || Math.random() < (work.length ? 0.85 : 0.45)) ? pick(open) : null;
    const to = goal ? nearestFree(map, goal.x, goal.y) : pick(free);
    const path = route(map, here, to);
    if (!path) { p.act = 'idle'; p.until = t + 2; return; }
    [p.x, p.y] = cellPos(map, here);
    p.h = 0;
    Object.assign(p, { path: path.slice(1), goal, act: 'walk' });
  }

  function move(p, go) {
    while (go > 0 && p.path.length) {
      const [nx, ny] = p.path[0];
      const d = Math.hypot(nx - p.x, ny - p.y);
      if (d > 1e-3) p.want = Math.atan2(nx - p.x, ny - p.y);
      if (d <= go) { p.x = nx; p.y = ny; p.path.shift(); go -= d; } else { p.x += ((nx - p.x) / d) * go; p.y += ((ny - p.y) / d) * go; go = 0; }
    }
  }

  // 恶作剧：跟在 prey 背后，等他停下来又没看到自己，就戳一下
  function sneak(p, dt, t) {
    const q = p.prey;
    if (t > p.until || q.act === 'sit') { Object.assign(p, { act: 'idle', path: [], until: t + 1, sneakAt: t + rand(2, 5) }); return; }
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    const unseen = (p.x - q.x) * Math.sin(q.face) + (p.y - q.y) * Math.cos(q.face) < -0.7 * d;
    const settled = (q.act === 'idle' || q.act === 'wave') && Math.cos((q.want ?? q.face) - q.face) > 0.98;
    if (settled && unseen && Math.abs(d - BACK) < 0.15) {
      Object.assign(p, { path: [], want: toward(p, q) });
      if (Math.cos(p.want - p.face) < 0.98) return; // 先转过身
      Object.assign(p, { act: 'stab', hit: t + 0.4, until: t + 1.5 });
      q.until = Math.max(q.until, t + 1.5);
      return;
    }
    if (t > p.look) {
      p.look = t + 0.3;
      const spot = behind(q, q.face);
      const path = route(map, nearestFree(map, p.x, p.y), nearestFree(map, ...spot));
      p.path = path ? [...path.slice(1), ...(isFree(spot) ? [spot] : [])] : [];
    }
    move(p, SPEED * 1.2 * dt);
    if (!p.path.length) p.want = toward(p, q);
  }

  const talking = (r) => r.scene || folk.some((o) => o.scene?.q === r);
  // 遇到 lord：对方停下来，走到对方面前，准备举牌
  function greet(p, t) {
    const q = p.lord;
    if (t < p.hailAt || talking(p) || talking(q) || !['idle', 'walk', 'wave'].includes(p.act) || !['idle', 'walk', 'wave', 'sit'].includes(q.act) || Math.hypot(q.x - p.x, q.y - p.y) > 4.5 * roomy) return;
    p.hailAt = t + 1.5; // 走不到的话，过一会儿再看
    approach(p, q, FRONT, { hail: true }, 'idle', t);
  }
  // 走到 q 面前 far 远的地方，到了再做 goal；q 摆出 wait 的样子等着
  function approach(p, q, far, goal, wait, t) {
    // 对方坐着就只能站在正前方；站着就先挑从画面上看得清楚的方向
    for (const f of q.act === 'sit' ? [q.face] : [Math.PI, -Math.PI / 2, 0, Math.PI / 2]) {
      const spot = [q.x + Math.sin(f) * far, q.y + Math.cos(f) * far];
      if (!isFree(spot) || folk.some((r) => r !== p && r !== q && Math.hypot(r.x - spot[0], r.y - spot[1]) < 0.8)) continue;
      const path = route(map, nearestFree(map, p.x, p.y), cellAt(map, ...spot));
      if (!path) continue;
      Object.assign(p, { act: 'walk', h: 0, seat: null, path: [...path.slice(1), spot], goal });
      Object.assign(q, q.act === 'sit' ? { until: Math.max(q.until, t + 12) } : { act: wait, path: [], goal: null, want: f, until: t + 12 });
      return true;
    }
    return false;
  }

  // 聊天：有空的时候走到认识的人面前，照 chats 里写的一人一句
  const OPEN = ['idle', 'walk', 'wave'];
  const CHAT = ['talk', 'laugh', 'wave', 'stab', 'ouch', 'sit'];
  const taken = (r) => r.goal?.hail || r.goal?.press || r.goal?.chat || r.goal?.meet;
  function chat(p, t) {
    if (t < p.chatAt || p.scene || !OPEN.includes(p.act) || taken(p)) return;
    p.chatAt = t + 2; // 没找到人，过一会儿再看
    const near = p.chats.filter(({ chat, q }) => chat !== p.told && [...OPEN, 'sit'].includes(q.act) && !taken(q) && !talking(q) && Math.hypot(q.x - p.x, q.y - p.y) < 6 * roomy);
    if (!near.length) return;
    const { chat, q } = pick(near);
    approach(p, q, NEAR, { chat, q }, 'talk', t);
  }
  function converse(p, t) {
    const { chat, q } = p.scene;
    if (t < p.scene.next) return;
    const line = chat.lines[p.scene.at++];
    if (!line || !CHAT.includes(q.act)) return part(p, t);
    const [who, other] = line.me ? [p, q] : [q, p];
    other.line = null;
    say(who, line.me ?? line.them, t);
    who.hush = t + LINE;
    for (const r of [p, q]) {
      if (r.act !== 'sit') Object.assign(r, { act: r === who ? line.act ?? 'talk' : 'talk', want: r === who && line.act === 'stab' ? toward(r, r === p ? q : p) : aside45(toward(r, r === p ? q : p)) });
      r.until = t + LINE + 3;
    }
    p.scene.next = t + LINE;
  }
  // 聊完了，各走各的
  function part(p, t) {
    const { chat, q } = p.scene;
    if (p.stage) return decided(p, q, t);
    Object.assign(p, { scene: null, told: chat, act: 'idle', until: t + rand(0.5, 1.5), chatAt: t + rand(12, 22) });
    if (q.act === 'sit') q.until = t + rand(3, 8);
    else if (CHAT.includes(q.act)) Object.assign(q, { act: 'idle', until: t + rand(1, 2) });
  }

  // ---- 应征 ----
  // 法阵被碰到 → 冒出一个还没来过的人 → 负责面试的人（写了 recruiter 的）走过来问话 → 录取就去坐留给他的椅子，没录取就消失
  // 椅子坐满了就开宴会，吃完大家各自离开，再从头来过
  const roster = { hired: 0, last: null, feast: -Infinity };
  function leave(p) {
    Object.assign(p, { away: true, act: 'away', x: -99, y: -99, h: 0, seat: null, goal: null, scene: null, stage: null, path: [], line: null, leaving: 0, until: Infinity });
    p.view.object.visible = false;
  }
  function summon(t) {
    if (!circle || folk.some((p) => p.stage)) return;
    const host = folk.find((p) => p.def.recruiter);
    const out = folk.filter((p) => p.guest && p.away);
    const chairs = seats.filter((s) => s.reserved && !folk.some((q) => q.seat === s.key || q.goal?.key === s.key));
    if (!out.length || !chairs.length) { if (t > roster.feast + 14) feast(host, t); return; }
    const p = pick(out.length > 1 ? out.filter((q) => q !== roster.gone) : out);
    Object.assign(p, { away: false, x: circle.x, y: circle.y, h: 0, face: Math.PI / 4, want: Math.PI / 4, act: 'talk', born: t + 0.7, path: [], line: null, sayAt: Infinity, last: null });
    if (still || !host) { const s = pick(chairs); Object.assign(p, { x: s.x, y: s.y, h: s.h - 0.3, face: s.face, want: s.face, seat: s.key, act: 'sit', until: Infinity, sayAt: t + 6 }); say(p, p.def.hello, t); return; }
    Object.assign(p, { stage: pick(p.def.interviews.filter((v) => v !== p.told || p.def.interviews.length < 2)), callAt: t + 2.4, greeted: false });
  }
  function audition(p, t) {
    if (!p.greeted && t > p.born + POP) { p.greeted = true; p.act = 'wave'; say(p, p.def.hello, t); }
    if (t < p.callAt || !p.greeted) return;
    p.callAt = t + 0.5;
    const host = folk.find((q) => q.def.recruiter && [...OPEN, 'sit', 'laugh'].includes(q.act) && !q.goal?.meet && !talking(q));
    if (!host || !approach(host, p, NEAR, { meet: p }, 'talk', t)) return;
    p.until = Infinity;
    if (host.def.recruiter.length) say(host, pick(host.def.recruiter), t);
  }
  // 面试完了
  function decided(p, host, t) {
    const { hired } = p.stage;
    Object.assign(roster, { last: { name: p.def.name, hired: !!hired }, hired: roster.hired + (hired ? 1 : 0) });
    Object.assign(p, { told: p.stage, stage: null, scene: null, act: 'idle', until: t + 0.4, sayAt: t + rand(12, 24) });
    if (!hired) { roster.gone = p; p.leaving = t; }
    if (CHAT.includes(host.act) && host.act !== 'sit') Object.assign(host, { act: 'laugh', until: t + 2 });
    if (desk) use(desk.key); // 盖章
  }
  function feast(host, t) {
    roster.feast = t;
    if (host) say(host, '人到齐了！魔王盛宴，开始！', t);
    if (host && [...OPEN, 'laugh'].includes(host.act) && !still) Object.assign(host, { act: 'laugh', path: [], goal: null, until: t + 6 });
    folk.filter((p) => p.guest && !p.away).forEach((p, i) => { Object.assign(p, { leaveAt: t + 7 + i * 0.9 }); if (p.act === 'sit') p.act = 'cheer'; });
  }
  // 冒出来和消失的时候：变大变小、转一圈
  function appear(p, t) {
    const k = p.leaving ? 1 - (t - p.leaving) / POP : (t - p.born) / POP;
    if (p.leaving && k <= 0) { leave(p); return; }
    const on = Math.min(1, Math.max(0, k));
    p.view.object.visible = on > 0;
    p.view.object.scale.setScalar(Math.max(0.001, on < 1 ? on * (1 + Math.sin(on * Math.PI) * 0.35) : 1));
    if (on < 1) p.view.object.rotation.y = p.face + (1 - on) * 7;
  }

  // 有访客点了他：停下来回一句。回传那句话，给卡片显示
  function tap(p, t) {
    if (!p.def.poked?.length || p.cage || stare) return null;
    if (p.scene && !p.stage) part(p, t);
    if (!still && !p.stage && !p.leaving && [...OPEN, 'laugh', 'talk'].includes(p.act)) Object.assign(p, { act: 'laugh', path: [], goal: null, want: Math.PI / 4, until: t + 2.6 });
    const line = pick(p.def.poked.filter((l) => l !== p.answer));
    say(p, p.answer = line ?? p.def.poked[0], t);
    return p.line;
  }
  // 先举牌，再鞠躬喊一声，最后站直
  function hail(p, t) {
    if (p.replyAt && t > p.replyAt) { p.replyAt = 0; p.line = null; say(p.lord, pick(p.lord.def.hailed), t); }
    if (p.act === 'bow') { if (t > p.until - 0.9) p.act = 'raise'; return; }
    if (p.bowAt && t > p.bowAt) {
      Object.assign(p, { act: 'bow', bowAt: 0 });
      say(p, p.def.salute.line, t);
      if (p.lord.act === 'idle') p.lord.act = 'wave';
      if (p.lord.def.hailed?.length) p.replyAt = t + 1.5;
    } else if (t > p.until) Object.assign(p, { act: 'idle', until: t + rand(1, 2), hailAt: t + rand(15, 30) });
  }

  // 被关着的人：每隔几秒被电一次，越来越黑，最后烧焦，等人来按复原
  function suffer(p, dt, t) {
    if (p.cage.sit) { p.act = 'sit'; return; } // 坐着做梦，什么都没发生
    const { zap, burns, zapped, charred } = p.cage;
    const was = p.fry;
    p.fry = zap && !still ? fry(t - p.from, zap, burns) : was;
    const now = p.fry.zap;
    if (now && !was.zap) {
      p.act = 'zap';
      say(p, zapped && pick([zapped].flat()), t);
      p.hush = t + 1.7;
    } else if (p.fry.done) {
      if (!was.done) { p.doneAt = t; say(p, charred && pick([charred].flat()), t); }
      p.act = 'charred';
      p.sayAt = Math.max(p.sayAt, t + 3);
      rescue(p, t);
    } else if (!now && (p.act !== 'panic' || t > p.until)) p.act = 'caged';
    p.view.object.visible = !now?.bones; // 这一瞬间只看得到骨头

    const goal = burns ? (p.fry.burn / burns) * (SOOT.length - 1) : 0;
    p.soot += (goal - p.soot) * Math.min(1, dt * 5);
    const i = Math.min(SOOT.length - 2, Math.floor(p.soot));
    const left = SOOT[i] + (SOOT[i + 1] - SOOT[i]) * (p.soot - i);
    for (const m of p.skin) m.color.setRGB(left, left * (0.86 + 0.14 * left), left * (0.8 + 0.2 * left));
  }

  // 烧焦了：离得最近、又有空的人走去按复原
  function rescue(p, t) {
    const b = p.button;
    const going = p.helper && (p.helper.goal?.press === p || (p.helper.pressing === p && p.helper.act === 'work'));
    if (!b || stare || going || t < p.doneAt + 2 || t < (p.askAt ?? 0)) return;
    p.askAt = t + 0.5;
    const free = folk.filter((q) => !q.cage && ['idle', 'walk', 'wave', 'sit', 'laugh'].includes(q.act) && !q.goal?.hail && !talking(q));
    free.sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
    for (const q of free) {
      const here = nearestFree(map, q.x, q.y);
      const path = route(map, here, cellAt(map, b.x, b.y));
      if (!path) continue;
      [q.x, q.y] = cellPos(map, here);
      Object.assign(q, { h: 0, seat: null, act: 'walk', path: path.slice(1), goal: { press: p } });
      p.helper = q;
      say(q, b.call, t);
      q.hush = t + 3.5;
      return;
    }
  }

  // 复原：洗干净，等一下再从头开始
  function revive(p, t) {
    p.from = t + 1;
    p.helper = null;
    say(p, p.cage.revived && pick([p.cage.revived].flat()), t);
  }

  // 某样东西里面的人怎么样了，给那样东西的 live 用
  // 留给应征者的椅子会知道有没有人坐；招募处和圆桌会知道录取了几位
  function inside(key, t) {
    if (seats.some((s) => s.reserved && s.key.startsWith(`${key}:`))) return { taken: folk.some((q) => q.seat?.startsWith(`${key}:`) || q.goal?.key?.startsWith(`${key}:`)) };
    if (circle && (desk?.key === key || placed.find((p) => p.key === key)?.def.council)) return { hired: roster.hired, last: roster.last, feast: t - roster.feast };
    const p = folk.find((q) => q.cage && (q.cage.key === key || q.button?.key === key));
    return p?.fry;
  }

  // 关着人的东西被碰了一下，里面的人会慌；碰的是复原按钮，就复原
  function rattle(key, t) {
    if (circle?.key === key && !stare) summon(t);
    for (const p of folk) {
      if (p.cage && p.button?.key === key) revive(p, t);
      if (p.cage?.key !== key || p.act === 'zap' || p.act === 'charred') continue;
      if (!p.cage.sit) Object.assign(p, { act: 'panic', until: t + 2.8 });
      say(p, p.cage.ouch && pick([p.cage.ouch].flat()), t);
    }
  }

  // 幻觉重新开始演：时间停过，所以从头来
  function restart(t) {
    for (const p of folk) {
      Object.assign(p, { line: null, sayAt: t + rand(1, 5) });
      if (p.cage) Object.assign(p, { from: t, helper: null });
      else if (p.act !== 'walk') p.until = Math.min(p.until, t + rand(0.5, 2));
    }
  }
  // 真相露出来：植入幻觉的人就站在机器旁边大笑
  function reveal({ by, key, reveal }, t) {
    restart(t);
    const p = folk.find((q) => q.id === by);
    const spot = jobs.find((j) => j.of === key);
    if (!p || !spot) return;
    Object.assign(p, { x: spot.x, y: spot.y, h: 0, path: [], goal: null, seat: null, face: Math.PI / 4, want: Math.PI / 4, act: still ? 'idle' : 'laugh', until: t + 4 });
    say(p, pick(reveal), t);
    p.hush = t + 4;
  }

  // 全部停下来，一起转头看着某个地方
  let stare = null;
  function hold([x, y]) {
    stare = { x, y };
    for (const p of folk) if (!p.away) Object.assign(p, { act: p.cage || p.act === 'sit' ? p.act : 'idle', path: [], goal: null, scene: null, hit: 0, line: null });
  }
  // 离那个地方太近的人，挪到 far 以外
  function aside(far) {
    for (const p of folk) {
      if (p.cage || p.act === 'sit' || Math.hypot(p.x - stare.x, p.y - stare.y) > far) continue;
      const away = (c) => { const [x, y] = cellPos(map, c); return Math.hypot(x - stare.x, y - stare.y) > far ? Math.hypot(x - p.x, y - p.y) : Infinity; };
      const to = free.filter((c) => !folk.some((q) => q !== p && cellAt(map, q.x, q.y) === c)).sort((a, b) => away(a) - away(b))[0];
      if (to !== undefined && away(to) < Infinity) [p.x, p.y] = cellPos(map, to);
    }
  }
  function release(t, line, act = 'ouch') {
    stare = null;
    for (const p of folk) {
      Object.assign(p, { until: t + 1.6, sneakAt: Math.max(p.sneakAt, t + 8) });
      if (!line) continue;
      if (p.act !== 'sit' && !p.cage) p.act = act;
      say(p, line, t);
    }
  }

  // 大家一起欢呼：有空的人才跳
  function cheer(line, t) {
    for (const p of folk) if (!p.away && !p.cage && !p.scene && !p.stage && !stare && [...OPEN, 'laugh'].includes(p.act)) { Object.assign(p, { act: 'laugh', path: [], goal: null, until: t + 3 }); say(p, [...line].slice(0, 24).join(''), t); }
  }

  // 吃火锅：有空的人都走到附近的椅子坐下来吃。sick：吃到毒药，脸会绿一阵子
  function gather(x, y, { lines, sick }, t) {
    const close = seats.filter((s) => !s.reserved && Math.hypot(s.x - x, s.y - y) < 2.2);
    const words = [...lines].sort(() => Math.random() - 0.5);
    let i = 0;
    for (const p of folk) {
      if (p.away || p.cage || p.stage || stare) continue;
      if (sick) p.poison = t + (p.seat ? 0.8 : 99); // 还没吃到的人，坐下来才变绿
      const line = words[i++ % words.length];
      if (close.some((s) => s.key === p.seat)) { p.until = Math.max(p.until, t + 10); say(p, line, t); if (!sick) p.poison = 0; continue; }
      if (still || p.scene || taken(p) || talking(p) || ![...OPEN, 'sit', 'laugh'].includes(p.act)) { if (sick && !p.goal?.eat) p.poison = 0; continue; }
      const spot = close.filter((s) => !folk.some((q) => q.seat === s.key || q.goal?.key === s.key)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      const here = nearestFree(map, p.x, p.y);
      const path = spot && route(map, here, nearestFree(map, spot.x, spot.y));
      if (!path) { p.poison = 0; continue; }
      [p.x, p.y] = cellPos(map, here);
      Object.assign(p, { h: 0, seat: null, act: 'walk', path: path.slice(1), goal: { ...spot, eat: line, sick } });
    }
  }
  // 脸绿掉，再慢慢恢复
  function tint(p, dt, t) {
    const want = p.poison && t > p.poison && t < p.poison + 8 ? 1 : 0;
    if (p.poison && t > p.poison + 8) p.poison = 0;
    p.green = (p.green ?? 0) + (want - (p.green ?? 0)) * Math.min(1, dt * 3);
    if (p.green < 0.01 && !want) { if (p.dye) { for (const m of p.dye) m.color.setRGB(1, 1, 1); p.green = 0; } return; }
    if (!p.dye) { p.dye = []; p.view.object.traverse((o) => { if (o.material?.color && o.material.vertexColors) { o.material = o.material.clone(); p.dye.push(o.material); } }); }
    for (const m of p.dye) m.color.setRGB(1 - p.green * 0.5, 1, 1 - p.green * 0.6);
  }
  // 有人来了：挥挥手，打声招呼
  function hello(id, line, t) {
    const p = folk.find((q) => q.id === id && !q.cage && !q.away);
    if (!p || stare) return false;
    if (p.act !== 'sit') Object.assign(p, { act: 'wave', path: [], goal: null, scene: null, h: 0, want: Math.PI / 4, until: t + 4.5 });
    say(p, line, t);
    p.hush = t + 6;
    return true;
  }

  function step(dt, t) {
    for (const p of folk) {
      if (p.away) continue;
      if (p.leaveAt && t > p.leaveAt) { p.leaveAt = 0; p.leaving = t; say(p, null, t); }
      if (p.lord && !stare && !still) greet(p, t);
      if (p.chats.length && !stare && !still) chat(p, t);
      if (p.cage) {
        suffer(p, dt, t);
      } else if (p.puppet) {
        // 有人在外面摆弄他（escape.js），自己什么都不做
      } else if (stare) {
        if (p.act !== 'sit') p.want = toward(p, stare);
        p.sayAt = Math.max(p.sayAt, t + 3);
      } else if (p.scene) {
        converse(p, t);
      } else if (p.stage) {
        audition(p, t);
      } else if (p.leaving) {
        // 正在消失，什么都不做
      } else if (p.act === 'walk') {
        move(p, SPEED * dt);
        if (!p.path.length) {
          if (p.goal?.hail) {
            const met = Math.hypot(p.lord.x - p.x, p.lord.y - p.y) < FRONT + 0.4;
            Object.assign(p, { goal: null, want: toward(p, p.lord), act: met ? 'raise' : 'idle', replyAt: 0, bowAt: t + 1.4, until: t + (met ? 4.8 : 1) });
            if (met) p.lord.until = Math.max(p.lord.act === 'sit' ? p.lord.until : 0, t + 5);
          } else if (p.goal?.chat) {
            const { chat, q } = p.goal;
            const met = ['talk', 'sit'].includes(q.act) && Math.hypot(q.x - p.x, q.y - p.y) < NEAR + 0.4;
            Object.assign(p, { goal: null, act: met ? 'talk' : 'idle', want: toward(p, q), until: t + 1, scene: met ? { chat, q, at: 0, next: t + 0.4 } : null });
          } else if (p.goal?.meet) {
            const q = p.goal.meet;
            const met = q.stage && !q.scene && q.act === 'talk' && Math.hypot(q.x - p.x, q.y - p.y) < NEAR + 0.4;
            Object.assign(p, { goal: null, act: met ? 'talk' : 'idle', want: toward(p, q), until: t + (met ? 4 : 0.5) });
            if (met) Object.assign(q, { scene: { chat: q.stage, q: p, at: 0, next: t + 0.3 }, want: aside45(toward(q, p)) });
          } else if (p.goal?.press) {
            const { button } = p.goal.press;
            Object.assign(p, { x: button.x, y: button.y, want: button.face, pressing: p.goal.press, job: button.key, goal: null, act: 'work', until: t + 1.3 });
          } else if (p.goal?.of) {
            Object.assign(p, { x: p.goal.x, y: p.goal.y, want: p.goal.face, seat: p.goal.key, last: p.goal.key, job: p.goal.of, pressing: null, goal: null, act: 'work', until: t + 2.4 });
          } else if (p.goal) {
            const { eat, sick } = p.goal;
            Object.assign(p, { x: p.goal.x, y: p.goal.y, h: p.goal.h - 0.3, want: p.goal.face, seat: p.goal.key, goal: null, act: 'sit', until: t + (p.guest ? rand(50, 100) : rand(9, 20)) });
            if (eat) { say(p, eat, t); if (sick) p.poison = t + 0.6; }
          } else {
            const other = folk.find((q) => q !== p && q.act !== 'sneak' && Math.hypot(q.x - p.x, q.y - p.y) < 2.6);
            // 被人跟着时侧身站，画面上才看得到背后的人
            const sides = folk.some((q) => q.act === 'sneak' && q.prey === p) ? [Math.PI * 0.75, -Math.PI / 4].filter((f) => isFree(behind(p, f))) : [];
            p.want = other ? toward(p, other) : sides[0] ?? rand(0, Math.PI / 2);
            p.act = other ? 'wave' : 'idle';
            p.until = t + (other ? 2.2 : sides.length ? rand(4, 6) : rand(2, 6));
          }
        }
      } else if (p.act === 'sneak') {
        sneak(p, dt, t);
      } else if (p.act === 'stab') {
        if (p.hit && t > p.hit) { p.hit = 0; Object.assign(p.prey, { act: 'ouch', until: t + 1.6 }); say(p.prey, p.def.sneak.ouch, t); }
        if (t > p.until) { p.sneakAt = t + rand(15, 30); say(p, p.def.sneak.end, t); decide(p, t); }
      } else if (p.act === 'raise' || p.act === 'bow') {
        hail(p, t);
      } else if (p.act === 'work') {
        if (t > p.until) {
          const { cheer = [p.def.laugh], sulk } = placed.find((q) => q.key === p.job)?.def ?? {};
          const lost = sulk && Math.random() < 0.5; // 写了 sulk 的东西，一半机会玩输了气得跳起来
          Object.assign(p, { act: lost ? 'ouch' : 'laugh', until: t + (lost ? 1.8 : 3.2) });
          say(p, pick(lost ? sulk : cheer), t);
          use(p.job);
        }
      } else if (t > p.until) {
        if (p.act === 'wave') { p.act = 'idle'; p.until = t + rand(1, 3); } else if (!still) decide(p, t);
      }
      if (p.act === 'cheer' && t > roster.feast + 7) p.act = 'sit';
      if (p.def.says?.length && t > p.sayAt && !p.stage) { p.line = pick(p.def.says); p.hush = t + 4.5; p.sayAt = t + rand(12, 24); }
      if (p.line && t > p.hush) p.line = null;
      p.top = p.cage ? p.cage.tall ?? 2.4 : p.act === 'raise' || p.act === 'bow' ? 2.45 : p.def.tall ?? 1.62; // 说的话显示在多高
      const turn = Math.atan2(Math.sin((p.want ?? p.face) - p.face), Math.cos((p.want ?? p.face) - p.face));
      p.face += turn * Math.min(1, dt * 9);
      p.view.object.position.set(p.x, p.h, p.y);
      p.view.object.rotation.y = p.face;
      if (p.guest) appear(p, t);
      if (p.poison || p.green) tint(p, dt, t);
      pose(p.view.parts, p.act, t, p.seed);
      if (p.def.live && !p.dead) { try { p.def.live(p.view.parts, t, p.act, dt); } catch (e) { console.error(p.id, e); p.dead = true; } }
    }
  }
  return { folk, step, hold, aside, release, rattle, inside, tap, restart, reveal, cheer, gather, hello };
}

