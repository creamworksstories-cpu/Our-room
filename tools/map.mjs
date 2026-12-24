// 每层楼的平面图：哪里有东西、哪里还空着。npm run map
import { check } from './check.mjs';

const { floors, bad } = await check();
const n = (v) => String(Math.round(v * 100) / 100);
const keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

for (const { dir, room, placed } of floors) {
  const [W, D] = room.size;
  const ground = placed.filter((p) => p.kind === 'floor');
  const letter = new Map([...new Set(ground.map((p) => p.id))].map((id, i) => [id, keys[i % keys.length]]));

  console.log(`${room.name}（${dir}/things/）：${W} × ${D} 格，墙高 ${room.height}`);
  console.log('x 往右下，y 往左下。[0, 0] 在最里面的墙角。左墙沿着 y，右墙沿着 x。\n');
  console.log(`     ${Array.from({ length: W }, (_, x) => String(x).padStart(2)).join(' ')}   ← x`);
  for (let y = 0; y < D; y++) {
    const row = Array.from({ length: W }, (_, x) => {
      const p = ground.find((q) => x + 0.15 < q.rect.x1 && x + 0.85 > q.rect.x0 && y + 0.15 < q.rect.y1 && y + 0.85 > q.rect.y0);
      const rug = placed.some((q) => q.kind === 'rug' && x + 0.5 > q.rect.x0 && x + 0.5 < q.rect.x1 && y + 0.5 > q.rect.y0 && y + 0.5 < q.rect.y1);
      return ` ${p ? letter.get(p.id) : rug ? '~' : '.'}`;
    });
    console.log(`${String(y).padStart(3)}  ${row.join(' ')}`);
  }
  console.log('  ↑ y      . 空地   ~ 只有地毯\n');
  console.log('地上：');
  for (const p of ground) console.log(`  ${letter.get(p.id)} ${p.key}（${p.def.name}）[${n(p.rect.x0)}, ${n(p.rect.y0)}] 到 [${n(p.rect.x1)}, ${n(p.rect.y1)}]${p.def.top !== undefined ? `，上面可以放东西` : ''}`);
  for (const p of placed.filter((q) => q.kind === 'rug')) console.log(`  ~ ${p.key}（${p.def.name}）[${n(p.rect.x0)}, ${n(p.rect.y0)}] 到 [${n(p.rect.x1)}, ${n(p.rect.y1)}]`);
  for (const p of placed.filter((q) => q.kind === 'on' && !q.lost)) console.log(`    ${p.key}（${p.def.name}）放在 ${p.on} 上`);
  for (const [side, name] of [['left', '左墙'], ['right', '右墙']]) {
    console.log(`${name}（格 / 离地高度）：`);
    if (room.door?.wall === side) console.log(`  门：${n(room.door.at)} 到 ${n(room.door.at + 1.7)}，高 0 到 2.6`);
    for (const p of placed.filter((q) => q.kind === 'wall' && q.wall === side)) console.log(`  ${p.key}（${p.def.name}）：${n(p.rect.x0)} 到 ${n(p.rect.x1)}，高 ${n(p.rect.y0)} 到 ${n(p.rect.y1)}`);
  }
  console.log('');
}
if (bad.length) console.log(`\n有问题：\n- ${bad.join('\n- ')}`);
