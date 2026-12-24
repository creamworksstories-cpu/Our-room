// 只有他看得见：小人写了 lurk: { who: '对方的文件名' }，对方在自己电脑上预览时，客厅角落就会多一个背对他的人。
// 每天站近一步，第 7 天转过身来，说一句话，然后不见，隔天从头来过。
// 他点不到、没有名字、不算在人数里。公开网站不知道谁在看，所以永远不会出现。
import * as THREE from 'three';
import { buildPerson, pose } from './person.js';
import { toObject } from './draw.js';
import { walkMap, lurkDay, lurkSpot, LURK } from './layout.js';

export function buildLurker(def, room, placed, now = Date.now()) {
  let first = now;
  try {
    first = Number(localStorage.getItem('lurk')) || now;
    localStorage.setItem('lurk', first);
  } catch { /* 浏览器不给记，就每次都当第一天 */ }
  const day = lurkDay(now, first);
  const view = toObject(buildPerson(def), { shaded: false });
  const root = new THREE.Group();
  root.add(view.object);
  const [x, y] = lurkSpot(day, walkMap(placed, room), room.size);
  root.position.set(x, 0, y);
  root.traverse((o) => { o.raycast = () => {}; }); // 点下去只会点到他后面的东西
  root.visible = day < LURK.length;
  const last = day === LURK.length - 1;
  let seen = 0;
  return {
    root, x, y, day,
    // 回传他现在要说的话
    step(dt, t) {
      if (!root.visible) return null;
      seen += dt;
      const turned = last && seen > 6;
      view.object.rotation.y = Math.PI / 4 + (turned ? 0 : Math.PI);
      pose(view.parts, turned && seen < 9 ? 'wave' : 'idle', t, 0);
      if (!turned) view.parts.head.rotation.y = 0; // 一动也不动
      view.tick(t);
      if (last && seen > 12) root.visible = false;
      return turned ? def.lurk.line : null;
    },
  };
}
