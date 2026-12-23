// 房间的门：能开、会响。晚上点它，会发生事情。
import * as THREE from 'three';
import { Kit } from './kit.js';
import { toObject } from './draw.js';
import { doorSound } from './door-sound.js';
import { buildFace } from './door-face.js';

const SKIN = '#e6e2cc';
const [WIDE, TALL] = [1.44, 2.42];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };
const span = (t, a, b) => clamp01((t - a) / (b - a));

export function buildDoor(room) {
  const { wall, at, color, note } = room.door;
  const s = wall === 'left' ? 1 : -1; // 门轴在离镜头远的一边，开了才看得到门缝
  const edge = room.edge ?? 'white';
  const k = new Kit();
  for (const x of [-0.785, 0.785]) k.box(edge, [0.13, 2.58, 0.16], [x, 0, 0.05], { round: 0.03 });
  k.box(edge, [1.7, 0.14, 0.16], [0, 2.44, 0.05], { round: 0.03 });
  k.box('#020103', [WIDE + 0.04, TALL + 0.04, 0.02], [0, 0, 0.012], { glow: true, line: false }); // 门后面什么都看不到

  // 门后面的东西，平时藏着
  const eyes = k.part('eyes', [-s * 0.4, 1.98, 0.035]);
  for (const x of [-0.12, 0.12]) {
    const roll = x > 0 ? -9 : 7;
    eyes.ball('#5e1a18', [0.158, 0.082, 0.02], [x, -0.041, -0.004], { glow: true, line: false, tilt: [0, 0, roll] });
    eyes.ball('#d8d0a8', [0.14, 0.064, 0.03], [x, -0.032, 0], { glow: true, line: false, tilt: [0, 0, roll] });
    eyes.ball('#6d766c', [0.046, 0.052, 0.03], [x - s * 0.01, -0.026, 0.006], { glow: true, line: false });
    eyes.ball('#050204', [0.02, 0.022, 0.03], [x - s * 0.01, -0.011, 0.012], { glow: true, line: false });
  }

  const leaf = k.part('leaf', [s * (WIDE / 2), 0, 0.05]);
  const mid = -s * (WIDE / 2);
  const free = -s * WIDE;
  leaf.box(color, [WIDE, TALL, 0.09], [mid, 0, 0.045], { round: 0.02 });
  for (const y of [0.2, 1.3]) {
    leaf.box('ink', [1.1, 0.94, 0.02], [mid, y, 0.092], { round: 0.01, line: false });
    leaf.box(color, [1.02, 0.86, 0.045], [mid, y + 0.04, 0.095], { round: 0.03 });
  }
  leaf.tube('gold', [0.05, 0.05, 0.03], [mid, 2.22, 0.1], { tilt: [90, 0, 0] });
  leaf.ball('ink', [0.05, 0.05, 0.04], [mid, 2.21, 0.12], { line: false });
  leaf.box('gold', [0.1, 0.26, 0.03], [free + s * 0.13, 0.98, 0.1], { round: 0.02 });
  leaf.ball('gold', [0.13, 0.13, 0.13], [free + s * 0.13, 1.06, 0.15]);

  // 门上的纸条，opened 之后会换一句
  const paper = { text: note, later: '我看见你了', opened: false };
  if (note) {
    leaf.picture({
      size: [0.62, 0.4],
      at: [mid + s * 0.02, 1.55, 0.15],
      tilt: [0, 0, -4],
      draw(c, w, h) {
        c.fillStyle = '#efe4c2';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(90,60,30,.18)';
        c.fillRect(0, h - 4, w, 4);
        c.fillStyle = 'rgba(150,140,110,.6)';
        c.fillRect(w / 2 - 9, 0, 18, 6);
        const text = paper.opened ? paper.later : paper.text;
        c.fillStyle = paper.opened ? '#7d0d18' : '#2b2030';
        c.font = `700 ${Math.min(19, 54 / [...text].length)}px "Hannotate SC", "HanziPen SC", "Kaiti SC", KaiTi, serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(text, w / 2, h / 2 + 2);
      },
    });
  }

  // 扒在门边的手指，一根一根绕出来
  for (let i = 0; i < 4; i++) {
    const long = [0.3, 0.42, 0.39, 0.27][i];
    const drop = [0.05, -0.01, -0.06, -0.11][i]; // 指尖张开
    const bend = [0.012, 0.03, 0.02, 0.008][i];
    const f = leaf.part(`finger${i}`, [free, 1.74 - i * 0.092, 0.045]);
    f.bar(SKIN, [-s * 0.026, -0.01, -0.07], [-s * 0.034, bend, 0.07], 0.022);
    f.bar(SKIN, [-s * 0.034, bend, 0.07], [s * long * 0.42, drop * 0.4 + bend, 0.115 + bend], 0.021, { end: 0.015 });
    f.ball(SKIN, [0.044, 0.044, 0.044], [s * long * 0.42, drop * 0.4 + bend - 0.022, 0.115 + bend]);
    f.bar(SKIN, [s * long * 0.42, drop * 0.4 + bend, 0.115 + bend], [s * long, drop, 0.07], 0.016, { end: 0.01 });
    f.bar('#1c0f10', [s * long, drop, 0.07], [s * (long + 0.075), drop - 0.02, 0.06], 0.011, { end: 0.002 });
  }

  const view = toObject(k);
  const middle = at + 0.85;
  if (wall === 'left') { view.object.position.set(0, 0, middle); view.object.rotation.y = Math.PI / 2; } else view.object.position.set(middle, 0, 0);
  view.object.userData.pick = { kind: 'door', view };
  const spot = (y, out = 0) => (wall === 'left' ? [out, y, middle] : [middle, y, out]);
  const fingers = [0, 1, 2, 3].map((i) => view.parts[`finger${i}`]);
  view.tick(0, false);
  return { view, s, paper, spot, fingers, leaf: view.parts.leaf, eyes: view.parts.eyes };
}

// 晚上隔一阵子敲一次门；有人来开，就 open()
// stage：主程序给的镜头、小人、声音等。still：访客要求减少动态，就只有温和的部分
export function haunt(door, stage, still) {
  const { renderer, life, sound, shut, bubble, whisper } = stage;
  const face = buildFace(renderer);
  let play = null;     // 正在发生的这一次
  let nextKnock = 12 + Math.random() * 6;
  let quietUntil = 0;  // 吓过以后，安静一阵子
  let knockAt = -10;
  let warm = false;
  hide();

  function hide() {
    door.leaf.rotation.y = 0;
    door.eyes.visible = false;
    for (const f of door.fingers) f.visible = false;
  }

  // 声音跟着音乐的开关走：关了就不出声
  function noise() {
    const ctx = sound();
    if (!ctx) return null;
    if (noise.ctx !== ctx) { noise.ctx = ctx; noise.box = doorSound(ctx); }
    return noise.box;
  }

  function open(t) {
    if (play || t < quietUntil) return false;
    play = { t: 0, done: new Set(), from: stage.camera() };
    bubble(null);
    shut(true);
    life.hold(door.spot(0).filter((_, i) => i !== 1));
    return true;
  }

  function close(t, scared) {
    hide();
    face.hide();
    whisper(null);
    shut(false);
    noise.box?.stop();
    life.release(t, scared ? '啊啊啊！' : null);
    door.paper.opened = true;
    door.view.redraw();
    stage.camera(play.from);
    play = null;
    quietUntil = t + 60;
    nextKnock = t + 90 + Math.random() * 40;
  }

  // 每一帧。回传要盖在画面上的黑暗有多深
  function step(dt, t, night) {
    if (!warm && t > 2) { warm = true; face.warm(); } // 先准备好，免得突脸时卡一下
    const shake = t - knockAt;
    if (!play) {
      door.leaf.rotation.y = shake < 1.3 ? door.s * Math.max(0, Math.sin(shake * 15)) * 0.022 * (shake % 0.42 < 0.12 ? 1 : 0) : 0;
      if (shake > 2.6 && knockAt > 0) { bubble(null); knockAt = -10; }
      if (night && t > nextKnock) {
        knockAt = t;
        nextKnock = t + 22 + Math.random() * 14;
        noise()?.knock();
        bubble('叩、叩、叩');
      }
      return;
    }

    const p = play;
    p.t += dt;
    const T = p.t;
    const once = (at, name, run) => { if (T >= at && !p.done.has(name)) { p.done.add(name); run(); } };

    // 镜头慢慢靠近门
    if (!still) stage.camera(null, ease(T / 5), p.from, door.spot(1.42));

    // 灯一盏一盏灭
    let dark = 0;
    [[0.6, 0.45], [1.35, 0.74], [2.2, 0.93]].forEach(([at, deep], i) => { if (T >= at) dark = deep; once(at, `lamp${i}`, () => noise()?.lamp(i)); });
    once(2.25, 'aside', () => life.aside(2.8)); // 趁全黑把挡在门口的人挪开
    once(2.3, 'drone', () => noise()?.drone(4.4));
    [2.7, 3.7, 4.55, 5.25, 5.8, 6.25].forEach((at, i) => once(at, `heart${i}`, () => noise()?.heart(0.5 + i * 0.1)));

    // 门开一条缝
    once(3.4, 'creak', () => noise()?.creak(2.5));
    const jerk = Math.sin(T * 7) * 0.012 * span(T, 3.4, 3.8) * (1 - span(T, 5.6, 6));
    door.leaf.rotation.y = door.s * (ease(span(T, 3.4, 6)) * 0.45 + jerk);

    // 手指绕出来，眼睛张开，然后全部不见
    const seen = T > 4.5 && T < 6.7;
    door.fingers.forEach((f, i) => {
      const k = ease(span(T, 4.5 + i * 0.16, 4.9 + i * 0.16));
      f.visible = seen && k > 0;
      f.rotation.y = -door.s * (1 - k) * 1.9;
    });
    door.eyes.visible = T > 5.35 && T < 6.7;
    door.eyes.scale.y = T > 6.15 && T < 6.3 ? 0.08 : ease(span(T, 5.35, 5.6)) + 0.001;

    const [x, y] = stage.toScreen(...door.spot(1.5));
    face.dark(dark, [x, y], stage.zoom() * 1.5, T);

    if (still) { if (T > 7.6) close(t, false); return; }

    // 安静……有人在你旁边吸一口气……
    once(7.55, 'breath', () => noise()?.breath());
    once(8.5, 'scream', () => noise()?.scream());
    if (T > 8.5 && T < 9.95) {
      const u = T - 8.5;
      face.show(u);
    } else if (T >= 9.95) {
      face.black();
      once(10.3, 'words', () => whisper(door.paper.later));
      once(11.7, 'quiet', () => whisper(null));
      if (T > 12.1) close(t, true);
    }
  }

  return {
    step,
    open,
    playing: () => !!play,
    ready: (t) => !play && t >= quietUntil,
    stop(t) { if (play) close(t, false); },
    draw: () => { if (play) face.draw(); },
    resize: face.resize,
  };
}
