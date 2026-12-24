import { shapes } from '../../../site/kit.js';

// 一只坐着的猫，正面朝前。eyes 几只眼睛，extra 多长出来的东西
function cat(k, fur, dark, { eyes = 2, extra } = {}) {
  k.ball(fur, [0.4, 0.42, 0.38], [0, 0, 0]);
  for (const s of [-1, 1]) k.ball(fur, [0.12, 0.1, 0.18], [s * 0.1, 0, 0.17]);
  k.ball(fur, [0.42, 0.35, 0.36], [0, 0.32, 0.05]);
  for (const s of [-1, 1]) k.tube(fur, [0.085, 0.005, 0.15], [s * 0.13, 0.61, 0.04], { sides: 4, tilt: [0, 0, s * -14], round: 0.005 });
  for (const x of [-0.07, 0, 0.07]) k.ball(dark, [0.035, 0.05, 0.12], [x, 0.63, 0.06], { line: false });
  k.ball('white', [0.17, 0.1, 0.06], [0, 0.37, 0.2], { line: false });
  k.ball('berry', [0.04, 0.03, 0.03], [0, 0.44, 0.225], { line: false });
  for (const x of eyes === 3 ? [-0.11, 0, 0.11] : [-0.09, 0.09]) {
    const y = x === 0 ? 0.56 : 0.48;
    k.ball('white', [0.09, 0.1, 0.03], [x, y, 0.2], { line: false });
    k.ball('ink', [0.045, 0.075, 0.03], [x, y + 0.01, 0.213], { line: false });
  }
  k.bar(dark, [0.12, 0.06, -0.14], [0.27, 0.2, -0.1], 0.04);
  k.bar(dark, [0.27, 0.2, -0.1], [0.24, 0.36, -0.08], 0.038);
  extra?.();
}

const COPIES = 4;
const POD = 0.66;
let bonus = 0; // 被点过几次，就多印几只
let was = Infinity;

export default {
  name: '橘猫复印机（偶尔印坏）',
  at: [0.15, 7.6],
  turn: 1,
  size: [2.3, 1.15, 1.75],
  work: [[0, 1.0]],
  build(k) {
    k.box('iron', [2.24, 0.2, 1.08], [0, 0, 0], { round: 0.06 });
    for (const s of [-1, 1]) {
      k.tube('steel', [0.44, 0.42, 0.14], [s * POD, 0.2, 0.06]);
      k.tube(s < 0 ? 'orange' : 'toxic', [0.36, 0.36, 0.03], [s * POD, 0.34, 0.06], { glow: true, line: false });
      // 玻璃罩：对着镜头的一片反光，里面的猫才看得清楚
      k.picture({
        size: [0.84, 1.1], at: [s * POD - 0.2, 0.33, 0.26], tilt: [0, -45, 0], glow: true,
        draw(c, w, h) {
          c.beginPath();
          c.moveTo(2, h - 26);
          c.lineTo(2, 42);
          c.bezierCurveTo(4, 14, 24, 2, w / 2, 2);
          c.bezierCurveTo(w - 24, 2, w - 4, 14, w - 2, 42);
          c.lineTo(w - 2, h - 26);
          c.ellipse(w / 2, h - 26, w / 2 - 2, 24, 0, 0, Math.PI);
          c.closePath();
          c.fillStyle = 'rgba(150,235,250,.16)';
          c.fill();
          c.strokeStyle = 'rgba(190,245,255,.75)';
          c.lineWidth = 2.5;
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.6)';
          c.beginPath(); c.roundRect(11, 36, 5, h - 80, 3); c.fill();
        },
      });
      k.ring('bronze', [0.41, 0.03], [s * POD, 0.33, 0.06]);
      k.ball('berry', [0.12, 0.12, 0.12], [s * POD, 1.36, 0.06]);
      k.bar('berry', [s * POD, 1.44, 0.04], [s * 0.16, 1.5, -0.3], 0.03);
    }
    // 中间的机器和屏幕
    k.box('slate', [0.44, 1.4, 0.5], [0, 0.2, -0.24], { round: 0.06 });
    k.box('ink', [0.37, 0.36, 0.04], [0, 1.02, 0.02], { round: 0.02 });
    k.picture({
      size: [0.32, 0.3], at: [0, 1.05, 0.05], glow: true, every: 0.2,
      draw(c, w, h, t) {
        c.fillStyle = '#12351f';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#9dff57';
        c.font = '700 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.textAlign = 'center';
        c.fillText('复印中', w / 2, 13);
        c.fillRect(3, 19, (w - 6) * ((t / 9) % 1), 6);
      },
    });
    for (const [x, c] of [[-0.1, 'mango'], [0, 'berry'], [0.1, 'toxic']]) k.ball(c, [0.08, 0.08, 0.06], [x, 0.82, 0.02], { glow: true, line: false });

    cat(k.part('source', [-POD, 0.36, 0.04]), 'orange', '#d96f27');
    const copy = (i) => k.part(`copy${i}`, [POD, 0.36, 0.04]);
    cat(copy(0), 'goo', '#2f7550', { eyes: 3 });
    const bat = copy(1);
    cat(bat, 'grape', '#5d3a8a', {
      extra() {
        for (const s of [-1, 1]) bat.flat('#5d3a8a', [[0, 0], [s * 0.16, 0.2], [s * 0.21, 0.02], [s * 0.13, 0.03], [s * 0.1, -0.08]], 0.03, [s * 0.14, 0.24, -0.12]);
      },
    });
    const devil = copy(2);
    cat(devil, 'berry', '#8f2741', { extra() { for (const s of [-1, 1]) devil.tube('ink', [0.04, 0.005, 0.16], [s * 0.05, 0.64, 0.08], { tilt: [0, 0, s * -20], round: 0.004 }); } });
    const wrong = copy(3); // 印坏了，出来一颗爱心
    wrong.flat('pink', shapes.heart(0.24), 0.16, [0, 0.36, 0]);
    for (const s of [-1, 1]) wrong.ball('ink', [0.05, 0.08, 0.03], [s * 0.08, 0.36, 0.085], { line: false });
    k.part('flash', [POD, 0.36, 0.06]).lathe('white', [[0.37, 0], [0.37, 0.62], [0.28, 0.84], [0, 0.96]], [0, 0, 0], { glow: true, line: false });
    k.light({ at: [0, 1.2, 0.7], color: '#7fe3f0', reach: 2.6 });
  },
  // 每 9 秒印一只新的；被点到就马上印
  live(parts, t, night, since) {
    if (since < was) bonus++;
    was = since;
    const left = Math.min(since, t % 9);
    const which = (Math.floor(t / 9) + bonus) % COPIES;
    for (let i = 0; i < COPIES; i++) {
      const c = parts[`copy${i}`];
      c.visible = i === which;
      c.rotation.y = Math.sin(t * 0.8) * 0.35;
      c.scale.y = 1 + Math.sin(t * 2.4) * 0.02;
    }
    parts.flash.visible = left < 0.45 && Math.floor(left * 14) % 2 === 0;
    parts.source.rotation.y = Math.sin(t * 0.6) * 0.3;
    parts.source.rotation.z = left < 0.6 ? Math.sin(t * 50) * 0.05 : 0;
  },
};
