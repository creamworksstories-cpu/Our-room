// 展示网站：载入房间、镜头、点选、白天晚上、上下楼。
import * as THREE from 'three';
import { Kit } from './kit.js';
import { placeAll, inRoom, dreamOf, walkMap, nearestFree, cellPos } from './layout.js';
import { toObject, outlineDim, freshLamps } from './draw.js';
import { buildShell, buildGrid } from './shell.js';
import { moveIn } from './life.js';
import { playMusic } from './music.js';
import { buildDoor, haunt } from './door.js';
import { buildScare } from './button-scare.js';
import { buildEscape } from './escape.js';
import { buildLurker } from './lurker.js';
import { buildSnow } from './snow.js';
import { buildArcade } from './arcade.js';
import { nameOf, createScores } from './scores.js';
import { visit, greeting } from './greet.js';
import { EVENTS, eventOf, powerCut, buildToday } from './today.js';
import { createCounter, buildSnowman, progress, FULL } from './snowman.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// 斜视角：镜头方向固定，只平移和放大
const TILT = (31 * Math.PI) / 180;
const Q = Math.SQRT1_2;
const RIGHT = [Q, 0, -Q];
const UP = [-Math.sin(TILT) * Q, Math.cos(TILT), -Math.sin(TILT) * Q];
const flatten = (x, y, z) => [x * RIGHT[0] + z * RIGHT[2], x * UP[0] + y * UP[1] + z * UP[2]];

