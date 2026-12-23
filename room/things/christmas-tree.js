import { shapes } from '../../site/kit.js';

// 圣诞歌的伴奏，一小节一组：c、f、g 是四拍的，c3、f3、g3 是三拍的
const [c, f, g] = ['C4 G4 E4 G4', 'C4 A4 F4 A4', 'B3 G4 D4 G4'];
const [c3, f3, g3] = ['C3 G3 E3', 'C3 A3 F3', 'B2 G3 D3'];
const bars = (...list) => list.join(' ');

const jingleBells = {
  beat: 0.3,
  tunes: [
    bars(
      'E5 E5 E5:2', 'E5 E5 E5:2', 'E5 G5 C5:1.5 D5:.5', 'E5:4',
      'F5 F5 F5:1.5 F5:.5', 'F5 E5 E5 E5:.5 E5:.5', 'E5 D5 D5 E5', 'D5:2 G5:2',
      'E5 E5 E5:2', 'E5 E5 E5:2', 'E5 G5 C5:1.5 D5:.5', 'E5:4',
      'F5 F5 F5:1.5 F5:.5', 'F5 E5 E5 E5:.5 E5:.5', 'G5 G5 F5 D5', 'C5:4',
    ),
    bars(c, c, c, c, f, c, g, g, c, c, c, c, f, c, g, c),
  ],
};
const silentNight = {
  beat: 0.6,
  tunes: [
    bars(
      'G4:1.5 A4:.5 G4', 'E4:3', 'G4:1.5 A4:.5 G4', 'E4:3',
      'D5:2 D5', 'B4:3', 'C5:2 C5', 'G4:3',
      'A4:2 A4', 'C5:1.5 B4:.5 A4', 'G4:1.5 A4:.5 G4', 'E4:3',
      'A4:2 A4', 'C5:1.5 B4:.5 A4', 'G4:1.5 A4:.5 G4', 'E4:3',
      'D5:2 D5', 'F5:1.5 D5:.5 B4', 'C5:3', 'E5:3',
      'C5 G4 E4', 'G4:1.5 F4:.5 D4', 'C4:3',
    ),
    bars(c3, c3, c3, c3, g3, g3, c3, c3, f3, f3, c3, c3, f3, f3, c3, c3, g3, g3, c3, c3, c3, g3, c3),
  ],
};
const deckTheHalls = {
  beat: 0.36,
  tunes: [
    bars(
      'G5:1.5 F5:.5 E5 D5', 'C5 D5 E5 C5', 'D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5', 'C5 B4 C5:2',
      'G5:1.5 F5:.5 E5 D5', 'C5 D5 E5 C5', 'D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5', 'C5 B4 C5:2',
      'D5:1.5 E5:.5 F5 D5', 'E5:1.5 F5:.5 G5 D5', 'E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6', 'B5 A5 G5:2',
      'G5:1.5 F5:.5 E5 D5', 'C5 D5 E5 C5', 'A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5', 'E5 D5 C5:2',
    ),
    bars(
      c, c, 'B3 G4 C4 G4', 'G3 D4 C4 E4', c, c, 'B3 G4 C4 G4', 'G3 D4 C4 E4',
      g, c, 'C4 G4 D4 F#4', 'G4 F#4 G4 D4', c, c, 'F4 A4 E4 G4', 'G3 B3 C4:2',
    ),
  ],
};

export default {
  name: '圣诞树',
  at: [8.6, 0.2],
  size: [1.3, 1.3, 2.7],
  music: [jingleBells, silentNight, deckTheHalls],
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
