// 地下室的红按钮：访客按下去，先倒数、说是骗你的，等人放松了才来真的。
// 黑暗、镜头和声音跟门共用，脸是另一张。小人自己按的时候不会触发。
import { doorSound } from './door-sound.js';
import { NOISE, buildFace } from './door-face.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };

// 缝合脸：嘴本来被线缝住，硬生生扯开。一只眼睛没有眼皮，另一只是空的
const FACE = `
precision highp float;
varying vec2 uv0;
uniform vec2 res; uniform float t; uniform float gape; uniform float zoom; uniform vec2 push; uniform float roll;
${NOISE}
float bump(vec2 p, vec2 c, vec2 r){ vec2 d = (p - c) / r; return exp(-dot(d, d)); }
const vec2 EYE = vec2(-.255, -.13);
const vec2 PIT = vec2(.262, -.115);
const float WIDE = .5;

// 嘴角一路裂到耳朵：上缘、下缘
float top(float x){ return .40 - .82 * x * x + .012 * sin(x * 31.) + .02 * x; }
float low(float x){ float k = max(0., 1. - x * x / (WIDE * WIDE)); return top(x) + (.012 + .50 * gape) * pow(k, .62); }
// 在嘴里是正的，离嘴越远越负
float inMouth(vec2 p){ return min(min(p.y - top(p.x), low(p.x) - p.y), (WIDE - abs(p.x)) * .6); }
// 下巴跟着嘴往下掉
vec2 rest(vec2 p){ float y = p.y < .3 ? p.y : .3 + (p.y - .3) / (1. + .5 * gape); return vec2(p.x + .02 * sin(p.y * 2.), y); }
// 从额头划过空眼睛的疤
float scar(vec2 p){ return p.x - (.30 + .16 * p.y + .035 * sin(p.y * 7.)); }

float height(vec2 p){
  vec2 q = rest(p);
  vec2 m = vec2(sqrt(q.x * q.x + .004), q.y);
  float w = .64 - .16 * smoothstep(.2, 1., q.y) - .03 * smoothstep(-.4, -1., q.y);
  float r2 = q.x * q.x / (w * w) + q.y * q.y / 1.08;
  float h = sqrt(max(0., 1. - r2)) * .62;
  h += .085 * bump(vec2(m.x, q.y + .55 * (m.x - .23) + .03 * fbm(q * 4.)), vec2(.23, -.36), vec2(.19, .12)); // 眉骨往中间压，很凶
  h -= .27 * bump(q, EYE, vec2(.165, .15));
  h -= .42 * bump(q, PIT, vec2(.15, .145));
  h += .12 * bump(m, vec2(.42, .06), vec2(.14, .08));
  h -= .17 * bump(m, vec2(.45, .33), vec2(.10, .2));
  h += .07 * exp(-q.x * q.x / .008) * smoothstep(-.35, -.1, q.y) * smoothstep(.12, .0, q.y);
  h -= .20 * bump(m, vec2(.045, .13), vec2(.032, .062));       // 没有鼻子，只剩两个洞
  float e = inMouth(p);
  h += .05 * exp(-pow((e + .035) / .03, 2.));
  h += .012 * sin((p.y + abs(p.x) * .7) * 95. + fbm(q * 5.) * 8.) * bump(m, vec2(.50, .16), vec2(.10, .20));
  h += .006 * sin(q.y * 60. + fbm(q * 3.) * 14.) * smoothstep(-.42, -.6, q.y);
  float s = scar(q);
  h -= .035 * exp(-s * s / .00016) * smoothstep(.36, .2, q.y);
  h += .022 * exp(-pow((abs(s) - .03) / .016, 2.)) * smoothstep(.36, .2, q.y);
  return h + .026 * fbm(q * 5.) + .0026 * fbm(q * 40.);
}

float line(vec2 p, vec2 a, vec2 b, float r){ vec2 u = b - a, v = p - a; float k = clamp(dot(v, u) / dot(u, u), 0., 1.); return smoothstep(r, r * .45, length(v - u * k)); }

float teeth(vec2 p, float side){
  float edge = side > 0. ? top(p.x) : low(p.x);
  float many = side > 0. ? 15. : 13.;
  float id = floor(p.x * many + side * .25);
  float f = fract(p.x * many + side * .25) - .5;
  float l = (.075 + .085 * hash(vec2(id, side * 5.3))) * (.35 + .65 * gape) * (1. - .55 * p.x * p.x / (WIDE * WIDE));
  float d = (p.y - edge) * side;
  float w = .47 - .20 * smoothstep(.45, 1., d / l) - .12 * hash(vec2(id, 2.));
  return smoothstep(-.002, .008, d) * smoothstep(l, l - .018, d) * smoothstep(w, w - .1, abs(f)) * (.45 + .55 * hash(vec2(id, 9. + side)));
}

void main(){
  vec2 p = (uv0 - .5) * res / min(res.x, res.y * .86) * 2.35;
  p.y = -p.y;
  float a = roll; p = mat2(cos(a), -sin(a), sin(a), cos(a)) * (p - push) / zoom;
  p.y += .16;

  vec2 q = rest(p);
  float w = .64 - .16 * smoothstep(.2, 1., q.y) - .03 * smoothstep(-.4, -1., q.y);
  float r2 = q.x * q.x / (w * w) + q.y * q.y / 1.08;
  float inside = smoothstep(1.01, .94, r2);

  float e0 = .005;
  float h = height(p);
  vec3 n = normalize(vec3(h - height(p + vec2(e0, 0.)), h - height(p + vec2(0., e0)), e0 * 1.1));
  vec3 L = normalize(vec3(.22, .86, .50));                       // 从下面打上来的绿光
  float diff = max(0., dot(n, L));
  float red = max(0., dot(n, normalize(vec3(-.9, -.25, .25))));  // 左边警报灯的红光
  float wet = pow(max(0., dot(reflect(-L, n), vec3(0., 0., 1.))), 26.);

  float blot = fbm(q * 3. + 9.);
  vec3 skin = mix(vec3(.80, .84, .66), vec3(.42, .50, .40), smoothstep(.35, .7, blot));
  float vein = smoothstep(.026, 0., abs(fbm(q * 4.6 + 3.) - .47)) * smoothstep(.2, .6, length(q - vec2(0., .1)));
  skin = mix(skin, vec3(.20, .10, .22), vein * .6);
  skin = mix(skin, vec3(.30, .05, .05), .85 * smoothstep(-.10, -.005, inMouth(p)));
  skin *= 1. - .9 * bump(q, PIT, vec2(.15, .14));
  skin = mix(skin, vec3(.34, .05, .05), .9 * smoothstep(.20, .13, length(q - EYE)));
  float s = scar(q);
  skin = mix(skin, vec3(.26, .03, .04), exp(-s * s / .0004) * smoothstep(.36, .2, q.y));
  vec3 col = skin * (vec3(.035, .040, .034) * (.4 + n.z) + vec3(1.18, 1.5, .98) * pow(diff, 1.25) + vec3(.75, .06, .05) * red * .55 + .07 * pow(max(n.z, 0.), 2.)) + vec3(.8, 1., .75) * wet * .22;
  col *= inside * (1. - .88 * smoothstep(.45, .98, r2));

  // 没有眼皮的眼睛：整颗露出来，瞳孔缩得很小，死死盯着
  vec2 d = q - EYE;
  float r = length(d * vec2(1., 1.04));
  float ball = smoothstep(.128, .118, r);
  vec3 en = normalize(vec3(d / .128, sqrt(max(.02, 1. - r * r / .0164))));
  float thread = smoothstep(.075, 0., abs(noise(vec2(atan(d.y, d.x) * 6., r * 30.)) - .5)) * smoothstep(.03, .11, r);
  vec3 white = mix(vec3(.90, .86, .72), vec3(.55, .04, .04), thread * .85 + .55 * smoothstep(.07, .128, r));
  white *= .22 + .95 * max(0., dot(en, normalize(vec3(.15, .55, .8))));
  vec2 g = d - vec2(.012, .004) - .006 * vec2(noise(vec2(t * 26., 1.)) - .5, noise(vec2(4., t * 23.)) - .5);
  float iris = length(g);
  white = mix(white, vec3(.50, .56, .42) * (.5 + .7 * noise(vec2(atan(g.y, g.x) * 9., 2.))), smoothstep(.040, .034, iris));
  white *= 1. - .75 * smoothstep(.006, 0., abs(iris - .038));
  white = mix(white, vec3(0.), smoothstep(.013, .009, iris));
  white += smoothstep(.014, .004, length(d - vec2(-.035, -.045))) * .9;
  col = mix(col, white, ball * inside);

  // 空的那只：深处有一点绿光，黑色的东西一直流下来
  vec2 o = q - PIT;
  col = mix(col, vec3(0.), smoothstep(.115, .085, length(o * vec2(1., 1.1))));
  col += vec3(.55, 1., .30) * (exp(-dot(o, o) / .00012) + .22 * exp(-dot(o, o) / .0016)) * (.7 + .3 * noise(vec2(t * 30., 7.)));
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float x = PIT.x - .06 + k * .040 + .012 * sin(q.y * 9. + k * 3.);
    float end = .10 + .34 * hash(vec2(k, 4.));
    col *= 1. - .93 * smoothstep(.012 + .004 * hash(vec2(k, 1.)), .004, abs(q.x - x)) * smoothstep(PIT.y - .02, PIT.y + .05, q.y) * smoothstep(end, end - .05, q.y);
  }

  // 疤上的粗线
  for (int i = 0; i < 9; i++) {
    float y = -.80 + float(i) * .125 + .02 * hash(vec2(float(i), 3.));
    float x = .30 + .16 * y + .035 * sin(y * 7.);
    float th = line(q, vec2(x - .055, y - .012), vec2(x + .055, y + .014), .0085);
    col = mix(col, vec3(.012, .010, .014) + .08 * diff, th * inside);
  }

  // 嘴里
  float e = inMouth(p);
  float hole = smoothstep(-.004, .006, e);
  float deep = smoothstep(0., .16, e);
  vec3 mouth = mix(vec3(.16, .015, .018), vec3(0.), deep);
  mouth += vec3(.20, .03, .035) * bump(p, vec2(.03, low(.03) - .05), vec2(.17, .075)) * gape * (.6 + .6 * noise(p * 45.));
  float bite = max(teeth(p, 1.), teeth(p, -1.));
  vec3 bone = mix(vec3(.74, .66, .42), vec3(.30, .16, .07), smoothstep(.45, .8, noise(p * vec2(38., 11.)))) * (.5 + .75 * smoothstep(.2, .9, p.y));
  mouth = mix(mouth, bone, bite);
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float x = -.23 + k * .155 + .012 * sin(p.y * 5. + k * 2.);
    float mid = (p.y - (top(x) + low(x)) * .5) / max(.02, (low(x) - top(x)) * .5);
    mouth += vec3(.34, .36, .28) * smoothstep(.0045 * (.3 + .7 * mid * mid), 0., abs(p.x - x)) * step(.35, gape) * (.3 + .7 * noise(vec2(p.y * 15., k)));
  }
  col = mix(col, mouth, hole * inside);

  // 缝住嘴的黑线：张到一半就断了，剩下的挂在嘴唇上
  for (int i = 0; i < 9; i++) {
    float k = float(i) - 4.;
    float x = k * .098;
    float up = top(x) - .045, dn = low(x) + .045;
    float cut = smoothstep(.45, .6, gape);
    float lean = .02 * (hash(vec2(k, 8.)) - .5);
    float hang = .05 + .10 * hash(vec2(k, 6.));
    float th = line(p, vec2(x, up), vec2(x + lean, mix(dn, top(x) + hang, cut)), .0085);
    th = max(th, cut * line(p, vec2(x + lean, dn), vec2(x + lean * 2., dn - .07 - .05 * hash(vec2(k, 2.))), .008));
    col = mix(col, vec3(.010, .008, .012), th * inside);
    float knot = smoothstep(.017, .010, length(p - vec2(x, up)));
    col = mix(col, vec3(.10, .01, .012), knot * inside);
  }

  // 剩没几根的湿头发
  float bend = p.x + .10 * (fbm(vec2(p.x * 2., p.y * 1.3)) - .5) + .02 * sin(p.y * 4.);
  float strand = smoothstep(.80, .90, noise(vec2(bend * 46. + 9., p.y * .7))) * smoothstep(.15, -.55, p.y + .5 * noise(vec2(bend * 17., 1.)));
  col = mix(col, vec3(.010, .009, .010), strand * .9 * smoothstep(1.35, .9, r2));

  col = 1. - exp(-1.35 * max(col, 0.));
  col = pow(col, vec3(.86));
  gl_FragColor = vec4(col, 1.);
}
`;

