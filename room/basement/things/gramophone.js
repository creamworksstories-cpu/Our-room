// 格里格《山魔王的宫殿》，1875 年的老曲子，没有版权
const low = 'B3 C#4 D4 E4 F#4 D4 F#4:2 F4 C#4 F4:2 E4 C4 E4:2 B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4:4';
const high = 'F#4 G#4 A#4 B4 C#5 A#4 C#5:2 D5 A#4 D5:2 C#5 A#4 C#5:2 F#4 G#4 A#4 B4 C#5 A#4 C#5:2 D5 A#4 D5:2 C#5:4';
const step = (a, b, n) => Array(n).fill(`${a}:2 ${b}:2`).join(' ');
const lowBass = step('B2', 'F#3', 7) + ' D3:2 A3:2';
const highBass = step('F#2', 'C#3', 8);
const tune = (beat) => ({ beat, tunes: [`${low} ${low} ${high} ${high} ${low} ${low}`, `${lowBass} ${lowBass} ${highBass} ${highBass} ${lowBass} ${lowBass}`] });

export default {
  name: '阴森森的留声机',
  at: [0.12, 4.4],
  turn: 1,
  size: [1.1, 0.95, 1.75],
  music: [tune(0.27), tune(0.2)], // 第二遍更快
  build(k) {
    for (const x of [-0.3, 0.3]) for (const z of [-0.24, 0.24]) k.bar('walnut', [x * 1.15, 0.035, z * 1.15], [x, 0.5, z], 0.035);
    k.box('walnut', [0.84, 0.09, 0.72], [0, 0.48, 0], { round: 0.03 });
    k.box('darkwood', [0.64, 0.22, 0.56], [0, 0.57, 0], { round: 0.03 });
    k.box('gold', [0.2, 0.09, 0.02], [0, 0.63, 0.285], { round: 0.008, line: false });
    const disc = k.part('disc', [0, 0.8, 0.04]);
    disc.tube('ink', [0.23, 0.23, 0.03], [0, 0, 0]);
    disc.tube('berry', [0.08, 0.08, 0.02], [0, 0.025, 0], { line: false });
    disc.box('white', [0.07, 0.008, 0.02], [0.04, 0.044, 0], { line: false, round: 0.002 });
    k.bar('gold', [0.31, 0.82, -0.2], [0.29, 0.94, -0.2], 0.026);
    k.bar('gold', [0.29, 0.94, -0.2], [0.13, 0.85, 0.04], 0.018);
    // 大喇叭
    k.bar('gold', [0.29, 0.92, -0.22], [0.12, 1.08, -0.24], 0.04);
    k.lathe('gold', [[0.04, 0], [0.06, 0.14], [0.11, 0.28], [0.2, 0.4], [0.34, 0.5], [0.36, 0.5], [0.3, 0.45], [0.1, 0.26], [0, 0.2]], [0.12, 1.05, -0.24], { tilt: [48, 0, 0] });
    k.bar('iron', [-0.32, 0.66, 0], [-0.44, 0.66, 0], 0.02);
    k.bar('iron', [-0.44, 0.66, 0], [-0.44, 0.56, 0.06], 0.02);
  },
  live({ disc }, t) { disc.rotation.y = -t * 2.6; },
};
