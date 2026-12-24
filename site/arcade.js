// 街机打开后的画面：「躲电击」这个小游戏，和排行榜。规则在 dodge.js，分数存在 scores.js。
// 阿桄和 Liren 直接用房间里的小人，他们换了造型，游戏里也会跟着换。
import * as THREE from 'three';
import { newGame, step, warning, titleOf, LANES, LIVES } from './dodge.js';
import { createScores, champion, FACES, NAMES, whoIs, nameOf } from './scores.js';
import { buildPerson, pose } from './person.js';
import { toObject } from './draw.js';
import { inRoom } from './layout.js';

const [W, H] = [360, 458];     // 画面里的尺寸，实际大小看屏幕
const [LEFT, FLOOR] = [30, 372]; // 培养舱左边、地板的高度
const LANE = (W - LEFT * 2) / LANES;
const SOOT = [1, 0.55, 0.24, 0.05];
const TAUNTS = ['电你哦', '往哪里跑', '拉闸咯～', '再来一次！', '站好别动', '这次更大力', '钥匙在我这里'];
const LABEL = { ...NAMES, none: '访客' };
const COLOR = { aguang: '#8b8fb8', friend: '#f39bbd', owner: '#41614f', none: '#c0ad99' };
const FONT = '"PingFang SC", "Microsoft YaHei", sans-serif';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// 小人拍成一张会动的图，贴进画面
function buildActor(def, px) {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(px, px, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#f2f4ff', '#8e7fb8', 1.9));
  const sun = new THREE.DirectionalLight('#fff3d8', 1.9);
  sun.position.set(-3, 6, 8);
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-1, 1, 1.86, -0.14, -20, 20);
  camera.position.set(0, 0.35, 2);
  camera.lookAt(0, 0, 0);
  const view = toObject(buildPerson(def), { shaded: false });
  scene.add(view.object);
  const skin = [];
  const eyes = new Set();
  view.parts.eyes?.traverse((o) => eyes.add(o));
  view.object.traverse((o) => { if (o.material?.color && o.material.vertexColors && !eyes.has(o)) { o.material = o.material.clone(); skin.push(o.material); } });
  return {
    canvas,
    draw(act, t, face, left = 1) {
      view.object.rotation.y += (face - view.object.rotation.y) * 0.3;
      pose(view.parts, act, t, 0);
      try { def.live?.(view.parts, t, act, 0.016); } catch { /* 配件不会动也能玩 */ }
      if (view.parts.held) view.parts.held.visible = false;
      for (const m of skin) m.color.setRGB(left, left * (0.86 + 0.14 * left), left * (0.8 + 0.2 * left));
      view.tick(t, false);
      renderer.render(scene, camera);
      return canvas;
    },
    free() { for (const m of skin) m.dispose(); view.object.traverse((o) => o.geometry?.dispose()); renderer.dispose(); renderer.forceContextLoss(); },
  };
}

// 声音当场合成
function sounds(ctx) {
  const out = ctx.createGain();
  out.gain.value = 0.35;
  out.connect(ctx.destination);
  const tone = (a, b, long, loud, type = 'square', wait = 0) => {
    const at = ctx.currentTime + wait;
    const [o, g] = [ctx.createOscillator(), ctx.createGain()];
    o.type = type;
    o.frequency.setValueAtTime(a, at);
    o.frequency.exponentialRampToValueAtTime(b, at + long);
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    o.connect(g); g.connect(out);
    o.start(at); o.stop(at + long + 0.02);
  };
  return {
    warn: () => { tone(520, 520, 0.07, 0.2); tone(520, 520, 0.07, 0.2, 'square', 0.13); },
    dodge: () => tone(110, 60, 0.28, 0.4, 'sawtooth'),
    close: () => { tone(700, 1100, 0.09, 0.25, 'triangle', 0.05); tone(1100, 1500, 0.12, 0.25, 'triangle', 0.14); },
    double: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 0.25, 'triangle', 0.1 + i * 0.09)),
    tea: () => tone(620, 980, 0.1, 0.3, 'triangle'),
    honey: () => [660, 880, 1180].forEach((f, i) => tone(f, f, 0.14, 0.28, 'sine', i * 0.08)),
    stun: () => tone(300, 90, 0.3, 0.35, 'triangle'),
    block: () => tone(900, 300, 0.3, 0.3, 'sine'),
    burn: () => { tone(220, 50, 0.55, 0.6, 'sawtooth'); tone(1500, 200, 0.3, 0.25, 'square'); },
    over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.97, 0.24, 0.3, 'triangle', 0.4 + i * 0.2)),
  };
}

