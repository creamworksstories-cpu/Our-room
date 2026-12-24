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

// use(哪样东西)：有小人用了它
export function moveIn(people, placed, room, still, use) {
  const map = walkMap(placed, room);
  const seats = seatsOf(placed);
  const jobs = jobsOf(placed);
  const free = [...map.block.keys()].filter((c) => !map.block[c]);

  const folk = people.map(({ id, def }, i) => {
    const view = toObject(buildPerson(def), { shaded: false });
    const at = def.at ?? [room.size[0] / 2 + i, room.size[1] / 2];
    const [x, y] = cellPos(map, nearestFree(map, ...at));
    return { id, def, view, x, y, h: 0, face: 0.4 + i * 0.6, act: 'idle', path: [], seat: null, goal: null, until: rand(1, 4), seed: i + 1, line: null, sayAt: rand(3, 9) + i * 4, sneakAt: rand(5, 10), hailAt: rand(1, 4), chatAt: rand(6, 12) };
  });
  for (const p of folk) {
    // 被关起来的人：待在里面拍玻璃，手上的东西也被没收
    p.cage = cageOf(placed, p.id);
    if (p.cage) {
      Object.assign(p, { x: p.cage.x, y: p.cage.y, h: p.cage.h, face: p.cage.face, want: p.cage.face, act: 'caged', def: { ...p.def, says: p.cage.says ?? p.def.says } });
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
    const open = (jobs.length && Math.random() < 0.7 ? jobs : seats).filter((s) => s.key !== p.last && !folk.some((q) => q.seat === s.key || q.goal?.key === s.key));
    const goal = open.length && Math.random() < (jobs.length ? 0.85 : 0.45) ? pick(open) : null;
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
    if (t < p.hailAt || talking(p) || talking(q) || !['idle', 'walk', 'wave'].includes(p.act) || !['idle', 'walk', 'wave', 'sit'].includes(q.act) || Math.hypot(q.x - p.x, q.y - p.y) > 4.5) return;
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
      Object.assign(p, { act: 'walk', path: [...path.slice(1), spot], goal });
      Object.assign(q, q.act === 'sit' ? { until: Math.max(q.until, t + 12) } : { act: wait, path: [], goal: null, want: f, until: t + 12 });
      return true;
    }
    return false;
  }

  // 聊天：有空的时候走到认识的人面前，照 chats 里写的一人一句
  const OPEN = ['idle', 'walk', 'wave'];
  const CHAT = ['talk', 'laugh', 'wave', 'stab', 'ouch', 'sit'];
  const taken = (r) => r.goal?.hail || r.goal?.press || r.goal?.chat;
  function chat(p, t) {
    if (t < p.chatAt || p.scene || !OPEN.includes(p.act) || taken(p)) return;
    p.chatAt = t + 2; // 没找到人，过一会儿再看
    const near = p.chats.filter(({ chat, q }) => chat !== p.told && [...OPEN, 'sit'].includes(q.act) && !taken(q) && !talking(q) && Math.hypot(q.x - p.x, q.y - p.y) < 6);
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
      if (r.act !== 'sit') Object.assign(r, { act: r === who ? line.act ?? 'talk' : 'talk', want: toward(r, r === p ? q : p) });
      r.until = t + LINE + 3;
    }
    p.scene.next = t + LINE;
  }
  // 聊完了，各走各的
  function part(p, t) {
    const { chat, q } = p.scene;
    Object.assign(p, { scene: null, told: chat, act: 'idle', until: t + rand(0.5, 1.5), chatAt: t + rand(12, 22) });
    if (q.act === 'sit') q.until = t + rand(3, 8);
    else if (CHAT.includes(q.act)) Object.assign(q, { act: 'idle', until: t + rand(1, 2) });
  }

  // 有访客点了他：停下来回一句。回传那句话，给卡片显示
  function tap(p, t) {
    if (!p.def.poked?.length || p.cage || stare) return null;
    if (p.scene) part(p, t);
    if (!still && [...OPEN, 'laugh', 'talk'].includes(p.act)) Object.assign(p, { act: 'laugh', path: [], goal: null, want: Math.PI / 4, until: t + 2.6 });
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
  function inside(key) {
    const p = folk.find((q) => q.cage && (q.cage.key === key || q.button?.key === key));
    return p?.fry;
  }

  // 关着人的东西被碰了一下，里面的人会慌；碰的是复原按钮，就复原
  function rattle(key, t) {
    for (const p of folk) {
      if (p.cage && p.button?.key === key) revive(p, t);
      if (p.cage?.key !== key || p.act === 'zap' || p.act === 'charred') continue;
      Object.assign(p, { act: 'panic', until: t + 2.8 });
      say(p, p.cage.ouch && pick([p.cage.ouch].flat()), t);
    }
  }

  // 全部停下来，一起转头看着某个地方
  let stare = null;
  function hold([x, y]) {
    stare = { x, y };
    for (const p of folk) Object.assign(p, { act: p.cage || p.act === 'sit' ? p.act : 'idle', path: [], goal: null, scene: null, hit: 0, line: null });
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

  function step(dt, t) {
    for (const p of folk) {
      if (p.lord && !stare && !still) greet(p, t);
      if (p.chats.length && !stare && !still) chat(p, t);
      if (p.cage) {
        suffer(p, dt, t);
      } else if (stare) {
        if (p.act !== 'sit') p.want = toward(p, stare);
        p.sayAt = Math.max(p.sayAt, t + 3);
      } else if (p.scene) {
        converse(p, t);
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
          } else if (p.goal?.press) {
            const { button } = p.goal.press;
            Object.assign(p, { x: button.x, y: button.y, want: button.face, pressing: p.goal.press, job: button.key, goal: null, act: 'work', until: t + 1.3 });
          } else if (p.goal?.of) {
            Object.assign(p, { x: p.goal.x, y: p.goal.y, want: p.goal.face, seat: p.goal.key, last: p.goal.key, job: p.goal.of, pressing: null, goal: null, act: 'work', until: t + 2.4 });
          } else if (p.goal) {
            Object.assign(p, { x: p.goal.x, y: p.goal.y, h: p.goal.h - 0.3, want: p.goal.face, seat: p.goal.key, goal: null, act: 'sit', until: t + rand(9, 20) });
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
        if (t > p.until) { use(p.job); Object.assign(p, { act: 'laugh', until: t + 3.2 }); say(p, p.def.laugh, t); }
      } else if (t > p.until) {
        if (p.act === 'wave') { p.act = 'idle'; p.until = t + rand(1, 3); } else if (!still) decide(p, t);
      }
      if (p.def.says?.length && t > p.sayAt) { p.line = pick(p.def.says); p.hush = t + 4.5; p.sayAt = t + rand(12, 24); }
      if (p.line && t > p.hush) p.line = null;
      p.top = p.cage ? 2.4 : p.act === 'raise' || p.act === 'bow' ? 2.45 : 1.62; // 说的话显示在多高
      const turn = Math.atan2(Math.sin((p.want ?? p.face) - p.face), Math.cos((p.want ?? p.face) - p.face));
      p.face += turn * Math.min(1, dt * 9);
      p.view.object.position.set(p.x, p.h, p.y);
      p.view.object.rotation.y = p.face;
      pose(p.view.parts, p.act, t, p.seed);
      if (p.def.live && !p.dead) { try { p.def.live(p.view.parts, t, p.act, dt); } catch (e) { console.error(p.id, e); p.dead = true; } }
    }
  }
  return { folk, step, hold, aside, release, rattle, inside, tap };
}

