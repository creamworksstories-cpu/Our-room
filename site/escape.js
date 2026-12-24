// 真正的真相：幻觉植入机上的 Liren 是纸板，真的 Liren 在网页外面。
// 真相露出来一会儿以后演一次，每次打开网页只演一次；离开那一层就全部恢复原状。
// 阿桄的机器和小人都没有被改掉，这里只是在他们外面再套一层。
import * as THREE from 'three';
import { Kit } from './kit.js';
import { buildPerson, pose } from './person.js';
import { toObject } from './draw.js';

const WAIT = 4.8;  // 真相露出来几秒后开始，先让他笑一会儿
const LEAN = 0.26; // 稍微从上面看他
const TOYS = 'Liren 的玩具箱';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const spring = (v) => (v <= 0 ? 0 : 1 - Math.exp(-5 * v) * Math.cos(11 * v)); // 会弹几下才停
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

const PEN = '<svg viewBox="0 0 24 76" width="24" height="76"><g stroke="#3a1f35" stroke-width="2.5" stroke-linejoin="round"><path d="M9 62h6l-3 11z" fill="#c22f3e"/><path d="M6 24h12v32l-3 7H9l-3-7z" fill="#fffaf0"/><rect x="5" y="3" width="14" height="24" rx="4" fill="#e23b4e"/></g></svg>';
const FIST = '<svg viewBox="0 0 60 84" width="60" height="84"><g fill="#ffdcc2" stroke="#6b4038" stroke-width="3">' + [3, 22, 41, 60].map((y, i) => `<rect x="3" y="${y}" width="${[44, 52, 51, 42][i]}" height="21" rx="10.5"/>`).join('') + '</g></svg>';

// 手上那杯奶茶
function tea(hand) {
  hand.tube('#dba877', [0.075, 0.1, 0.22], [0, -0.05, 0.09]);
  for (let i = 0; i < 7; i++) hand.ball('ink', [0.042, 0.042, 0.042], [Math.cos(i * 2.4) * 0.07, -0.04 + (i % 3) * 0.03, 0.09 + Math.sin(i * 2.4) * 0.07], { line: false });
  hand.tube('white', [0.108, 0.108, 0.03], [0, 0.17, 0.09]);
  hand.bar('pink', [0, 0.18, 0.09], [0.03, 0.36, 0.07], 0.018);
}

// 纸板：正面是压扁的 Liren，背面写着「假的」
function buildCutout(def) {
  const front = toObject(buildPerson(def), { shaded: false });
  for (let i = 0; i < 40; i++) pose(front.parts, 'sit', 1.2, 0);
  const k = new Kit();
  const edge = [[-0.27, 0.2], [0.27, 0.2], [0.25, 0.72]];
  for (let i = 0; i <= 16; i++) { const a = -0.75 + (i / 16) * (Math.PI + 1.5); edge.push([Math.cos(a) * 0.5, 1.16 + Math.sin(a) * 0.52]); }
  edge.push([-0.25, 0.72]);
  k.flat('#c99a63', edge, 0.05, [0, 0, -0.075]);
  k.picture({
    size: [0.84, 1.36], at: [0, 0.24, -0.106], tilt: [0, 180, 0],
    draw(c, w, h) {
      c.clearRect(0, 0, w, h);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#c22f3e';
      c.font = '900 36px "PingFang SC", "Microsoft YaHei", sans-serif';
      c.fillText('假的', w / 2, 48);
      c.fillStyle = '#6b4526';
      c.font = '700 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      c.fillText('Liren 留', w / 2, 76);
      // 胶带
      c.fillStyle = 'rgba(255,250,225,.75)';
      c.save(); c.translate(w / 2, 104); c.rotate(-0.2); c.fillRect(-19, -5, 38, 10); c.restore();
    },
  });
  const board = toObject(k, { shaded: false });
  const object = new THREE.Group();
  object.add(front.object, board.object);
  return { object, front: front.object, board: board.object, tick: (t) => { front.tick(t); board.tick(t); } };
}

