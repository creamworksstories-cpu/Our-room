import { shapes } from '../../site/kit.js';

export default {
  name: '圣诞树',
  at: [8.6, 0.2],
  size: [1.3, 1.3, 2.7],
  build(k) {
    k.tube('berry', [0.24, 0.3, 0.3]);
    k.tube('darkwood', [0.1, 0.09, 0.3], [0, 0.25, 0]);
    k.tube('darkleaf', [0.62, 0.22, 0.75], [0, 0.45, 0], { sides: 9, round: 0.06 });
    k.tube('#378a5c', [0.5, 0.16, 0.7], [0, 1.0, 0], { sides: 9, round: 0.06 });
    k.tube('leaf', [0.37, 0.02, 0.75], [0, 1.52, 0], { sides: 9, round: 0.05 });
    k.flat('mango', shapes.star(0.18), 0.07, [0, 2.38, 0], { glow: true, tilt: [0, 45, 0] });
    // 三组灯泡轮流亮
    const colors = ['berry', 'mango', 'sky', 'pink', 'orange'];
    const groups = [0, 1, 2].map((i) => k.part(`lights${i}`));
    let n = 0;
    for (const [y, r, count] of [[0.52, 0.6, 9], [0.82, 0.45, 7], [1.08, 0.48, 7], [1.36, 0.34, 6], [1.6, 0.35, 5], [1.9, 0.21, 4]]) {
      for (let i = 0; i < count; i++, n++) {
        const a = (i / count) * Math.PI * 2 + y * 2;
        groups[n % 3].ball(colors[n % 5], [0.1, 0.1, 0.1], [Math.cos(a) * r, y, Math.sin(a) * r], { glow: true });
      }
    }
    k.light({ at: [0, 1.4, 0.4], color: 'pink', reach: 3 });
    // 礼物
    k.box('sky', [0.3, 0.24, 0.3], [-0.42, 0, 0.42], { tilt: [0, 20, 0] });
    k.box('white', [0.07, 0.25, 0.31], [-0.42, 0, 0.42], { tilt: [0, 20, 0], line: false, round: 0.01 });
    k.box('grape', [0.24, 0.3, 0.24], [0.44, 0, 0.44], { tilt: [0, -15, 0] });
    k.box('mango', [0.25, 0.31, 0.06], [0.44, 0, 0.44], { tilt: [0, -15, 0], line: false, round: 0.01 });
  },
  live(parts, t) {
    for (let i = 0; i < 3; i++) parts[`lights${i}`].visible = Math.floor(t * 1.6) % 3 !== i;
  },
};