function ago(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 90) return '刚刚';
  if (s < 3600) return `${Math.round(s / 60)} 分钟前`;
  if (s < 86400) return `${Math.round(s / 3600)} 小时前`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} 天前`;
  const d = new Date(iso);
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

export async function start(manifest, base) {
  const broken = [];
  const get = async (file) => (await import(new URL(file, base))).default;
  const getAll = async (list) => (await Promise.all(list.map((e) => get(e.file).then((def) => ({ ...e, def }), (err) => { console.error(e.file, err); broken.push(e.id); return null; })))).filter(Boolean);

  const [patterns, people, ...plans] = await Promise.all([
    getAll(manifest.patterns), getAll(manifest.people),
    ...manifest.floors.map(async (f) => { const [room, things, guests] = await Promise.all([get(f.file), getAll(f.things), getAll(f.guests)]); return { ...f, room, list: f.things, things, guests }; }),
  ]);
  const { room } = plans[0];

  // ---- 场景 ----
  const canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const [W, D] = room.size;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200);
  camera.position.set(W / 2 + 60 * Math.cos(TILT) * Q, 60 * Math.sin(TILT), D / 2 + 60 * Math.cos(TILT) * Q);
  camera.lookAt(W / 2, 0, D / 2);
  const camAt = flatten(...camera.position.toArray());

  const sky = new THREE.HemisphereLight('#fff6e6', '#e8b7a0', 1.7);
  const sun = new THREE.DirectionalLight('#fff3d8', 2.1);
  sun.castShadow = true;
  // 太阳对准现在看的房间，影子才不会糊掉
  function sunFor({ size: [w, d] }) {
    sun.position.set(w / 2 - 7, 15, d / 2 + 9);
    sun.target.position.set(w / 2, 0, d / 2);
    const reach = Math.max(w, d) * 0.85;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 50 });
    sun.shadow.camera.updateProjectionMatrix();
  }
  sunFor(room);
  sun.shadow.mapSize.setScalar(Math.max(W, D) > 12 && renderer.capabilities.maxTextureSize >= 8192 && innerWidth > 860 ? 4096 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sky, sun, sun.target);

  // ---- 楼层 ----
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = $('labels');
  const looks = new Map(patterns.map((p) => [p.id, p.def]));
  let t = 0; // 网页打开了几秒
  const poke = (v) => { v.poked = t; v.rattle(); }; // 东西被点到、或有人在用它，live 会知道

  // 一层楼：壳、格子、东西和人。没在看的那层整个藏起来，也不会动
  function buildFloor({ id, room, things, guests, list }) {
    // 写了这个房间的人才看得到他，那一段里的写法会换掉原来的
    const folks = people.map((p) => ({ ...p, def: inRoom(p.def, id) })).filter((p) => p.def);
    const root = new THREE.Group();
    const shell = buildShell(room, looks);
    const grid = buildGrid(room);
    root.add(shell.root, grid);
    freshLamps();
    const placed = placeAll(things);
    const views = [];
    for (const p of placed) {
      if (p.lost) { broken.push(p.id); continue; }
      try {
        const k = new Kit();
        p.def.build(k);
        const v = toObject(k);
        v.object.position.set(p.x, p.z + (p.kind === 'wall' || p.kind === 'rug' ? 0 : 0.014), p.y);
        v.object.rotation.y = (p.turn * Math.PI) / 2;
        v.object.userData.pick = { kind: 'thing', place: p, view: v };
        const top = p.kind === 'wall' ? p.z + p.def.size[1] : p.z + p.def.size[2];
        views.push(Object.assign(v, { place: p, top, poked: -Infinity }));
        root.add(v.object);
      } catch (e) { console.error(p.id, e); broken.push(p.id); }
    }
    const layer = el('div', 'layer');
    // 一群人，和他们的名字、说的话
    const cast = (folks, placed, guests) => {
      const life = moveIn(folks, placed, room, still, (key) => poke(views.find((v) => v.place.key === key)), guests);
      const [crowd, words] = [new THREE.Group(), el('div', 'layer')];
      for (const p of life.folk) {
        p.view.object.userData.pick = { kind: 'person', person: p, view: p.view };
        crowd.add(p.view.object);
        p.tag = el('div', 'name', p.def.name);
        p.say = el('div', 'say');
        p.say.hidden = true;
        words.append(p.tag, p.say);
      }
      return { life, crowd, words };
    };
    // 有人在做梦：幻觉和真相各有一群人。真相里做梦的人穿平常的衣服，戴着头盔
    const dream = dreamOf(placed);
    const casts = [cast(folks, dream?.imagined ?? placed, guests)];
    if (dream) casts.push(cast(folks.map((p) => {
      if (p.id !== dream.who) return p;
      const { def } = people.find((q) => q.id === p.id);
      return { ...p, def: { ...def, wear(h) { def.wear?.(h); dream.wear?.(h); } } };
    }), dream.truth, []));
    const [W, D] = room.size;
    const axis = [];
    for (let x = 0; x < W; x++) axis.push([el('div', 'axis', `${x}`), x + 0.5, D + 0.25]);
    for (let y = 0; y < D; y++) axis.push([el('div', 'axis', `${y}`), W + 0.25, y + 0.5]);
    root.visible = false;
    layer.hidden = true;
    scene.add(root);
    labels.append(layer);
    const floor = {
      id, room, root, shell, grid, views, layer, axis, dream,
      records: new Map(list.map((t) => [t.id, t])),
      singers: views.map((v) => v.place).filter((p) => p.def.music),
      count: `${things.length} 样东西，${folks.length} 个人住`,
      bounds: { x0: -D * Q - 0.4, x1: W * Q + 0.4, y0: flatten(W, -0.6, D)[1], y1: room.height * UP[1] + 0.3 },
      // 换成幻觉或真相的样子
      show(real) {
        const now = casts[real ? 1 : 0];
        for (const c of casts) { root.remove(c.crowd); c.words.remove(); }
        root.add(now.crowd);
        layer.append(now.words);
        Object.assign(floor, { real, life: now.life });
        for (const v of views) {
          if (dream?.hides.includes(v.place.id)) { if (real) root.remove(v.object); else root.add(v.object); }
          if (dream) v.redraw();
        }
      },
    };
    for (const v of views) v.rattle = () => floor.life.rattle(v.place.key, t);
    floor.show(false);
    return floor;
  }
  // 客厅、地下室和有音乐的房间一开始就布置好，其他房间第一次进去才布置，打开网页才不会慢
  const floors = [];
  function floorOf(id) {
    const built = floors.find((f) => f.id === id);
    const plan = plans.find((f) => f.id === id);
    if (built || !plan) return built;
    const floor = buildFloor(plan);
    floors.push(floor);
    showGrid(floor, $('b-grid').getAttribute('aria-pressed') === 'true');
    showBroken();
    return floor;
  }
  function showGrid(f, on) {
    f.grid.visible = on;
    for (const [e] of f.axis) if (on) f.layer.append(e); else e.remove();
  }
  function showBroken() {
    $('broken').hidden = !broken.length;
    $('broken').textContent = `有 ${broken.length} 样东西坏了，没显示出来：${broken.join('、')}`;
  }
  const upstairs = floorOf('room');
  const basement = floorOf('basement');
  for (const f of plans) if (f.things.some((e) => e.def.music)) floorOf(f.id);
  let here = upstairs; // 现在看的这一层
  // 只在自己电脑上预览时：有人在等这台电脑的主人
  const stalker = people.find((p) => manifest.me && p.def.lurk?.who === manifest.me);
  const lurker = stalker && buildLurker(stalker.def, room, upstairs.views.map((v) => v.place));
  if (lurker) upstairs.root.add(lurker.root);
  const door = room.door && buildDoor(room);
  if (door) upstairs.root.add(door.view.object);
  document.fonts?.addEventListener?.('loadingdone', () => { for (const v of floors.flatMap((f) => f.views)) v.redraw(); door?.view.redraw(); });

  // ---- 镜头 ----
  const view = { x: 0, y: 0, zoom: 40 };
  let size = [0, 0];
  let touched = false;
  let rise = 0; // 上下楼的时候，镜头离原来的高度多远
  let ghost = null; // 门后面的东西，下面才准备好
  let trap = null;  // 红按钮的下场，也是下面才准备好
  let outside = null; // 网页外面的人，也是
  const snow = buildSnow($('snow'), matchMedia('(prefers-reduced-motion: reduce)').matches);
  const busy = () => ghost?.playing() || trap?.playing(); // 正在吓人，别的都不能按
  const fitZoom = () => {
    const { bounds } = here;
    const wide = size[0] > 860;
    const pad = wide ? { l: 24, r: 330, t: 40, b: 60 } : { l: 6, r: 6, t: 84, b: 130 };
    const [aw, ah] = [size[0] - pad.l - pad.r, size[1] - pad.t - pad.b];
    return { zoom: Math.min(aw / (bounds.x1 - bounds.x0), ah / (bounds.y1 - bounds.y0)), dx: (pad.r - pad.l) / 2, dy: (pad.b - pad.t) / 2 };
  };
  const whole = () => { // 看得到整个房间的镜头
    const { bounds } = here;
    const f = fitZoom();
    return { x: (bounds.x0 + bounds.x1) / 2 + f.dx / f.zoom, y: (bounds.y0 + bounds.y1) / 2 - f.dy / f.zoom, zoom: f.zoom };
  };
  function fit() {
    Object.assign(view, whole());
    touched = false;
    aim();
  }
  function aim() {
    const { bounds } = here;
    view.x = Math.min(bounds.x1 + 3, Math.max(bounds.x0 - 3, view.x));
    view.y = Math.min(bounds.y1 + 3, Math.max(bounds.y0 - 3, view.y));
    const [hw, hh] = [size[0] / 2 / view.zoom, size[1] / 2 / view.zoom];
    camera.left = view.x - hw - camAt[0];
    camera.right = view.x + hw - camAt[0];
    camera.top = view.y + rise + hh - camAt[1];
    camera.bottom = view.y + rise - hh - camAt[1];
    camera.updateProjectionMatrix();
  }
  const toScreen = (x, y, z) => { const [a, b] = flatten(x, y, z); return [size[0] / 2 + (a - view.x) * view.zoom, size[1] / 2 - (b - view.y - rise) * view.zoom]; };
  function zoomAt(px, py, k) {
    const min = fitZoom().zoom * 0.7;
    const next = Math.min(260, Math.max(min, view.zoom * k));
    const [ox, oy] = [px - size[0] / 2, size[1] / 2 - py];
    view.x += ox / view.zoom - ox / next;
    view.y += oy / view.zoom - oy / next;
    view.zoom = next;
    touched = true;
    aim();
  }
  function resize() {
    size = [innerWidth, innerHeight];
    renderer.setSize(...size, false);
    ghost?.resize(...size);
    trap?.resize(...size);
    outside?.resize();
    snow.resize(...size);
    if (touched) aim(); else fit();
  }
  addEventListener('resize', resize);
  resize();

  // ---- 点选 ----
  const ray = new THREE.Raycaster();
  const card = el('div', 'card');
  let chosen = null;
  function hit(px, py) {
    ray.setFromCamera(new THREE.Vector2((px / size[0]) * 2 - 1, 1 - (py / size[1]) * 2), camera);
    for (const h of ray.intersectObject(here.root, true)) {
      if (h.object === here.shell.floor) return here.grid.visible ? { kind: 'tile', x: Math.floor(h.point.x), y: Math.floor(h.point.z) } : null;
      for (let o = h.object; o; o = o.parent) if (o.userData.pick) return o.userData.pick;
    }
    return null;
  }
  const same = (a, b) => a && b && a.kind === b.kind && (a.kind === 'tile' ? a.x === b.x && a.y === b.y : a.view === b.view);
  function choose(p) {
    chosen?.view?.highlight(false);
    const again = p?.place?.def.tap || p?.kind === 'yard'; // 点了有反应的东西，连点几下都算
    chosen = p && (again || !same(p, chosen)) ? p : null;
    if (chosen?.kind === 'door' && night && ghost.open(t)) chosen = null;
    if (chosen?.place?.def.dream || chosen?.person?.cage?.sit) { chosen = null; turn(); } // 点机器，或点坐在上面做梦的人
    if (chosen?.place?.def.stairs) { const to = chosen.place.def.stairs; chosen = null; go(to === true ? undefined : to); }
    if (chosen?.place?.def.play) { poke(chosen.view); chosen = null; card.remove(); arcade.open(); return; }
    card.remove();
    if (!chosen) return;
    chosen.view?.highlight(true);
    if (chosen.kind === 'thing') poke(chosen.view);
    const reply = chosen.place?.def.tap?.(t, night);
    if (reply) chosen.view.redraw();
    if (reply?.gather) here.life.gather(chosen.place.x, chosen.place.y, reply.gather, t);
    if (chosen.place?.def.trap) trap.press(chosen.place, t);
    card.replaceChildren();
    const row = (t) => card.append(el('span', '', t));
    if (chosen.kind === 'yard') {
      const ok = snowmen.add();
      if (ok) chosen.throw();
      const { which, now } = progress(snowmen.total());
      card.append(el('b', '', now === FULL ? `第 ${which} 个雪人堆好了！` : `一起堆雪人：${now} / ${FULL}`));
      row(ok ? (now === FULL ? '再点一下，开始堆下一个' : `第 ${which} 个，今天你还能加 ${snowmen.left()} 团`) : '你今天加满了，明天再来，或叫朋友来加');
      if (!snowmen.live()) row('大家的雪人还没接上，先记在这台设备');
      if (ok && now === FULL) upstairs.life.cheer('雪人堆好了！！', t);
    } else if (chosen.kind === 'tile') {
      card.append(el('b', '', `${here === upstairs ? '' : `${here.room.short ?? here.room.name}，`}第 [${chosen.x}, ${chosen.y}] 格`));
      row('空的，可以叫 Claude 放东西在这里');
    } else if (chosen.kind === 'door') {
      card.append(el('b', '', '门'));
      row(night ? '锁住了' : '白天打不开，晚上再来看看');
    } else if (chosen.kind === 'person') {
      card.append(el('b', '', chosen.person.def.name));
      const line = here.life.tap(chosen.person, t);
      row(line ? `「${line}」` : chosen.person.guest ? '来应征的' : '住在这里');
    } else {
      const { place } = chosen;
      const r = here.records.get(place.id) ?? {};
      card.append(el('b', '', place.def.name));
      if (reply?.note) row(reply.note);
      if (r.added) row(`${r.added.who} 加的，${ago(r.added.when)}`);
      if (r.changed && r.changed.when !== r.added?.when) row(`${r.changed.who} 改过，${ago(r.changed.when)}`);
      if (place.def.music) row('镜头靠近就听得到音乐');
      if (!r.added && !r.changed && manifest.local) row('还没上线，只有这台电脑看得到');
      if (here.grid.visible) row(place.kind === 'wall' ? `${place.wall === 'left' ? '左' : '右'}墙第 ${place.rect.x0} 格，离地 ${place.rect.y0}` : place.kind === 'on' ? `放在「${here.views.find((v) => v.place.key === place.on)?.place.def.name}」上` : `从第 [${place.rect.x0}, ${place.rect.y0}] 格开始`);
    }
    labels.append(card);
  }

  const fingers = new Map();
  let moved = 0;
  let pinch = 0;
  canvas.addEventListener('pointerdown', (e) => { if (busy() || outside.playing()) return; canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) moved = 0; pinch = 0; });
  canvas.addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId);
    if (!was) { if (e.pointerType === 'mouse') canvas.classList.toggle('point', !!hit(e.clientX, e.clientY)); return; }
    const now = [e.clientX, e.clientY];
    if (fingers.size === 1) {
      moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
      if (moved > 6) {
        canvas.classList.add('drag');
        view.x -= (now[0] - was[0]) / view.zoom;
        view.y += (now[1] - was[1]) / view.zoom;
        touched = true;
        aim();
      }
    }
    fingers.set(e.pointerId, now);
    if (fingers.size === 2) {
      moved = 99;
      const [a, b] = [...fingers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
      pinch = d;
    }
  });
  const lift = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    canvas.classList.remove('drag');
    pinch = 0;
    if (e.type === 'pointerup' && moved <= 6) choose(hit(e.clientX, e.clientY));
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (!busy() && !outside.playing()) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))); }, { passive: false });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { ghost?.stop(t); trap?.stop(t); outside.skip(t); choose(null); openNews(false); } });

  // ---- 按钮 ----
  const hour = new Date().getHours() + new Date().getMinutes() / 60;
  let night = hour < 6.5 || hour >= 18.75;
  const gloom = () => (night ? 1 : here.room.gloom ?? 0); // 现在该有多暗
  let dark = gloom();
  function light() {
    document.body.classList.toggle('night', night);
    $('b-night').setAttribute('aria-pressed', night);
    $('b-night').textContent = night ? '开灯看' : '关灯看';
    for (const v of here.views) v.redraw();
  }
  let blackout = false;
  function mood() {
    sky.color.lerpColors(new THREE.Color('#fff6e6'), new THREE.Color('#8d8be0'), dark);
    sky.groundColor.lerpColors(new THREE.Color('#e8b7a0'), new THREE.Color('#4b3a78'), dark);
    sky.intensity = 1.7 - dark * 0.45;
    sun.color.lerpColors(new THREE.Color('#fff3d8'), new THREE.Color('#8fa0ff'), dark);
    sun.intensity = 2.1 - dark * 1.6;
    const out = blackout; // 停电的时候，灯全灭
    if (out) { sky.intensity *= 0.3; sun.intensity *= 0.25; }
    outlineDim(1 - dark * 0.45);
    for (const v of here.views) v.setNight(!out && dark > 0.5, out ? 0 : dark);
  }
  $('b-night').onclick = () => { document.body.classList.add('ready'); night = !night; light(); };

  $('b-grid').onclick = () => {
    const on = !here.grid.visible;
    $('b-grid').setAttribute('aria-pressed', on);
    for (const f of floors) showGrid(f, on);
    choose(null);
  };
  $('b-in').onclick = () => { if (!outside.playing()) zoomAt(size[0] / 2, size[1] / 2, 1.35); };
  $('b-out').onclick = () => { if (!outside.playing()) zoomAt(size[0] / 2, size[1] / 2, 1 / 1.35); };
  $('b-fit').onclick = () => { if (!outside.playing()) fit(); };
  const openNews = (on) => { $('news').classList.toggle('open', on); $('b-news').setAttribute('aria-expanded', on); };
  $('b-news').onclick = () => openNews(!$('news').classList.contains('open'));

  // ---- 上下楼 ----
  const RIDE = 0.5; // 离开一层要几秒
  const ways = $('ways'); // 去别的房间的按钮
  let ride = null;
  function enter(floor) {
    outside.leave();
    here.root.visible = false;
    here.layer.hidden = true;
    here = floor;
    here.root.visible = true;
    here.layer.hidden = false;
    sunFor(here.room);
    document.body.classList.toggle('snow', !!here.room.snow);
    document.body.classList.toggle('below', here !== upstairs); // 不在客厅，外面的背景就不一样
    $('soil').style.background = here.room.outside ? `radial-gradient(90% 75% at 50% 46%, ${here.room.outside.join(', ')})` : '';
    const away = here !== upstairs;
    ways.replaceChildren(...plans.filter((f) => (f.id === 'room') === away).map((f) => {
      const b = el('button', '', away ? here.room.leave ?? '上楼看' : f.room.enter ?? '下楼看');
      b.onclick = () => go(f.id);
      return b;
    }));
    $('title').querySelector('h1').textContent = here.room.name;
    $('title').querySelector('p').textContent = here.count;
    history.replaceState(null, '', away ? `#${here.id}` : location.pathname + location.search); // 重新整理后还在同一层
    dark = gloom();
    light();
    mood();
    fit();
    // 每次进来都先看到幻觉
    shake = null;
    canvas.classList.remove('shake');
    $('truth').hidden = true;
    $('today').hidden = here !== upstairs;
    if (here === upstairs) greet();
    if (here.dream) { here.show(false); here.life.restart(t); here.turnAt = t + here.dream.first; }
  }

  // ---- 幻觉和真相 ----
  const SHAKE = 0.9; // 画面抖多久
  let shake = null;
  function turn() {
    if (!here.dream || shake !== null || busy()) return;
    if (outside.on()) { outside.nag(); return; }
    shake = still ? SHAKE : 0;
    if (!still) canvas.classList.add('shake');
  }
  function dreaming(dt) {
    const { dream } = here;
    if (outside.on()) return; // 真正的真相已经露出来了，不再切换
    if (busy()) here.turnAt = Math.max(here.turnAt, t + 6);
    if (shake === null) { if (t > here.turnAt) turn(); return; }
    const was = shake;
    shake += dt;
    if (still || (was < SHAKE / 2 && shake >= SHAKE / 2)) { // 抖得最厉害的时候换过去
      choose(null);
      here.show(!here.real);
      here.turnAt = t + (here.real ? dream.real : dream.again);
      if (here.real) { here.life.reveal(dream, t); outside.arm(t); } else { here.life.restart(t); outside.disarm(); }
      $('truth').hidden = false;
      $('truth').textContent = dream.captions[here.real ? 'real' : 'dream'];
      $('truth').classList.toggle('real', here.real);
    }
    if (shake >= SHAKE) { shake = null; canvas.classList.remove('shake'); }
  }
  const level = (id) => ({ basement: -1, room: 0 })[id] ?? 1;
  // 没说去哪里：在客厅就下楼，在别的地方就回客厅
  function go(to = here === upstairs ? 'basement' : 'room') {
    if (ride || busy() || to === here.id) return;
    trap.stop(t);
    outside.leave();
    document.body.classList.add('ready');
    choose(null);
    if (still) enter(floorOf(to)); else ride = { to, t: 0, way: Math.sign(level(to) - level(here.id)) };
  }
  // 镜头往下沉，换一层，再从上面落进来；上楼反过来
  function glide(dt) {
    ride.t += dt / RIDE;
    if (ride.t >= 1 && here.id !== ride.to) enter(floorOf(ride.to));
    const far = (size[1] / view.zoom) * ride.way;
    rise = ride.t < 1 ? far * ride.t ** 2 : -far * Math.max(0, 2 - ride.t) ** 2;
    if (ride.t >= 2) ride = null;
    aim();
  }

  // ---- 音乐 ----
  // 对着它、又拉得够近才听得到；看全部的时候是安静的
  const near = (p) => {
    if (!here.singers.includes(p)) return 0;
    const [x, y] = flatten(p.x, p.z + 1, p.y);
    const far = Math.hypot(x - view.x, y - view.y, Math.min(...size) / 2 / view.zoom);
    return Math.max(0, Math.min(1, (5.5 - far) / 3));
  };
  const singers = floors.flatMap((f) => f.singers);
  const music = playMusic(singers, near, () => { $('b-music').textContent = music.wanted() ? '关音乐' : '开音乐'; });
  $('b-music').hidden = !singers.length;
  $('b-music').onclick = () => {
    if (!music.toggle() || singers.some((p) => near(p))) return;
    $('note').textContent = `拉近${(here.singers[0] ?? singers[0]).def.name}就听得到`;
    $('note').hidden = false;
    setTimeout(() => { $('note').hidden = true; }, 3000);
  };
  for (const type of ['mousedown', 'pointerup', 'click', 'keydown']) addEventListener(type, (e) => { if (e.target !== $('b-music')) music.wake(); });
  music.wake();

  // ---- 文字 ----
  document.title = room.name;
  const list = $('news').querySelector('ol');
  for (const c of manifest.changes) { const li = el('li', '', c.what); li.append(el('small', '', `${c.who}，${ago(c.when)}`)); list.append(li); }
  if (!manifest.changes.length) list.append(el('li', 'empty', '还没有改动记录。上线以后，谁改了什么会列在这里。'));
  showBroken();
  for (const id of ['title', 'news', 'tools']) $(id).hidden = false;

  const put = (e, x, y, bottom) => {
    let left = x - e.offsetWidth / 2;
    if (bottom) { const c = Math.max(8, Math.min(size[0] - e.offsetWidth - 8, left)); e.style.setProperty('--tail', `${Math.max(-e.offsetWidth / 2 + 18, Math.min(e.offsetWidth / 2 - 18, left - c))}px`); left = c; }
    e.style.transform = `translate(${Math.round(left)}px, ${Math.round(bottom ? Math.max(8, y - e.offsetHeight - 10) : y)}px)`;
  };

  // ---- 门和红按钮 ----
  const words = $('whisper');
  const stage = {
    renderer, toScreen,
    sound: music.sound,
    zoom: () => view.zoom,
    // 没给位置就回传现在的镜头；给了 to 就从 from 往那里靠近 k
    camera(set, k, from, to) {
      if (to) {
        const [x, y] = flatten(...to);
        const close = Math.max(from.zoom, Math.min(size[0] / 3, size[1] / 3.5));
        Object.assign(view, { x: from.x + (x - from.x) * k, y: from.y + (y - from.y) * k, zoom: from.zoom * (close / from.zoom) ** k });
        aim();
      } else if (set) {
        Object.assign(view, set);
        touched = set.touched;
        if (touched) aim(); else fit();
      }
      return { ...view, touched };
    },
    shut(on) { choose(null); music.hush(on); document.body.classList.toggle('hush', on); },
    whisper(text) { words.hidden = !text; words.textContent = text ?? ''; },
  };
  if (door) {
    const tap = el('div', 'say');
    ghost = haunt(door, {
      ...stage,
      life: upstairs.life,
      bubble(text) { if (text) { tap.textContent = text; upstairs.layer.append(tap); } else tap.remove(); },
    }, still);
    ghost.resize(...size);
    ghost.tap = tap;
  }
  trap = buildScare({ ...stage, get life() { return basement.life; }, wake() { for (const v of basement.views) if (!v.place.def.trap) poke(v); } }, still);
  trap.resize(...size);
  outside = buildEscape({
    view: canvas, labels, title: $('title'), truth: $('truth'), news: $('news'), put, toScreen,
    sound: music.sound,
    quiet: () => choose(null),
    floor: () => ({ life: here.life, views: here.views, by: here.dream.by }),
    spot: (x, y) => { const m = walkMap(here.dream.truth, here.room); return cellPos(m, nearestFree(m, x, y)); },
    // 房间在屏幕上的中心和大小
    room() {
      const { bounds: b } = here;
      return { x: size[0] / 2 + ((b.x0 + b.x1) / 2 - view.x) * view.zoom, y: size[1] / 2 - ((b.y0 + b.y1) / 2 - view.y) * view.zoom, w: (b.x1 - b.x0) * view.zoom, h: (b.y1 - b.y0) * view.zoom };
    },
    look: {
      now: () => ({ ...view }),
      whole,
      at(x, y, z, times) { const [a, b] = flatten(x, y, z); return { x: a, y: b, zoom: whole().zoom * times }; }, // 推近看某个地方
      set(v) { Object.assign(view, v); aim(); },
      fit,
    },
  }, people.find((p) => p.id === basement?.dream?.who)?.def ?? {}, still);

  // ---- 小游戏 ----
  const arcade = buildArcade({
    people, still,
    sound: music.sound,
    opened() { choose(null); music.hush(true); document.body.classList.add('playing'); },
    closed() { music.hush(false); document.body.classList.remove('playing'); },
    // 第一名换人了，客厅里的人一起欢呼
    crowned(row, changed) {
      for (const v of upstairs.views) if (v.place.def.play) v.redraw();
      if (changed) upstairs.life.cheer(`${nameOf(row)} 是第一名！`, t);
    },
  });

  // ---- 今日怪事、院子里的雪人、记得来过的人 ----
  const kept = (() => { try { return localStorage; } catch { return null; } })();
  const wish = manifest.local && EVENTS.find((e) => e.id === new URLSearchParams(location.search).get('event')); // 自己电脑上可以指定看哪一件
  const lot = upstairs.views.map((v) => v.place);
  const map = walkMap(lot, room);
  const today = buildToday(wish || eventOf(Date.now()), {
    folk: upstairs.life.folk,
    cat: upstairs.views.find((v) => v.place.id === 'orange-cat')?.place.def,
    free: (x, y) => cellPos(map, nearestFree(map, x, y)),
  });
  for (const { v } of today.extras) upstairs.root.add(v.object);
  if (today.event.flakes) snow.colors(today.event.flakes);
  $('today').textContent = `今日怪事：${today.event.title}`;

  const snowmen = createCounter({ store: kept, fetch: (...a) => fetch(...a) });
  const yard = room.snow && buildSnowman(people.find((p) => p.id === 'owner')?.def.look?.hatColor ?? 'berry', still);
  if (yard) {
    yard.at = [W + 1.55, 5.2];
    yard.view.object.position.set(yard.at[0], -0.55, yard.at[1]);
    yard.view.object.rotation.y = Math.PI / 4;
    yard.view.object.userData.pick = { kind: 'yard', view: yard.view, throw: yard.throw };
    upstairs.root.add(yard.view.object);
    const pull = () => { if (!document.hidden && here === upstairs) snowmen.pull(); };
    snowmen.pull();
    setInterval(pull, 30000);
  }

  let greetAt = Infinity;
  let word = null;
  function greet() {
    if (word) return; // 每次打开网页只打一次招呼
    let was = null;
    try { was = JSON.parse(kept?.getItem('visits')); } catch { /* 记录坏了就当第一次来 */ }
    const me = createScores({ store: kept, fetch: () => Promise.reject() }).me();
    word = greeting(was, Date.now(), { face: me.face, name: { owner: 'Liren', friend: 'Yuki', aguang: '阿桄' }[me.face] ?? me.name });
    try { kept?.setItem('visits', JSON.stringify(visit(was, Date.now()))); } catch { /* 不给存就算了 */ }
    greetAt = t + 2.5;
  }

  enter(floorOf(location.hash.slice(1)) ?? upstairs);

  // ---- 每一帧 ----
  let before = performance.now();
  const whisper = el('div', 'say'); // 角落那个人说的话
  const dead = new Set();
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.1, (now - before) / 1000);
    before = now;
    if (arcade.busy()) return; // 玩游戏的时候，房间先停一下
    t += dt;
    if (ride) glide(dt);
    if (here.dream) dreaming(dt);
    const { views, life, grid, axis, real } = here;
    const to = gloom();
    if (dark !== to) { dark += Math.sign(to - dark) * Math.min(Math.abs(to - dark), dt * 1.4); mood(); }
    life.step(dt, t);
    if (here === upstairs) {
      today.step(t, night);
      const out = !!today.event.cut && powerCut(t);
      if (out !== blackout) { blackout = out; mood(); }
      if (t > greetAt && life.hello(word.who, word.line, t)) greetAt = Infinity;
      if (yard) { yard.step(dt, t, snowmen.total()); yard.view.tick(t, night); }
    } else if (blackout) { blackout = false; mood(); }
    for (const p of life.folk) if (!p.away) p.view.tick(t, night);
    music.step();
    for (const v of views) {
      v.tick(t, night, real);
      if (v.place.def.live && !dead.has(v)) { try { v.place.def.live(v.parts, t, night, t - v.poked, v.place.def.trap ? trap.since() : life.inside(v.place.key, t), real); } catch (e) { console.error(v.place.key, e); dead.add(v); } }
    }
    outside.step(dt, t);
    snow.step(dt, !!here.room.snow);
    if (here === upstairs) {
      const line = lurker?.step(dt, t);
      if (line && !whisper.isConnected) upstairs.layer.append(whisper);
      if (whisper.isConnected) { whisper.textContent = line ?? ''; whisper.hidden = !line; put(whisper, ...toScreen(lurker.x, 1.62, lurker.y), true); }
      door?.view.tick(t, night);
      ghost?.step(dt, t, night);
    } else if (here === basement) trap.step(dt, t);
    renderer.render(scene, camera);
    ghost?.draw();
    trap.draw();
    for (const p of life.folk) {
      const [x, y] = toScreen(p.x, p.h, p.y);
      put(p.tag, x, y + 6);
      p.tag.hidden = p.away;
      p.say.hidden = p.away || !p.line || chosen?.person === p;
      if (p.line) { if (p.say.textContent !== p.line) p.say.textContent = p.line; const [a, b] = toScreen(p.x, p.h + p.top, p.y); put(p.say, a, b, true); }
    }
    if (chosen?.person?.away) choose(null);
    if (chosen) {
      const at = chosen.kind === 'tile' ? [chosen.x + 0.5, 0, chosen.y + 0.5] : chosen.kind === 'door' ? door.spot(2.6) : chosen.kind === 'yard' ? [yard.at[0], yard.top - 0.5, yard.at[1]] : chosen.kind === 'person' ? [chosen.person.x, chosen.person.h + chosen.person.top, chosen.person.y] : [chosen.place.x, views.find((v) => v === chosen.view).top, chosen.place.y];
      put(card, ...toScreen(...at), true);
    }
    if (ghost?.tap.isConnected) put(ghost.tap, ...toScreen(...door.spot(2.6)), true);
    if (grid.visible) for (const [e, x, y] of axis) { const [a, b] = toScreen(x, 0, y); put(e, a, b - 8); }
  });

  // ---- 有人上线了新改动，就自动换成最新的 ----
  const watch = async () => {
    try {
      const m = await (await fetch(`manifest.json?t=${Date.now()}`, { cache: 'no-store' })).json();
      if (m.rev && m.rev !== manifest.rev && !arcade.busy()) { // 正在玩就等玩完再更新
        $('note').textContent = '房间有新改动，正在更新…';
        $('note').hidden = false;
        setTimeout(() => location.reload(), 900);
        return;
      }
    } catch { /* 断网就下次再看 */ }
    setTimeout(watch, manifest.local ? 1500 : 60000);
  };
  setTimeout(watch, manifest.local ? 1500 : 60000);
}