// 声音全部当场合成
function noises(ctx) {
  const out = ctx.createGain();
  out.gain.value = 0.5;
  out.connect(ctx.destination);
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const fade = (loud, long, at) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + long); g.connect(out); return g; };
  const tone = (from, to, long, loud, type = 'sine', wait = 0) => { const at = ctx.currentTime + wait; const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + long); o.connect(fade(loud, long, at)); o.start(at); o.stop(at + long + 0.05); };
  const puff = (hz, q, long, loud, wait = 0, to = hz) => { const at = ctx.currentTime + wait; const s = ctx.createBufferSource(); s.buffer = hiss; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(hz, at); f.frequency.exponentialRampToValueAtTime(to, at + long); s.connect(f); f.connect(fade(loud, long, at)); s.start(at, Math.random() * 0.5); s.stop(at + long + 0.05); };
  return {
    creak: () => tone(190, 260, 0.16, 0.12, 'sawtooth'),
    slap: () => { puff(1500, 0.8, 0.13, 0.9); tone(240, 90, 0.12, 0.5); },
    fall: () => tone(900, 260, 0.45, 0.16, 'triangle'),
    boing: () => { tone(120, 330, 0.12, 0.45); tone(300, 170, 0.35, 0.25, 'sine', 0.11); },
    flip: () => { puff(500, 1.2, 0.5, 0.5, 0, 2400); puff(1300, 0.9, 0.1, 0.8, 0.5); },
    fling: () => puff(700, 2, 0.4, 0.4, 0, 2600),
    scratch: () => puff(3200 + Math.random() * 1600, 3, 0.1, 0.4),
    rise: () => { tone(48, 92, 1.5, 0.7); puff(120, 0.8, 1.5, 0.7); },
    clunk: () => { puff(500 + Math.random() * 1500, 2.5, 0.09, 0.8); tone(170 + Math.random() * 120, 80, 0.1, 0.35, 'triangle'); },
    sip: () => puff(900, 5, 0.6, 0.18, 0, 1700),
  };
}

