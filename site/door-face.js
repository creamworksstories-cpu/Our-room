// 门后面的脸，和盖住整个画面的黑暗。都是显卡即时算出来的，没有用图片。
import * as THREE from 'three';

const VERT = 'varying vec2 uv0; void main(){ uv0 = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
vec2 way(vec2 p){ float a = hash(p) * 6.2832; return vec2(cos(a), sin(a)); }
float grad(vec2 p){ vec2 i = floor(p), f = fract(p), k = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(dot(way(i), f), dot(way(i + vec2(1., 0.)), f - vec2(1., 0.)), k.x), mix(dot(way(i + vec2(0., 1.)), f - vec2(0., 1.)), dot(way(i + vec2(1., 1.)), f - 1.), k.x), k.y); }
float fbm(vec2 p){ float a = .62, s = .49; for (int i = 0; i < 5; i++) { s += a * grad(p); p = mat2(1.63, 1.21, -1.21, 1.63) * p + 7.1; a *= .5; } return s; }
`;

// 脸：先算出高低起伏，再从下巴下面打光
const FACE = `
precision highp float;
varying vec2 uv0;
uniform vec2 res; uniform float t; uniform float gape; uniform float zoom; uniform vec2 push; uniform float roll;
${NOISE}
float bump(vec2 p, vec2 c, vec2 r){ vec2 d = (p - c) / r; return exp(-dot(d, d)); }
vec2 mid(){ return vec2(.012, .60 + .13 * gape); }
vec2 rad(){ return vec2(.17 + .055 * gape, .02 + .37 * gape); }
float side(float y){ return .66 - .045 * smoothstep(-.05, .3, y) - .17 * smoothstep(.25, 1., y) - .06 * smoothstep(-.3, -1., y); }
vec2 stretch(vec2 p){ float y = p.y < .22 ? p.y : .22 + (p.y - .22) / (1. + .42 * gape); return vec2(p.x + .025 * p.y - .012, y); }

// 离嘴的中心多远：1 是嘴唇的位置
float lips(vec2 p){
  vec2 d = (p - mid()) / rad();
  float a = atan(d.y, d.x);
  float torn = .11 * grad(vec2(a * 2.2 + 5., 3.4)) + .06 * grad(vec2(a * 6., 8.4));
  return length(d * vec2(1. - .10 * d.y, 1.)) + torn * gape * 1.6;
}
float height(vec2 p){
  vec2 q = stretch(p);
  float ax = sqrt(q.x * q.x + .0036); // 圆滑的绝对值，鼻梁中间才不会有折痕
  vec2 m = vec2(ax, q.y);
  float w = side(q.y);
  float r2 = q.x * q.x / (w * w) + q.y * q.y / 1.06;
  float h = sqrt(max(0., 1. - r2)) * .64;
  h += .075 * bump(m, vec2(.25, -.325 + .5 * (ax - .22) * (ax - .22) + .05 * (fbm(q * 3.) - .5)), vec2(.2, .10));
  h -= .34 * bump(m, vec2(.272, -.10), vec2(.165, .145));
  h += .11 * exp(-q.x * q.x / (.0095 + .006 * smoothstep(0., -.3, q.y))) * smoothstep(-.34, -.02, q.y) * smoothstep(.33, .17, q.y);
  h += .085 * bump(q, vec2(0., .185), vec2(.085, .075));
  h += .035 * bump(m, vec2(.085, .215), vec2(.045, .045));
  h -= .12 * bump(m, vec2(.05, .262), vec2(.03, .024));
  h += .125 * bump(m, vec2(.43, .09), vec2(.15, .085));
  h -= .2 * bump(m, vec2(.385, .43), vec2(.13, .24));
  vec2 d = (p - mid()) / rad();
  float e = lips(p);
  h += .055 * exp(-pow((e - 1.13) / .15, 2.));
  h += .010 * sin(atan(d.y, d.x) * 22. + fbm(q * 5.) * 9.) * exp(-pow((e - 1.55) / .5, 2.)) * gape;
  h += .0055 * sin(q.y * 46. + fbm(q * 3.) * 13.) * smoothstep(-.34, -.55, q.y);
  h += .006 * sin(length(m - vec2(.272, -.10)) * 80. + fbm(q * 5.) * 7.) * bump(m, vec2(.272, -.04), vec2(.27, .2));
  return h + .022 * fbm(q * 5.) + .0022 * fbm(q * 38.);
}

