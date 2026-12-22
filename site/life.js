// 小人自己过日子：走一走、坐一坐、偶尔说句话。
import { walkMap, nearestFree, cellPos, route, seatsOf } from './layout.js';
import { buildPerson, pose } from './person.js';
import { toObject } from './draw.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const SPEED = 1.35;

export function moveIn(people, placed, room, still) {
  const map = walkMap(placed, room);
  const seats = seatsOf(placed);
  const free = [...map.block.keys()].filter((c) => !map.block[c]);

  const folk = people.map(({ id, def }, i) => {
    const view = toObject(buildPerson(def), { shaded: false });
    const at = def.at ?? [room.size[0] / 2 + i, room.size[1] / 2];
    const [x, y] = cellPos(map, nearestFree(map, ...at));
    return { id, def, view, x, y, h: 0, face: 0.4 + i * 0.6, act: 'idle', path: [], seat: null, goal: null, until: rand(1, 4), seed: i + 1, line: null, sayAt: rand(3, 9) + i * 4 };
  });

  function decide(p, t) {
    const here = nearestFree(map, p.x, p.y);
    p.seat = null;
    const open = seats.filter((s) => !folk.some((q) => q.seat === s.key || q.goal?.key === s.key));
    const goal = open.length && Math.random() < 0.45 ? pick(open) : null;
    const to = goal ? nearestFree(map, goal.x, goal.y) : pick(free);
    const path = route(map, here, to);
    if (!path) { p.act = 'idle'; p.until = t + 2; return; }
    [p.x, p.y] = cellPos(map, here);
    p.h = 0;
    Object.assign(p, { path: path.slice(1), goal, act: 'walk' });
  }

  function step(dt, t) {
    for (const p of folk) {
      if (p.act === 'walk') {
        let go = SPEED * dt;
        while (go > 0 && p.path.length) {
          const [nx, ny] = p.path[0];
          const d = Math.hypot(nx - p.x, ny - p.y);
          if (d > 1e-3) p.want = Math.atan2(nx - p.x, ny - p.y);
          if (d <= go) { p.x = nx; p.y = ny; p.path.shift(); go -= d; } else { p.x += ((nx - p.x) / d) * go; p.y += ((ny - p.y) / d) * go; go = 0; }
        }
        if (!p.path.length) {
          if (p.goal) {
            Object.assign(p, { x: p.goal.x, y: p.goal.y, h: p.goal.h - 0.3, want: p.goal.face, seat: p.goal.key, goal: null, act: 'sit', until: t + rand(9, 20) });
          } else {
            const other = folk.find((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 2.6);
            p.want = other ? Math.atan2(other.x - p.x, other.y - p.y) : rand(0, Math.PI / 2);
            p.act = other ? 'wave' : 'idle';
            p.until = t + (other ? 2.2 : rand(2, 6));
          }
        }
      } else if (t > p.until) {
        if (p.act === 'wave') { p.act = 'idle'; p.until = t + rand(1, 3); } else if (!still) decide(p, t);
      }
      if (p.def.says?.length && t > p.sayAt) { p.line = pick(p.def.says); p.hush = t + 4.5; p.sayAt = t + rand(12, 24); }
      if (p.line && t > p.hush) p.line = null;
      const turn = Math.atan2(Math.sin((p.want ?? p.face) - p.face), Math.cos((p.want ?? p.face) - p.face));
      p.face += turn * Math.min(1, dt * 9);
      p.view.object.position.set(p.x, p.h, p.y);
      p.view.object.rotation.y = p.face;
      pose(p.view.parts, p.act, t, p.seed);
    }
  }
  return { folk, step };
}