// stage：主程序给的东西。who 是外面那个人的写法（平常的样子）。still：访客要求减少动态，就直接看到结果
export function buildEscape(stage, def, still) {
  const { view, labels, title, truth, news, toScreen, room, put } = stage;
  const sign = title.querySelector('h1');
  const count = title.querySelector('p');
  let world = null;   // 外面的画布、灯光和 Liren
  let armed = 0;
  let play = null;    // 正在演
  let over = false;   // 演完了，Liren 坐在牌子上
  let seen = false;   // 这次打开网页已经演过了
  let entered = 0;

  function noise() {
    const ctx = stage.sound();
    if (!ctx) return null;
    if (noise.ctx !== ctx) { noise.ctx = ctx; noise.box = noises(ctx); }
    return noise.box;
  }

  // ---- 外面 ----
  function prepare() {
    const canvas = el('canvas', 'outside');
    canvas.hidden = true;
    view.before(canvas);
    const layer = el('div', 'outside-words');
    document.body.append(layer);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fff6e6', '#e8b7a0', 1.7));
    const sun = new THREE.DirectionalLight('#fff3d8', 2.1);
    sun.position.set(-4, 8, 9);
    scene.add(sun);
    const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -3000, 3000);
    // 平常的衣服，手上多一杯奶茶
    const man = toObject(buildPerson({ ...def, wear(h) { def.wear?.(h); tea(h.body.parts.armR.part('held', [-0.105, -0.26, 0.04])); } }), { shaded: false });
    const tilt = new THREE.Group();
    tilt.rotation.x = LEAN;
    tilt.add(man.object);
    scene.add(tilt);
    const bubble = el('div', 'say loud');
    const echo = el('div', 'say'); // 房间缩小的时候，里面的人说的话
    const pen = el('div', 'pen');
    pen.innerHTML = PEN;
    const fists = [0, 1].map((i) => { const f = el('div', `fist${i ? ' right' : ''}`); f.innerHTML = FIST; return f; });
    for (const e of [bubble, echo, pen, ...fists]) { e.hidden = true; layer.append(e); }
    canvas.onclick = () => { if (over) tell(['干嘛，我在放假', '你也想出来吗？', '珍珠，好吃', '里面那个阿桄，送你'][Math.floor(Math.random() * 4)], 2.6); };
    world = { canvas, layer, renderer, scene, camera, man, tilt, bubble, echo, pen, fists, rect: null, line: 0 };
    frame([0, 0, 64, 64]);
    renderer.compile(scene, camera);
  }
  // 画布只盖住需要的那一块
  function frame(rect) {
    const w = world;
    if (w.rect && rect.every((v, i) => Math.abs(v - w.rect[i]) < 0.5)) return;
    const [x, y, wide, high] = rect.map(Math.round);
    if (!w.rect || w.rect[2] !== wide || w.rect[3] !== high) w.renderer.setSize(wide, high);
    w.canvas.style.transform = `translate(${x}px, ${y}px)`;
    Object.assign(w.camera, { left: x, right: x + wide, top: -y, bottom: -y - high });
    w.camera.updateProjectionMatrix();
    w.rect = [x, y, wide, high];
  }
  const tell = (line, long = 2.3) => { Object.assign(world.bubble, { hidden: !line, textContent: line ?? '' }); world.line = long; };
  const small = () => (innerWidth > 860 ? 82 : 60);          // 坐在牌子上时，1 格是几个像素
  const drop = () => small() * 1.42;                          // 牌子要往下让多少，他才坐得下
  const perch = () => 22 + small() * (innerWidth > 860 ? 2.55 : 2.75); // 坐在牌子的哪里

  // 站的位置用屏幕像素：脚底在 (x, y)，1 格是 s 像素
  function place(x, y, s, act, t, more) {
    const { man, tilt } = world;
    tilt.position.set(x, -y, 0);
    tilt.scale.setScalar(s);
    pose(man.parts, act, t, 0);
    more?.(man.parts);
    man.tick(t);
  }
  function seated(t, dip = 0) {
    const s = small();
    const top = title.offsetTop + dip;
    const [x, y] = [perch(), top + 5 + s * 0.3];
    frame([x - s * 1.3, 0, s * 2.6, y + s * 0.7]);
    const sip = t % 9 > 6.6 && t % 9 < 8.2 && world.bubble.hidden;
    if (sip && !world.sip) noise()?.sip();
    world.sip = sip;
    place(x, y, s, 'sit', t, (p) => {
      p.legL.rotation.x = -0.85 + Math.sin(t * 2.6) * 0.3;
      p.legR.rotation.x = -0.85 - Math.sin(t * 2.6) * 0.3;
      p.armR.rotation.x += ((sip ? -1.9 : -0.75) - p.armR.rotation.x) * 0.3;
      p.armR.rotation.z = sip ? 0.35 : 0.1;
      p.head.rotation.y = 0.28;
    });
    put(world.bubble, x, y - s * 1.55, true);
    // 上面没位置，话就放在他右边
    const side = x + s * 0.62;
    world.bubble.style.transform = `translate(${Math.round(Math.min(side, innerWidth - world.bubble.offsetWidth - 8))}px, ${Math.round(Math.max(8, y - s * 1.35))}px)`;
  }

  // ---- 房间里 ----
  const speak = (p, line, t, long = 2.2) => { if (p) Object.assign(p, { line, hush: t + long, sayAt: t + 60 }); };

  function begin(t) {
    if (!world) prepare();
    const { life, views, by } = stage.floor();
    const him = life.folk.find((p) => p.cage?.sit);
    const foe = life.folk.find((p) => p.id === by);
    if (!him || !foe) return;
    seen = true;
    stage.quiet();
    const cut = buildCutout(him.def);
    cut.object.position.copy(him.view.object.position);
    him.view.object.parent.add(cut.object);
    him.view.object.visible = false;
    him.line = null;
    him.sayAt = Infinity;
    foe.puppet = true;
    Object.assign(foe, { path: [], goal: null, seat: null, h: 0, line: null, sayAt: Infinity });
    const entry = [...news.querySelectorAll('li')].filter((li) => li.querySelector('small')?.textContent.startsWith(`${foe.def.name}，`));
    play = {
      t: 0, done: new Set(), him, foe, foeDef: foe.def, cut, from: [foe.x, foe.y], view: stage.look.now(),
      name: sign.textContent, count: count.textContent, tag: truth.textContent,
      entry: entry.find((li) => li.firstChild.textContent.includes('真相')) ?? entry[0],
      shaken: views.filter((v) => v.place.kind !== 'wall' && v.place.kind !== 'rug').map((v, i) => ({ o: v.object, at: v.object.position.clone(), lag: (i * 0.37) % 1 })),
    };
    him.tag.textContent = '纸板';
    if (still) { finish(t); return; }
  }

  // 牌子翻面
  function rename() {
    sign.textContent = TOYS;
    count.textContent = `${play.count.split(' ')[0]} 样玩具，1 个${play.foe.def.name}`;
    truth.textContent = '真正的真相：Liren 一直在外面';
    truth.hidden = false;
    truth.classList.add('real', 'final');
  }
  // 日记那一条：k 是红笔划到哪里了
  function cross(k) {
    const li = play.entry;
    if (!li) return;
    if (!play.ink) {
      play.ink = el('span', 'crossed', li.firstChild.textContent);
      play.text = li.firstChild;
      li.replaceChild(play.ink, li.firstChild);
    }
    play.ink.style.backgroundSize = `${clamp(k) * 100}% 3px`;
    if (k >= 1 && !play.note) { play.note = el('em', 'scrawl', '骗人的。Liren 批'); play.ink.after(play.note); }
  }

  // 演完：房间复原，Liren 坐回牌子上
  function finish(t) {
    const p = play;
    stage.look.fit();
    for (const s of p.shaken) s.o.position.copy(s.at);
    view.style.transform = labels.style.transform = '';
    document.body.classList.remove('boxed');
    p.cut.front.scale.z = 0.07;
    p.cut.board.visible = true;
    p.cut.object.rotation.set(0, p.him.face + Math.PI, 0.16);
    rename();
    cross(1);
    if (!play.opened) news.classList.remove('open');
    sign.style.transform = '';
    const [x, y] = p.landed ?? p.from;
    p.foe.view.object.rotation.set(0, p.foe.face, 0);
    Object.assign(p.foe, { puppet: false, x, y, h: 0, act: 'idle', until: t + 2, def: { ...p.foe.def, says: ['外面……有人在看我', '我的真相……是假的？', '放我出去！', '嘘，他还坐在上面', '谁在摇我的房间？！'] }, sayAt: t + 3 });
    for (const e of [world.echo, world.pen, ...world.fists]) e.hidden = true;
    world.canvas.hidden = false;
    world.canvas.classList.add('front');
    world.canvas.classList.toggle('tap', true);
    title.style.transform = `translateY(${drop()}px)`;
    over = true;
    tell('下次记得看上面', 4);
  }

  // 全部恢复成原来的样子
  function leave() {
    armed = 0;
    if (!play) return;
    const p = play;
    for (const s of p.shaken) s.o.position.copy(s.at);
    p.cut.object.removeFromParent();
    p.him.view.object.visible = true;
    p.him.tag.textContent = p.him.def.name;
    p.him.sayAt = 0;
    p.foe.puppet = false;
    p.foe.def = p.foeDef;
    p.foe.view.object.rotation.set(0, p.foe.face, 0);
    if (p.ink) { p.entry.replaceChild(p.text, p.ink); p.note?.remove(); }
    if (!p.opened) news.classList.remove('open');
    sign.textContent = p.name;
    count.textContent = p.count;
    truth.textContent = p.tag;
    truth.classList.remove('final');
    for (const e of [title, sign, view, labels]) { e.style.transform = ''; e.style.transformOrigin = ''; }
    document.body.classList.remove('boxed');
    world.canvas.hidden = true;
    world.canvas.classList.remove('front', 'tap');
    for (const e of [world.bubble, world.echo, world.pen, ...world.fists]) e.hidden = true;
    play = null;
    over = false;
  }

  // ---- 一幕一幕演 ----
  function act(dt, t) {
    const p = play;
    p.t += dt;
    const T = p.t;
    const { him, foe, cut } = p;
    const once = (at, name, run) => { if (T >= at && !p.done.has(name)) { p.done.add(name); run(); } };
    const within = (a, b) => T >= a && T < b;
    // 镜头先推近看纸板，再退回来看整个房间
    if (T < 4) {
      const near = stage.look.at(him.x, him.h + 1, him.y, innerWidth > 860 ? 2.1 : 2.5);
      const [a, b, k] = T < 2.9 ? [p.view, near, ease(T / 0.7)] : [near, stage.look.whole(), ease((T - 2.9) / 0.8)];
      stage.look.set({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, zoom: a.zoom * (b.zoom / a.zoom) ** k });
    } else once(4, 'whole', stage.look.fit);

    // 一、纸板
    const wobble = clamp(T / 1.1) * Math.exp(-Math.max(0, T - 1.1) * 9);
    const spin = spring((T - 1.1) * 1.5);
    cut.front.scale.z = Math.max(0.07, 1 - T * 9);
    cut.board.visible = T > 0.1;
    cut.object.rotation.set(0, him.face + spin * Math.PI, Math.sin(T * 17) * 0.1 * wobble + spin * 0.16);
    [0.1, 0.38, 0.62, 0.82, 0.98].forEach((at, i) => once(at, `creak${i}`, () => noise()?.creak()));
    once(1.1, 'slap', () => noise()?.slap());

    // 房间里的他
    foe.want = T < 3.6 ? 1.6 : Math.PI / 4;
    foe.act = within(1.7, 3.3) || within(13.4, 15) ? 'ouch' : within(8.6, 10.6) ? 'stab' : 'idle';
    once(1.7, 'what', () => speak(foe, '……纸板？！', t));
    once(8.6, 'no', () => speak(foe, '不可能！你在机器上！', t));
    once(13.4, 'mine', () => speak(foe, '我的实验室！！', t));

    // 二、从网页上面掉下来，坐在牌子上
    const fell = T - 5.2;
    const up = T - 20.1; // 跳下去
    if (T < 21) {
      const dip = drop() * spring(fell) * (1 - ease(up / 0.4));
      title.style.transform = `translateY(${dip}px)`;
      const on = T >= 4.7;
      world.canvas.hidden = !on && T < 3.6;
      world.canvas.classList.add('front');
      if (T >= 3.6 && !on) { frame([0, 0, 8, 8]); }
      if (on && T < 5.2) {
        const s = small();
        const y = title.offsetTop + 5 + s * 0.3;
        frame([perch() - s * 1.3, 0, s * 2.6, y + s * 0.7 + drop()]);
        place(perch(), y - (1 - ((T - 4.7) / 0.5) ** 2) * s * 2.6, s, 'ouch', t);
      } else if (on && up < 0) seated(t, dip);
      else if (on) {
        const s = small();
        const y = title.offsetTop + drop() + 5 + s * 0.3;
        frame([perch() - s * 1.3, 0, s * 2.6, innerHeight]);
        place(perch() + up * 40, y - up * s * 7 + up * up * s * 24, s, 'laugh', t);
      }
    }
    once(3.6, 'hey', () => { tell('喂，看上面', 1.4); world.bubble.style.transform = `translate(${Math.round(perch() - 40)}px, 8px)`; });
    once(4.7, 'fall', () => noise()?.fall());
    once(5.2, 'land', () => noise()?.boing());
    once(6.1, 'line1', () => tell('那是我剪的纸板，像吧'));
    once(10.7, 'line2', () => tell('这牌子，挂错了', 1.5));

    // 三、翻牌子
    if (within(12, 13)) {
      const k = clamp((T - 12) / 0.7);
      if (k > 0.5) once(12, 'rename', rename);
      const a = k < 0.5 ? k * 180 : (k - 1) * 180;
      sign.style.transformOrigin = '50% 60%';
      sign.style.transform = `perspective(500px) rotateX(${a}deg)`;
    } else sign.style.transform = '';
    once(12, 'flip', () => noise()?.flip());
    if (T >= 13) once(13, 'renamed', () => { if (sign.textContent !== TOYS) rename(); });

    // 四、划掉日记
    once(15.2, 'line3', () => { tell(p.entry ? '日记也写错了' : '还不错吧', 1.8); if (p.entry && getComputedStyle(news).display === 'none') news.classList.add('open'); else p.opened = news.classList.contains('open'); });
    if (p.entry && within(16.2, 19)) {
      const list = news.querySelector('ol');
      once(16.2, 'fling', () => { list.scrollTop = Math.max(0, p.entry.offsetTop - list.offsetTop - 12); world.pen.hidden = false; noise()?.fling(); });
      const box = (p.ink ?? p.entry).getBoundingClientRect();
      const fly = ease((T - 16.2) / 0.6);
      const k = clamp((T - 16.8) / 1.3);
      if (T >= 16.8) cross(k);
      const rows = Math.max(1, Math.round(box.height / 24));
      const row = Math.min(rows - 1, Math.floor(k * rows));
      const [tx, ty] = [box.left + ((k * rows) % 1 || (k >= 1 ? 1 : 0)) * box.width, box.top + (row + 0.55) * (box.height / rows)];
      const [sx, sy] = [perch() + small() * 0.5, title.offsetTop + drop() - 30];
      const gone = Math.max(0, T - 18.2);
      world.pen.style.transform = `translate(${sx + (tx - sx) * fly - 12}px, ${sy + (ty - sy) * fly - Math.sin(fly * Math.PI) * 90 - 72 + gone * gone * 1600}px) rotate(${(1 - fly) * 540 + 28 + gone * 300}deg)`;
      if (within(16.8, 18.1)) for (let i = 0; i < 9; i++) once(16.8 + i * 0.145, `scratch${i}`, () => noise()?.scratch());
    }
    if (T >= 19) { world.pen.hidden = true; }
    once(18.4, 'line4', () => tell('好了，来玩玩具', 1.6));
    once(20.1, 'hop', () => { noise()?.fall(); if (!p.opened) news.classList.remove('open'); });

    // 五、整个房间被拿起来
    if (T >= 21) box(T, t, p, once, within);
    if (T >= 38.2) finish(t);
  }

  function box(T, t, p, once, within) {
    const { foe } = p;
    const w = world;
    const wide = innerWidth > 860;
    const area = room(); // 房间现在在屏幕上的位置
    const held = ease((T - 21) / 1.1) * (1 - ease((T - 36.2) / 1)); // 拿在手上几成
    const swing = within(26, 30.2) ? Math.sin((T - 26) * 5.6) * ease((T - 26) / 0.5) * ease((30.2 - T) / 0.5) : 0;
    const mid = area.x;
    const low = innerHeight * (wide ? 0.74 : 0.65);  // 拿着的时候，房间的中心在多低
    const s = Math.min((area.w * (wide ? 0.5 : 0.72)) / 0.8, (low - 50) / 1.1); // 巨大的他，1 格是几个像素
    const size = 1 - held * (1 - (s * 0.8) / area.w);
    const [bx, by] = [mid + swing * 46, area.y + (low - area.y) * held - Math.abs(swing) * 22 - Math.sin(clamp((T - 21) / 1.1) * Math.PI) * 20];
    const turn = swing * 0.24;
    const css = `translate(${bx - area.x}px, ${by - area.y}px) rotate(${turn}rad) scale(${size})`;
    for (const e of [view, labels]) { e.style.transformOrigin = `${area.x}px ${area.y}px`; e.style.transform = css; }
    const through = (px, py) => { const [dx, dy] = [(px - area.x) * size, (py - area.y) * size]; return [bx + dx * Math.cos(turn) - dy * Math.sin(turn), by + dx * Math.sin(turn) + dy * Math.cos(turn)]; };
    document.body.classList.toggle('boxed', held > 0.05);

    // 巨大的 Liren 从下面冒出来，两只手抓着房间
    const rise = ease((T - 21.3) / 1.3) * (1 - ease((T - 36) / 0.9));
    const lean = ease((T - 30.9) / 0.8) * (1 - ease((T - 35.6) / 0.5)); // 说最后那句时凑近一点
    const feet = low + s * 0.4 + (1 - rise) * innerHeight * 1.1 + lean * s * 0.045;
    w.canvas.hidden = rise <= 0;
    w.canvas.classList.remove('front');
    if (rise > 0) {
      frame([0, 0, innerWidth, innerHeight]);
      place(mid + swing * 20, feet, s * (1 + lean * 0.06), 'idle', t, (q) => {
        if (q.held) q.held.visible = false;
        q.armL.rotation.set(-0.35, 0, 0.64 + swing * 0.12);
        q.armR.rotation.set(-0.35, 0, -0.64 + swing * 0.12);
        q.head.rotation.set(0.2 + lean * 0.06, swing * 0.12, swing * -0.08);
      });
    }
    w.fists.forEach((f, i) => {
      f.hidden = rise < 0.75;
      const [x, y] = through(area.x + (i ? 0.5 : -0.5) * area.w, area.y - area.h * 0.005);
      const k = s / 360;
      f.style.transform = `translate(${x - 30 - (i ? -4 : 4)}px, ${y - 42}px) rotate(${turn}rad) scale(${i ? -k : k}, ${k})`;
    });
    put(w.bubble, wide ? Math.min(mid + s * 0.62, innerWidth - 440) : mid, wide ? feet - s * 1.05 : Math.max(180, feet - s * 1.45), true);
    once(21, 'rise', () => { stage.quiet(); noise()?.rise(); tell(null); });
    once(25, 'line5', () => tell('坐稳了哦', 1.6));
    once(31, 'last1', () => tell('你控制的，是房间里的我', 2.5));
    once(33.7, 'last2', () => tell('我在外面', 2.4));

    // 里面的东西跟着晃，他飞来飞去
    const loose = within(26, 30.4);
    for (const q of p.shaken) {
      const k = loose ? Math.sin((T - 26) * 5.6 - 0.6 - q.lag * 0.7) * 0.26 * ease((T - 26) / 0.5) * ease((30.4 - T) / 0.5) : 0;
      q.o.position.set(q.at.x + k * Math.SQRT1_2, q.at.y + Math.abs(k) * 0.5, q.at.z - k * Math.SQRT1_2);
    }
    if (loose) for (let i = 0; i < 15; i++) once(26.2 + i * 0.27, `clunk${i}`, () => noise()?.clunk());
    const o = foe.view.object;
    const spot = stage.spot(4.6, 6.4);
    if (T >= 26 && T < 30.8) {
      const a = (T - 26) * 5.6 - 0.8;
      const go = ease((T - 26) / 0.5);
      const land = ease((T - 30) / 0.7);
      const [ax, ay] = [5.2 + Math.sin(a) * 2.7 * Math.SQRT1_2, 5.6 - Math.sin(a) * 2.7 * Math.SQRT1_2];
      const mix = (from, air, to) => (from + (air - from) * go) * (1 - land) + to * land;
      foe.act = 'ouch';
      foe.x = mix(p.from[0], ax, spot[0]);
      foe.y = mix(p.from[1], ay, spot[1]);
      foe.h = mix(0, 1.5 + Math.abs(Math.cos(a)) * 0.7, 0);
      o.rotation.set(0, foe.face, go * (1 - land) * a * 1.1);
    } else if (T >= 30.8) {
      [foe.x, foe.y] = p.landed = spot;
      foe.h = 0;
      foe.act = 'charred';
      o.rotation.set(0, foe.face, Math.sin(T * 5) * 0.09 * (1 - clamp((T - 36) / 1))); // 站都站不稳
    }
    o.position.set(foe.x, foe.h, foe.y);
    const cry = within(23.2, 25) ? '上面……有一张好大的脸' : loose ? '啊啊啊啊啊——' : within(31.6, 35.8) ? '……' : null;
    w.echo.hidden = !cry;
    if (cry) { w.echo.textContent = cry; put(w.echo, ...through(...toScreen(foe.x, foe.h + 1.5, foe.y)), true); }

    // 放回去以后，又坐回牌子上
    if (T >= 37.2) {
      w.canvas.hidden = false;
      w.canvas.classList.add('front');
      const dip = drop() * spring((T - 37.6) * 1.2);
      title.style.transform = `translateY(${dip}px)`;
      if (T < 37.6) { const u = small(); frame([perch() - u * 1.3, 0, u * 2.6, title.offsetTop + u + drop()]); place(perch(), title.offsetTop + 5 + u * 0.3 - (1 - ((T - 37.2) / 0.4) ** 2) * u * 2.6, u, 'ouch', t); } else seated(t, dip);
      if (w.man.parts.held) w.man.parts.held.visible = true;
      once(37.6, 'land2', () => noise()?.boing());
    }
  }

  return {
    // 真相刚露出来
    arm(t) { armed = seen ? 0 : t + WAIT; },
    disarm() { armed = 0; },
    on: () => !!play,
    playing: () => !!play && !over,
    // 演完以后再去点机器
    nag() { if (over) tell(['按啊，没插电', '那台现在是摆设', '再按也不会换的'][Math.floor(Math.random() * 3)], 2.4); },
    skip(t) { if (play && !over) { tell(null); finish(t); } },
    leave,
    resize() { if (world) world.rect = null; },
    step(dt, t) {
      entered += dt;
      if (!seen && !world && entered > 2) prepare(); // 先准备好，免得他出场时卡一下
      if (armed && t > armed) { armed = 0; begin(t); }
      if (!play) return;
      play.cut.tick(t);
      if (world.line > 0 && (world.line -= dt) <= 0) world.bubble.hidden = true;
      if (!over) act(dt, t);
      else { title.style.transform = `translateY(${drop()}px)`; seated(still ? 1 : t, drop()); }
      if (!world.canvas.hidden) world.renderer.render(world.scene, world.camera);
    },
  };
}