// stage：{ people, sound(), still, opened(), closed(), won(row) }
export function buildArcade(stage) {
  let store = null;
  try { store = window.localStorage; } catch { /* 浏览器不给存 */ }
  const scores = createScores({ store, fetch: (...a) => fetch(...a) });
  const GAME = 'dodge';
  let ui = null;
  let game = null;   // 正在玩的这一局
  let actors = null;
  let floats = [];   // 跳出来的字
  let shock = 0;     // 画面震几下
  let taunt = '';
  let raf = 0;
  let last = 0;
  let clock = 0;
  let which = 'week';
  let returnTo = null;
  const keys = new Set();
  const press = new Map(); // 手指：按着左边还是右边
  let noise = null;
  const play = (name) => { const ctx = stage.sound(); if (!ctx) return; if (noise?.ctx !== ctx) noise = { ctx, ...sounds(ctx) }; noise[name]?.(); };

  function build() {
    const root = el('div', 'arcade');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '躲电击');
    root.hidden = true;
    const box = el('div', 'cabinet');
    const top = el('header');
    const close = el('button', 'x', '×');
    close.setAttribute('aria-label', '关掉游戏');
    close.onclick = shut;
    top.append(el('h2', '', '躲电击'), close);
    const screen = el('div', 'screen');
    const canvas = el('canvas');
    canvas.setAttribute('aria-label', '游戏画面：左右移动，躲开亮红灯的地板');
    const panel = el('div', 'panel');
    screen.append(canvas, panel);
    const pads = el('div', 'pads');
    for (const [way, label, name] of [[-1, '◀', '往左'], [1, '▶', '往右']]) {
      const b = el('button', '', label);
      b.setAttribute('aria-label', name);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); press.set(e.pointerId, way); });
      for (const type of ['pointerup', 'pointercancel']) b.addEventListener(type, (e) => press.delete(e.pointerId));
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      pads.append(b);
    }
    canvas.addEventListener('pointerdown', (e) => { const r = canvas.getBoundingClientRect(); canvas.setPointerCapture(e.pointerId); press.set(e.pointerId, e.clientX < r.left + r.width / 2 ? -1 : 1); });
    canvas.addEventListener('pointermove', (e) => { if (!press.has(e.pointerId)) return; const r = canvas.getBoundingClientRect(); press.set(e.pointerId, e.clientX < r.left + r.width / 2 ? -1 : 1); });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => press.delete(e.pointerId));
    box.append(top, screen, pads);
    root.append(box);
    document.body.append(root);
    ui = { root, box, canvas, panel, pads, c: canvas.getContext('2d') };
  }

  // ---- 排行榜 ----
  function boardView(mark) {
    const wrap = el('div', 'board');
    const tabs = el('div', 'tabs');
    const list = el('ol');
    const note = el('p', 'hint');
    const load = async () => {
      for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.which === which);
      list.replaceChildren(el('li', 'empty', '正在看榜…'));
      const asked = which;
      const { rows, live, offline } = await scores.top(GAME, asked);
      if (asked !== which) return;
      list.replaceChildren(...rows.map((r, i) => {
        const me = scores.me();
        const li = el('li', whoIs(r) === whoIs({ f: me.face, p: me.id }) ? 'me' : '');
        const face = el('i', '', (LABEL[r.f] ?? LABEL.none)[0]);
        face.style.background = COLOR[r.f] ?? COLOR.none;
        li.append(el('b', '', `${i + 1}`), face, el('span', '', nameOf(r) || '还没取名'), el('em', '', `${r.s}`));
        return li;
      }));
      if (!rows.length) list.append(el('li', 'empty', asked === 'week' ? '这星期还没有人上榜' : '还没有人上榜'));
      note.textContent = live ? '每人只算最高分，本周榜每周一重新开始' : offline ? '暂时连不上大家的榜，先显示你自己的' : '大家的榜还没接上，先记在这台设备里';
    };
    for (const [id, label] of [['week', '本周'], ['all', '历史最高']]) { const b = el('button', '', label); b.dataset.which = id; b.onclick = () => { which = id; load(); }; tabs.append(b); }
    wrap.append(tabs, list, note);
    load();
    return wrap;
  }

  function show(...parts) { ui.panel.replaceChildren(...parts.filter(Boolean)); ui.panel.hidden = false; ui.panel.scrollTop = 0; ui.pads.classList.add('off'); }
  function home() {
    game = null;
    const go = el('button', 'go', '开始');
    go.onclick = begin;
    const how = el('p', 'how', '阿桄被关在三号舱。地板亮红灯，就快点跑到没亮的格子！');
    const items = el('p', 'how small', '奶茶 +5 分，蜂蜜挡一次电，毒药会晕一下。被电三次就烧焦。');
    const move = el('p', 'how small', matchMedia('(pointer: coarse)').matches ? '按住左右两边移动' : '用 ← → 或 A D 移动');
    show(how, items, move, go, boardView());
    go.focus({ preventScroll: true });
  }
  function begin() {
    game = newGame();
    floats = [];
    press.clear();
    keys.clear();
    taunt = '准备好了吗？';
    ui.panel.hidden = true;
    ui.pads.classList.remove('off');
    ui.canvas.focus?.();
  }
  function finish() {
    const { score, t, best } = game;
    const me = scores.me();
    const record = score > scores.best(GAME);
    const form = el('form', 'sign');
    const name = Object.assign(el('input'), { value: me.name, maxLength: 8, placeholder: '你的昵称', required: true, autocomplete: 'off' });
    name.setAttribute('aria-label', '你的昵称');
    let face = me.face;
    const faces = el('div', 'faces');
    const tip = el('p', 'hint', '大家都看得到，不要用真名');
    // 只有访客要写昵称
    const ask = () => { const guest = face === 'none'; name.hidden = tip.hidden = !guest; name.required = guest; };
    for (const f of FACES) {
      const b = el('button', '', LABEL[f]);
      b.type = 'button';
      b.style.setProperty('--c', COLOR[f]);
      b.setAttribute('aria-pressed', f === face);
      b.onclick = () => { face = f; for (const x of faces.children) x.setAttribute('aria-pressed', x === b); ask(); if (f === 'none') name.focus(); };
      faces.append(b);
    }
    const send = el('button', 'go', '上榜');
    const again = el('button', 'again', '再玩一次');
    again.type = 'button';
    again.onclick = begin;
    ask();
    form.append(el('p', 'how small', '你是谁？'), faces, name, tip, send, again);
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (face === 'none' && !name.value.trim()) { name.focus(); return; }
      send.disabled = true;
      send.textContent = '上榜中…';
      const ok = await scores.submit(GAME, { s: score, d: t }, { name: name.value, face });
      if (ui.root.hidden || game?.t !== t) return;
      const next = el('button', 'go', '再玩一次');
      next.onclick = begin;
      show(el('p', 'title', titleOf(score)), el('p', 'big', `${score} 分`), scores.shared && !ok ? el('p', 'hint', '现在连不上，下次打开会自动补传') : null, next, boardView());
      crown();
    };
    show(el('p', 'title', titleOf(score)), el('p', 'big', `${score} 分`), el('p', 'how small', `撑了 ${Math.floor(t)} 秒，最多连续躲过 ${best} 次${record ? '，新纪录！' : ''}`), score > 0 ? form : (() => { const b = el('button', 'go', '再玩一次'); b.onclick = begin; return b; })());
  }

  // ---- 画面 ----
  const laneX = (x) => LEFT + x * LANE;
  function bolt(c, x, seed, wide) {
    c.beginPath();
    let px = x;
    c.moveTo(px, 60);
    for (let y = 60, i = 0; y < FLOOR; i++) { y = Math.min(FLOOR, y + 24 + ((seed * 7 + i * 13) % 17)); px = x + (((seed * 31 + i * 47) % 21) - 10) * 1.3; c.lineTo(y >= FLOOR ? x : px, y); }
    c.lineWidth = wide; c.stroke();
  }
  function item(c, kind, x, y) {
    c.save(); c.translate(x, y); c.lineWidth = 2; c.strokeStyle = '#3a1f35'; c.lineJoin = 'round';
    if (kind === 'tea') {
      c.strokeStyle = '#e2468c'; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -14); c.lineTo(6, -25); c.stroke();
      c.strokeStyle = '#3a1f35'; c.lineWidth = 2;
      c.fillStyle = '#dba877'; c.beginPath(); c.moveTo(-9, -12); c.lineTo(9, -12); c.lineTo(6.5, 9); c.lineTo(-6.5, 9); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-11, -16, 22, 5, 2.5); c.fill(); c.stroke();
      c.fillStyle = '#3d3147'; for (const [a, b] of [[-3.5, 5], [0.5, 6], [4, 4], [-1.5, 1.5]]) { c.beginPath(); c.arc(a, b, 1.8, 0, 7); c.fill(); }
    } else if (kind === 'honey') {
      c.fillStyle = '#f8c544'; c.beginPath(); c.roundRect(-11, -9, 22, 19, 7); c.fill(); c.stroke();
      c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-9, -14, 18, 6, 3); c.fill(); c.stroke();
      c.fillStyle = '#c78a57'; c.font = `900 10px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('蜜', 0, 1.5);
    } else {
      c.fillStyle = '#9dff57'; c.beginPath(); c.moveTo(-3.5, -10); c.lineTo(3.5, -10); c.lineTo(4, -3); c.quadraticCurveTo(12, 9, 0, 10); c.quadraticCurveTo(-12, 9, -4, -3); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#8a5638'; c.beginPath(); c.roundRect(-4.5, -15, 9, 6, 2); c.fill(); c.stroke();
      c.fillStyle = '#2f7550'; c.beginPath(); c.arc(-2.4, 3, 1.6, 0, 7); c.arc(2.6, 3, 1.6, 0, 7); c.fill();
    }
    c.restore();
  }
  function word(c, text, x, y, size, color, align = 'center') {
    c.font = `900 ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
    c.lineWidth = size / 4; c.lineJoin = 'round'; c.strokeStyle = '#1d1730'; c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y);
  }

  function paint(g, dt) {
    const { canvas, c } = ui;
    const r = canvas.getBoundingClientRect();
    const px = Math.min(devicePixelRatio || 1, 2);
    const [cw, ch] = [Math.round(r.width * px), Math.round(r.height * px)];
    if (!cw || !ch) return;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const k = Math.min(cw / W, ch / H);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#1b1733';
    c.fillRect(0, 0, cw, ch);
    shock = Math.max(0, shock - dt * 3);
    const shake = stage.still ? 0 : Math.sin(clock * 70) * shock * 5;
    c.setTransform(k, 0, 0, k, (cw - W * k) / 2 + shake * k, (ch - H * k) / 2);

    // 实验室的砖墙
    c.strokeStyle = '#282245'; c.lineWidth = 2;
    for (let y = 0; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 26) % 2 ? 0 : 30; x < W; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); } }
    // 培养舱
    const glass = c.createLinearGradient(LEFT, 0, W - LEFT, 0);
    glass.addColorStop(0, 'rgba(127,227,240,.42)'); glass.addColorStop(0.16, 'rgba(127,227,240,.12)'); glass.addColorStop(0.84, 'rgba(127,227,240,.12)'); glass.addColorStop(1, 'rgba(127,227,240,.42)');
    c.fillStyle = glass; c.fillRect(LEFT - 8, 52, W - LEFT * 2 + 16, FLOOR - 52);
    c.fillStyle = '#4d4b60'; c.strokeStyle = '#1d1730'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(LEFT - 16, 36, W - LEFT * 2 + 32, 22, 9); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(LEFT - 16, FLOOR + 16, W - LEFT * 2 + 32, 34, 9); c.fill(); c.stroke();
    word(c, '三号', W / 2, FLOOR + 33, 13, '#dff7ff');

    const now = g?.t ?? clock;
    const hot = g?.hot ?? [];
    const fresh = g ? now - g.zapAt : 9;
    for (let i = 0; i < LANES; i++) {
      const x = laneX(i);
      const on = hot.includes(i);
      // 红灯：越接近放电越满，不靠闪烁也看得出来
      const full = on ? 1 - clamp((g.next - now) / warning(g.n)) : 0;
      c.fillStyle = on ? '#7a2036' : '#39406b';
      c.beginPath(); c.roundRect(x + 2, FLOOR, LANE - 4, 18, 5); c.fill();
      if (on) { c.fillStyle = '#ff4a5e'; c.beginPath(); c.roundRect(x + 2, FLOOR, (LANE - 4) * Math.max(0.12, full), 18, 5); c.fill(); }
      c.strokeStyle = '#1d1730'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x + 2, FLOOR, LANE - 4, 18, 5); c.stroke();
      if (on) {
        const beam = c.createLinearGradient(0, FLOOR, 0, 90);
        beam.addColorStop(0, `rgba(255,74,94,${0.25 + full * 0.25})`); beam.addColorStop(1, 'rgba(255,74,94,0)');
        c.fillStyle = beam; c.fillRect(x + 2, 58, LANE - 4, FLOOR - 58);
        word(c, '!', x + LANE / 2, 78, 24, '#ff7686');
      }
      c.fillStyle = on ? '#ff4a5e' : '#5b5872';
      c.beginPath(); c.arc(x + LANE / 2, 47, 5, 0, 7); c.fill();
      if (fresh < 0.4 && g.zapped.includes(i)) {
        const a = 1 - fresh / 0.4;
        c.save(); c.globalAlpha = a; c.lineJoin = 'round';
        const seed = i + Math.floor(fresh / 0.09) * 5;
        c.strokeStyle = '#8fd8ff'; bolt(c, x + LANE / 2, seed, 11); c.strokeStyle = '#fffef0'; bolt(c, x + LANE / 2, seed, 4.5);
        c.restore();
      }
    }

    // 阿桄：换成烧焦的颜色
    const x = laneX(g?.x ?? LANES / 2 + Math.sin(clock * 0.8) * 1.2);
    const burnt = g ? SOOT[Math.min(LIVES, g.burns)] : 1;
    const stunned = g && now < g.stun;
    const hurt = g && !g.over && now - (g.hurtAt ?? -9) < 0.7;
    const act = g?.over ? 'charred' : hurt ? 'ouch' : stunned ? 'charred' : g?.dir ? 'walk' : 'idle';
    const s = 118;
    c.drawImage(actors.him.draw(act, clock, g?.dir ? g.dir * 1.05 : 0, burnt), x - s / 2, FLOOR - s * 0.93 + 2, s, s);
    if (g?.shield) { c.strokeStyle = '#f8c544'; c.lineWidth = 4; c.fillStyle = 'rgba(248,197,68,.2)'; c.beginPath(); c.ellipse(x, FLOOR - 44, 40, 52, 0, 0, 7); c.fill(); c.stroke(); }
    if (stunned) for (let i = 0; i < 3; i++) { const a = clock * 5 + i * 2.1; word(c, '★', x + Math.cos(a) * 26, FLOOR - 98 + Math.sin(a) * 6, 12, '#ffd23e'); }
    if (g?.over) for (let i = 0; i < 3; i++) { const u = (clock * 0.5 + i / 3) % 1; c.fillStyle = `rgba(190,185,205,${0.5 * (1 - u)})`; c.beginPath(); c.arc(x + Math.sin(u * 6 + i) * 9, FLOOR - 92 - u * 46, 6 + u * 9, 0, 7); c.fill(); }
    for (const d of g?.drops ?? []) item(c, d.kind, laneX(d.x), FLOOR - 12 - d.y * (FLOOR - 78));

    // 舱外的 Liren，右上角，拉闸的时候探头说话
    const pull = g && (g.hot || fresh < 0.5);
    c.drawImage(actors.boss.draw(g?.over || (fresh < 0.6 && !g?.over) ? 'laugh' : pull ? 'work' : 'idle', clock, -0.5), W - 64, -8, 62, 62);
    if (taunt && g && !g.over) { c.font = `700 12px ${FONT}`; const w = c.measureText(taunt).width + 18; c.fillStyle = '#fffbc4'; c.strokeStyle = '#3a1f35'; c.lineWidth = 2; c.beginPath(); c.roundRect(W - 68 - w, 9, w, 22, 9); c.fill(); c.stroke(); c.fillStyle = '#3a1f35'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(taunt, W - 68 - w / 2, 20.5); }

    if (g) {
      word(c, `${g.score}`, 14, 20, 25, '#fffdf7', 'left');
      for (let i = 0; i < LIVES; i++) { c.globalAlpha = i < LIVES - g.burns ? 1 : 0.25; word(c, '♥', 22 + i * 21, H - 16, 19, '#ff6b81'); }
      c.globalAlpha = 1;
      if (g.streak >= 2) word(c, g.streak >= 5 ? `连躲 ${g.streak} 次　两倍！` : `连躲 ${g.streak} 次`, W - 14, H - 16, 14, g.streak >= 5 ? '#ffd23e' : '#cfd3f2', 'right');
    }
    floats = floats.filter((f) => (f.t += dt) < 0.95);
    for (const f of floats) { c.globalAlpha = 1 - f.t / 0.95; word(c, f.text, Math.min(W - 46, Math.max(46, f.x)), f.y - f.t * 42, f.size, f.color); }
    c.globalAlpha = 1;
  }
  const clamp = (v) => Math.min(1, Math.max(0, v));

  function react(g) {
    for (const e of g.events.splice(0)) {
      const x = laneX(e.x ?? g.x);
      const say = (text, color, size = 16, up = 112) => floats.push({ text, color, size, x, y: FLOOR - up, t: 0 });
      play(e.kind);
      if (e.kind === 'warn') taunt = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];
      if (e.kind === 'dodge') { shock = Math.max(shock, 0.5); say(`+${e.got}`, '#9dff57'); }
      if (e.kind === 'close') say(`好险！+${e.got}`, '#ffd23e', 20, 138);
      if (e.kind === 'double') say('两倍！', '#ffd23e', 26, 170);
      if (e.kind === 'tea') say(`+${e.got}`, '#f5c79a');
      if (e.kind === 'honey') say('挡一次！', '#f8c544', 18);
      if (e.kind === 'stun') say('头晕…', '#9dff57');
      if (e.kind === 'block') { shock = 0.7; say('挡住了！', '#f8c544', 20); }
      if (e.kind === 'burn') { shock = 1; g.hurtAt = g.t; say(g.over || g.burns >= LIVES ? '烧焦了！' : '滋滋滋！', '#ff7686', 22); }
    }
  }

  function frame(at) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (at - last) / 1000 || 0);
    last = at;
    clock += dt;
    if (game && !game.over) {
      const held = [...press.values()].at(-1) ?? 0;
      const input = held || (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
      for (let left = dt; left > 1e-6 && !game.over; left -= 1 / 60) step(game, input, Math.min(left, 1 / 60)); // 慢的电脑也一格不漏
      react(game);
      if (game.over) game.overAt = clock;
    }
    if (game?.over && !game.shown && clock > game.overAt + 1.6) { game.shown = true; finish(); }
    paint(game, dt);
  }

  const WAY = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); shut(); return; }
    if (e.key === 'Tab') { // 焦点留在游戏里
      const all = [...ui.root.querySelectorAll('button, input')].filter((b) => b.offsetParent && !b.disabled);
      const i = all.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === all.length - 1) { e.preventDefault(); all.at(e.shiftKey ? -1 : 0)?.focus(); }
      return;
    }
    if (e.target.tagName === 'INPUT' || !WAY[e.key]) return;
    e.preventDefault();
    if (e.type === 'keydown') keys.add(WAY[e.key]); else keys.delete(WAY[e.key]);
  }
  const letGo = () => { keys.clear(); press.clear(); };

  function open() {
    if (ui && !ui.root.hidden) return;
    if (!ui) build();
    const find = (id) => { const p = stage.people.find((q) => q.id === id); return p && (inRoom(p.def, 'basement') ?? p.def); };
    actors = { him: buildActor(find('aguang') ?? {}, 260), boss: buildActor(find('owner') ?? {}, 140) };
    returnTo = document.activeElement;
    ui.root.hidden = false;
    addEventListener('keydown', onKey, true);
    addEventListener('keyup', onKey, true);
    addEventListener('blur', letGo);
    stage.opened();
    home();
    last = performance.now();
    raf = requestAnimationFrame(frame);
    scores.flush();
  }
  function shut() {
    if (!ui || ui.root.hidden) return;
    cancelAnimationFrame(raf);
    ui.root.hidden = true;
    removeEventListener('keydown', onKey, true);
    removeEventListener('keyup', onKey, true);
    removeEventListener('blur', letGo);
    letGo();
    game = null;
    actors.him.free();
    actors.boss.free();
    actors = null;
    returnTo?.focus?.({ preventScroll: true });
    stage.closed();
  }

  // 街机屏幕上的第一名。换人的时候告诉房间，大家欢呼
  async function crown() {
    const { rows, offline } = await scores.top(GAME, 'all');
    if (offline) return;
    const was = champion.row;
    champion.row = rows[0] ?? null;
    stage.crowned(champion.row, crown.seen && champion.row && (!was || whoIs(was) !== whoIs(champion.row)));
    crown.seen = true;
  }
  crown();
  setInterval(() => { if (!document.hidden) crown(); }, scores.shared ? 60000 : 600000);

  return { open, shut, busy: () => !!ui && !ui.root.hidden };
}
