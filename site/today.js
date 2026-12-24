// 今日怪事：每天客厅里发生一件，大家同一天看到同一件。想加新的，就在 EVENTS 多写一条。
// 写法：title 显示在标题下面；lines 大家会说的话；add 多摆的东西；folk 每一帧怎么摆弄小人；cut 停电；flakes 外面改下什么。
import { Kit } from './kit.js';
import { toObject } from './draw.js';

const DAY = 86400e3;

// 打翻的蜂蜜
function honey(k) {
  for (const [x, z, w, d] of [[0, 0, 1.15, 0.8], [0.5, 0.28, 0.6, 0.5], [-0.5, 0.2, 0.5, 0.42], [0.1, -0.4, 0.55, 0.4]]) k.ball('#f0a92e', [w, 0.07, d], [x, -0.03, z], { line: false });
  k.lathe('mango', [[0, 0], [0.16, 0], [0.2, 0.08], [0.2, 0.26], [0.14, 0.34], [0.14, 0.4]], [-0.62, 0.2, -0.1], { tilt: [0, 20, -96] });
  k.tube('darkwood', [0.17, 0.17, 0.07], [0.62, 0, -0.32]);
}

export const EVENTS = [
  { id: 'power', title: '停电', lines: ['又停电了！', '谁没交电费？！', '电视怎么还开着？', '不是我拔的！'], cut: true },
  { id: 'cats', title: '橘猫变多了', lines: ['猫怎么变多了？', '一、二、三……数不完', '哪一只才是真的？', '不要再喂了！'], add: 'cats' },
  { id: 'honey', title: '蜂蜜打翻了', lines: ['鞋子黏住了！', '谁打翻的？', '不是本盟主！', '好香，可是好黏'], add: 'honey' },
  { id: 'float', title: '重力坏掉了', lines: ['我飞起来了！', '谁把重力关了？', '头晕……', '抓住我的火锅！'], folk(p, t) { p.view.object.position.y += 0.32 + Math.sin(t * 1.4 + p.seed * 2) * 0.16; p.view.object.rotation.z = Math.sin(t * 0.9 + p.seed) * 0.16; p.top += 0.45; } },
  { id: 'tiny', title: '大家缩水了', lines: ['家具怎么变大了？', '我够不到桌子！', '是谁洗错了衣服？', '猫比我大！！'], folk(p) { p.view.object.scale.setScalar(0.55); p.top *= 0.58; } },
  { id: 'head', title: '头变大了', lines: ['头好重……', '帽子快撑破了', '我变聪明了吗？', '走路都会歪'], folk(p) { p.view.parts.head.scale.setScalar(1.5); p.top *= 1.22; } },
  { id: 'pearl', title: '外面在下珍珠', lines: ['外面在下珍珠！', '快拿杯子接！', '我要去糖少冰', '这个可以吃吗？'], flakes: ['#c08a63', '#9c6644', '#e6c39d'] },
  { id: 'voice', title: '大家的台词拿错了', lines: [], swap: true },
];

const mix = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); return (x ^ (x >>> 16)) >>> 0; };
// 每 8 天把所有怪事洗一次牌，所以不会漏掉，也不会连着两天一样。用马来西亚、新加坡、台湾的日期，大家才同一天换
export function eventOf(now) {
  const day = Math.floor((now + DAY / 3) / DAY);
  const deck = (round) => {
    const list = EVENTS.map((_, i) => i);
    for (let i = list.length - 1; i > 0; i--) { const j = mix(round * 31 + i) % (i + 1); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  };
  const round = Math.floor(day / EVENTS.length);
  const cards = deck(round);
  if (cards[0] === deck(round - 1).at(-1)) [cards[0], cards[1]] = [cards[1], cards[0]];
  return EVENTS[cards[day % EVENTS.length]];
}

// 停电：每隔一阵子黑 5 秒
export const powerCut = (t) => t % 36 > 14 && t % 36 < 19;

// free(x, y)：离那里最近的空位
export function buildToday(event, { folk, cat, free }) {
  const extras = [];
  const lay = (build, live, x, y, turn, size = 1) => {
    const k = new Kit();
    build(k);
    const v = toObject(k);
    v.object.position.set(...((p) => [p[0], 0.014, p[1]])(free(x, y)));
    v.object.rotation.y = turn;
    v.object.scale.setScalar(size);
    v.object.traverse((o) => { o.raycast = () => {}; });
    extras.push({ v, live, seed: extras.length * 1.7 });
  };
  if (event.add === 'cats' && cat) for (const [x, y, turn, size] of [[4.6, 5.4, 0.4, 1.2], [6.8, 4.6, 1.2, 1.2], [2.6, 7.6, 0.8, 1.35], [5.6, 7.8, 0.2, 1.1], [3.6, 9.6, 1.1, 1.5], [7.4, 6.4, 0.7, 1.15], [11, 3.4, 0.3, 1.2], [1.4, 10.4, 0.9, 1.2]]) lay(cat.build, cat.live, x, y, turn, size);
  if (event.add === 'honey') for (const [x, y, turn, size] of [[4.4, 6.4, 0.3, 1.25], [7.2, 5.6, 1.4, 0.95], [2.8, 9, 2.2, 1.05]]) lay(honey, null, x, y, turn, size);

  const voices = folk.map((p) => p.def.says ?? []);
  folk.forEach((p, i) => {
    const says = event.swap ? voices[(i + 1) % folk.length] : [...(p.def.says ?? []), ...event.lines, ...event.lines];
    p.def = { ...p.def, says };
  });
  return {
    event, extras,
    step(t, night) {
      for (const p of folk) if (!p.away) event.folk?.(p, t);
      for (const { v, live, seed } of extras) live?.(v.parts, t + seed, night, Infinity);
    },
  };
}