float teeth(vec2 p, float side, float many, float len){
  vec2 c = mid(), r = rad();
  float x = (p.x - c.x) / r.x;
  float edge = c.y - side * r.y * sqrt(max(0., 1. - x * x)) * .97;
  float id = floor(x * many + side * .3);
  float f = fract(x * many + side * .3) - .5;
  float l = len * (.55 + .75 * hash(vec2(id, side * 3.7)));
  float d = (p.y - edge) * side;
  float w = .46 - .22 * smoothstep(.3, 1., d / l);
  return smoothstep(0., .008, d) * smoothstep(l, l - .02, d) * smoothstep(w, w - .1, abs(f)) * (.6 + .4 * hash(vec2(id, 9.)));
}

void main(){
  vec2 p = (uv0 - .5) * res / min(res.x, res.y * .86) * 2.35;
  p.y = -p.y;
  float a = roll; p = mat2(cos(a), -sin(a), sin(a), cos(a)) * (p - push) / zoom;
  p.y += .14;

  vec2 q = stretch(p);
  float w = side(q.y);
  float r2 = q.x * q.x / (w * w) + q.y * q.y / 1.06;
  float inside = smoothstep(1.02, .93, r2);

  float e0 = .005;
  float h = height(p);
  vec3 n = normalize(vec3(h - height(p + vec2(e0, 0.)), h - height(p + vec2(0., e0)), e0 * 1.15));
  vec3 L = normalize(vec3(-.34, .84, .52));
  float diff = max(0., dot(n, L));
  float rim = max(0., dot(n, normalize(vec3(.85, -.35, .25))));
  float wet = pow(max(0., dot(reflect(-L, n), vec3(0., 0., 1.))), 22.);

  vec2 m = vec2(abs(q.x), q.y);
  float blot = fbm(q * 3.2 + 4.);
  vec3 skin = mix(vec3(.86, .85, .74), vec3(.50, .56, .50), smoothstep(.35, .7, blot));
  float vein = smoothstep(.028, 0., abs(fbm(q * 5.5 + 11.) - .47)) * smoothstep(.25, .6, length(m - vec2(.1, .1)));
  skin = mix(skin, vec3(.16, .17, .24), vein * .55);
  skin = mix(skin, vec3(.23, .10, .09), .75 * bump(m, vec2(.272, -.07), vec2(.21, .17)));
  skin *= 1. - .86 * bump(m, vec2(.272, -.12), vec2(.17, .14));
  skin = mix(skin, vec3(.20, .07, .07), .7 * smoothstep(1.42, 1.02, lips(p)));
  vec3 col = skin * (.012 + 1.55 * pow(diff, 1.2) + rim * .13 + .11 * pow(max(n.z, 0.), 2.)) + wet * .26 * inside;
  col *= inside * (1. - .9 * smoothstep(.42, .98, r2));

  // 眼睛：陷得很深，眼白发黄充血，瞳孔太小，两只看的方向不太一样
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1. : 1.;
    vec2 c = vec2(s * .270 - .008, -.105 + s * .010);
    vec2 d = p - c;
    d = mat2(cos(s * .16), sin(s * .16), -sin(s * .16), cos(s * .16)) * d;
    float across = d.x / .128;
    float arch = max(0., 1. - across * across);
    float up = (.082 + .014 * s) * pow(arch, .62), low = .064 * pow(arch, .8);
    float gap = min(d.y + up, low - d.y);
    float ball = smoothstep(0., .012, gap);
    float r = length(d);
    float thread = smoothstep(.07, 0., abs(noise(vec2(atan(d.y, d.x) * 7., r * 26. + s)) - .5)) * smoothstep(.035, .12, r);
    vec3 white = mix(vec3(.80, .74, .60), vec3(.50, .07, .06), thread * .7 + .35 * smoothstep(.05, .13, r));
    white *= .16 + .84 * smoothstep(-.085, .03, d.y);         // 上眼皮的影子
    white *= 1. - .75 * smoothstep(.02, .0, gap);
    white *= 1. - .5 * smoothstep(.05, .13, abs(d.x));
    vec2 g = d - vec2(s * .010, .002) - .005 * vec2(noise(vec2(t * 24., s)) - .5, noise(vec2(s, t * 21.)) - .5);
    float iris = length(g);
    vec3 pale = vec3(.42, .46, .44) * (.6 + .6 * noise(vec2(atan(g.y, g.x) * 8., 2.)));
    white = mix(white, pale * .8, smoothstep(.040, .034, iris));
    white *= 1. - .7 * smoothstep(.006, .0, abs(iris - .038));
    white = mix(white, vec3(.0), smoothstep(.015, .010, iris));
    white += smoothstep(.010, .003, length(g - vec2(-.016, .018))) * .8;
    col = mix(col, vec3(.05, .012, .012), smoothstep(-.022, -.002, gap) * (1. - ball) * step(abs(across), 1.15));
    col = mix(col, white, ball);
  }

  // 嘴：张得比人能张的还要大
  vec2 d = (p - mid()) / rad();
  float hole = smoothstep(1.03, .96, lips(p));
  float deep = smoothstep(1., .1, length(d * vec2(1., .8) - vec2(0., .12)));
  vec3 mouth = mix(vec3(.085, .014, .014), vec3(.0), smoothstep(0., .55, deep));
  mouth += vec3(.10, .022, .024) * bump(p, mid() + vec2(0., rad().y * .62), vec2(.11, .10)) * gape * (.7 + .5 * noise(p * 40.));
  float bite = max(teeth(p, 1., 5.2, .105 * gape + .012), teeth(p, -1., 4.6, .085 * gape + .01));
  vec3 bone = vec3(.62, .54, .34) * (.25 + .85 * noise(p * vec2(34., 9.))) * (.45 + .6 * smoothstep(-.9, .9, d.y));
  mouth = mix(mouth, bone, bite);
  // 拉开的口水丝，中间细两头粗
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float x = mid().x + (k - 1.) * .062 + .018 * sin(k * 5.) + .010 * sin(d.y * 2. + k * 2.);
    mouth += vec3(.30, .29, .25) * smoothstep(.0042 * (.35 + .65 * d.y * d.y), 0., abs(p.x - x)) * step(.3, gape) * (.25 + .75 * noise(vec2(p.y * 14., k)));
  }
  col = mix(col, mouth, hole);

  // 湿的黑头发，有几缕挂在脸上
  float bend = p.x + .16 * (fbm(vec2(p.x * 2.2, p.y * 1.1)) - .5) + .03 * sin(p.y * 3. + p.x * 8.);
  float strand = noise(vec2(bend * 62., p.y * 1.4)) * .6 + noise(vec2(bend * 150., p.y * 2.6)) * .4;
  float thick = smoothstep(.30, .66, abs(p.x) + .10 * (fbm(vec2(p.y * 2., p.x)) - .5) + .12 * smoothstep(.3, -.9, p.y)) + smoothstep(-.70, -1.02, p.y);
  float loose = smoothstep(.72, .84, noise(vec2(bend * 23. + 3., p.y * .6))) * (1. - smoothstep(-.35, .3, p.y - .9 * grad(vec2(bend * 9., 2.4)))) * smoothstep(.05, .2, abs(p.x));
  float hair = clamp(smoothstep(1. - thick, 1.12 - thick, strand) + loose * smoothstep(.35, .6, strand), 0., 1.) * (1. - ballGuard(p));
  vec3 lock = vec3(.008, .007, .010) + vec3(.17, .175, .18) * pow(strand, 6.) * (.12 + diff);
  col = mix(col, lock, hair);

  col = 1. - exp(-1.25 * max(col, 0.));
  col = pow(col, vec3(.88)) * vec3(1.02, 1.01, .94);
  gl_FragColor = vec4(col, 1.);
}
`.replace('void main(){', `float ballGuard(vec2 p){ return .75 * smoothstep(.13, .09, min(length(p - vec2(-.282, -.108)), length(p - vec2(.262, -.092)))); }
void main(){`);

// 盖在房间上面：mode 0 是黑暗，留一小块看得到门；1 是脸；2 是全黑
const COVER = `
precision highp float;
varying vec2 uv0;
uniform sampler2D face; uniform vec2 res; uniform float mode; uniform float deep; uniform vec2 hole; uniform float wide; uniform float t;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 px = uv0 * res;
  float grain = hash(floor(px * .75) + floor(t * 24.) * 17.) - .5;
  if (mode > 1.5) { gl_FragColor = vec4(vec3(.0), 1.); return; }
  if (mode > .5) {
    vec2 o = (uv0 - .5) * .006;
    vec3 c = vec3(texture2D(face, uv0 + o).r, texture2D(face, uv0).g, texture2D(face, uv0 - o).b);
    c *= 1. - .55 * smoothstep(.45, .95, length(uv0 - .5) * 1.3);
    c += grain * .11;
    gl_FragColor = vec4(c, 1.);
    return;
  }
  float near = length((px - hole) / vec2(wide, wide * 1.35));
  float a = deep * mix(.30, 1.06, smoothstep(.1, 1.05, near));
  gl_FragColor = vec4(vec3(.004, .003, .008) + max(0., grain) * .035 * deep, min(a, .995));
}
`;

// face：要画哪一张脸，没给就是门后面那张
export function buildFace(renderer, face = FACE) {
  const lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pane = new THREE.PlaneGeometry(2, 2);
  const target = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false });
  target.texture.colorSpace = THREE.NoColorSpace;
  const u = { res: { value: new THREE.Vector2(1, 1) }, t: { value: 0 }, gape: { value: 0 }, zoom: { value: 1 }, push: { value: new THREE.Vector2() }, roll: { value: 0 } };
  const c = { face: { value: target.texture }, res: { value: new THREE.Vector2(1, 1) }, mode: { value: 0 }, deep: { value: 0 }, hole: { value: new THREE.Vector2() }, wide: { value: 1 }, t: { value: 0 } };
  const scene = (uniforms, fragmentShader, transparent) => {
    const s = new THREE.Scene();
    const m = new THREE.Mesh(pane, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, transparent, depthTest: false, depthWrite: false }));
    m.frustumCulled = false;
    s.add(m);
    return s;
  };
  const faceScene = scene(u, face, false);
  const cover = scene(c, COVER, true);
  const ratio = renderer.getPixelRatio();

  function resize(w, h) {
    c.res.value.set(w, h);
    const k = Math.min(1.5, 1100 / Math.max(w, h)); // 脸算得很细，限制大小手机才跑得动
    target.setSize(Math.round(w * k), Math.round(h * k));
    u.res.value.set(w * k, h * k);
  }
  function paint() {
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(faceScene, lens);
    renderer.setRenderTarget(was);
  }

  return {
    resize,
    ratio,
    warm() { u.gape.value = 1; paint(); renderer.compile(cover, lens); },
    dark(deep, [x, y], wide, t) { c.mode.value = 0; c.deep.value = deep; c.hole.value.set(x, c.res.value.y - y); c.wide.value = wide; c.t.value = t; },
    // s：突脸后过了几秒
    show(s) {
      const rush = 1 - Math.exp(-s * 26);
      const jolt = Math.exp(-s * 1.1);
      u.t.value = s + 3;
      c.t.value = s;
      u.gape.value = Math.min(1, 0.12 + s * 7) * (0.94 + 0.06 * Math.sin(s * 47));
      u.zoom.value = 0.4 + rush * 0.95 + s * 0.42;
      u.push.value.set(Math.sin(s * 71) * 0.035 * jolt + Math.sin(s * 23) * 0.02, Math.cos(s * 63) * 0.04 * jolt);
      u.roll.value = Math.sin(s * 19) * 0.035 + 0.05;
      c.mode.value = 1;
      paint();
    },
    black() { c.mode.value = 2; },
    hide() { c.mode.value = 0; c.deep.value = 0; },
    draw() {
      if (!c.mode.value && !c.deep.value) return;
      renderer.autoClear = false;
      renderer.render(cover, lens);
      renderer.autoClear = true;
    },
  };
}