// stage：主程序给的镜头、小人、声音等。still：访客要求减少动态，就只有关灯和字
export function buildScare(stage, still) {
  const { renderer, sound, shut, whisper } = stage;
  let face = null;
  let size = [1, 1];
  let play = null;
  let entered = 0;
  let quietUntil = 0; // 吓过以后，先正常一阵子

  function noise() {
    const ctx = sound();
    if (!ctx) return null;
    if (noise.ctx !== ctx) { noise.ctx = ctx; noise.box = doorSound(ctx); }
    return noise.box;
  }

  // 有访客按了
  function press(place, t) {
    if (!play && t >= quietUntil) play = { t: 0, done: new Set(), dark: false, spot: [place.x, 1.5, place.y] };
  }

  function stop(t, scared) {
    if (!play) return;
    if (play.dark) {
      face.hide();
      whisper(null);
      shut(false);
      noise.box?.stop();
      stage.life.release(t, scared ? '哈哈哈哈哈！' : null, 'laugh');
      stage.camera(play.from);
      quietUntil = t + 60;
    }
    play = null;
  }

  function step(dt, t) {
    entered += dt;
    if (!face && entered > 1.5) { face = buildFace(renderer, FACE); face.resize(...size); face.warm(); } // 先准备好，免得突脸时卡一下
    if (!play || !face) return;
    const p = play;
    p.t += dt;
    const T = p.t;
    const once = (at, name, run) => { if (T >= at && !p.done.has(name)) { p.done.add(name); run(); } };

    // 前面 5 秒：倒数、「骗你的」，什么都没发生
    once(5, 'start', () => {
      p.dark = true;
      p.from = stage.camera();
      shut(true);
      stage.wake();                 // 所有实验一起醒来
      stage.life.hold([60, 60]);    // 楼下的人停下来，转头看着屏幕外面
    });
    if (!p.dark) return;
    if (!still) stage.camera(null, ease((T - 5.4) / 3.6), p.from, p.spot);

    // 灯一盏一盏灭，只剩告示牌
    let dark = 0;
    [[5, 0.45], [5.75, 0.74], [6.5, 0.93]].forEach(([at, deep], i) => { if (T >= at) dark = deep; once(at, `lamp${i}`, () => noise()?.lamp(i)); });
    once(6.5, 'drone', () => noise()?.drone(2.8));
    [6.8, 7.6, 8.2, 8.7, 9.05].forEach((at, i) => once(at, `heart${i}`, () => noise()?.heart(0.5 + i * 0.12)));
    face.dark(dark, stage.toScreen(...p.spot), stage.zoom() * 1.2, T);

    if (T < 9.3) return;
    if (still) { face.black(); once(9.6, 'words', () => whisper('叫你别按')); if (T > 11.2) stop(t, true); return; }

    // 全黑，没有声音……有人在你旁边吸一口气……
    if (T < 11 || T >= 12.45) face.black(); else face.show(T - 11);
    once(10.05, 'breath', () => noise()?.breath());
    once(11, 'scream', () => noise()?.scream());
    once(12.8, 'words', () => whisper('叫你别按'));
    once(14.2, 'quiet', () => whisper(null));
    if (T > 14.6) stop(t, true);
  }

  return {
    press,
    step,
    stop: (t) => stop(t, false),
    playing: () => !!play?.dark,
    since: () => play?.t ?? Infinity, // 按下去几秒了，告示牌要跟着换字
    draw: () => { if (play?.dark) face.draw(); },
    resize(w, h) { size = [w, h]; face?.resize(w, h); },
  };
}
