// 门的声音：全部当场合成，没有用录音。最后都经过限幅，再大声也不会爆音。

export function doorSound(ctx, to = ctx.destination) {
  const rate = ctx.sampleRate;
  const gain = (v, next) => { const g = ctx.createGain(); g.gain.value = v; if (next) g.connect(next); return g; };
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -9;
  limit.knee.value = 3;
  limit.ratio.value = 16;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  const out = gain(0.8, to);
  limit.connect(out);
  const dry = gain(1, limit);

  // 空房间的回音
  const echo = ctx.createConvolver();
  const tail = ctx.createBuffer(2, rate * 2.8, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = tail.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < d.length; i++) { low += ((Math.random() * 2 - 1) - low) * 0.35; d[i] = low * (1 - i / d.length) ** 3.2; }
  }
  echo.buffer = tail;
  echo.connect(gain(0.5, limit));
  const wet = gain(1, echo);

  const hiss = ctx.createBuffer(1, rate * 3, rate);
  { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  let live = [];
  const keep = (node, start, stop) => { node.start(start); node.stop(stop); live.push(node); node.onended = () => { live = live.filter((n) => n !== node); }; return node; };
  const bus = (v, space = 0.4) => { const g = gain(v, dry); g.connect(gain(space, wet)); return g; };
  const tone = (type, hz, start, stop, next) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(next); return keep(o, start, stop); };
  const wind = (start, stop, next) => { const n = ctx.createBufferSource(); n.buffer = hiss; n.loop = true; n.connect(next); return keep(n, start, stop); };
  const band = (type, hz, q, next) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(next); return f; };
  // 音量的形状：[[几秒, 多大声], ...]
  const shape = (g, at, points) => { g.gain.setValueAtTime(points[0][1], at + points[0][0]); for (const [s, v] of points.slice(1)) g.gain.linearRampToValueAtTime(v, at + s); };
  const crush = (hard) => { const w = ctx.createWaveShaper(); w.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(((i / 512) - 1) * hard)); w.oversample = '2x'; return w; };
  // 铺垫的声音都压低，突脸那一下才有落差
  const calm = (v, space) => bus(v * 0.34, space);
  const now = () => ctx.currentTime + 0.01;

  return {
    // 叩、叩、叩
    knock(at = now()) {
      [0, 0.42, 0.84].forEach((s, i) => {
        const v = bus(0.5 + i * 0.1, 0.7);
        const [a, b, c] = [gain(0, v), gain(0, v), gain(0, v)];
        shape(a, at + s, [[0, 0], [0.003, 1], [0.05, 0.3], [0.2, 0]]);
        const o = tone('sine', 98, at + s, at + s + 0.22, a);
        o.frequency.setValueAtTime(105, at + s);
        o.frequency.exponentialRampToValueAtTime(50, at + s + 0.12);
        shape(b, at + s, [[0, 0], [0.002, 0.9], [0.07, 0]]);
        wind(at + s, at + s + 0.1, band('lowpass', 1100, 1, b));
        shape(c, at + s, [[0, 0], [0.002, 7], [0.05, 0]]);
        wind(at + s, at + s + 0.06, band('bandpass', 640, 7, c));
      });
    },

    // 灯灭：继电器「喀」一声
    lamp(i = 0, at = now()) {
      const v = calm(0.8, 1);
      const [a, b] = [gain(0, v), gain(0, v)];
      shape(a, at, [[0, 0], [0.001, 1.4], [0.03, 0]]);
      wind(at, at + 0.05, band('bandpass', 1900 - i * 420, 3, a));
      shape(b, at, [[0, 0], [0.004, 0.7], [0.4, 0]]);
      tone('sine', 62 - i * 9, at, at + 0.45, b);
    },

    heart(loud = 0.7, at = now()) {
      for (const [s, k] of [[0, 1], [0.19, 0.7]]) {
        const g = gain(0, calm(loud * k * 1.3, 0.1));
        shape(g, at + s, [[0, 0], [0.012, 1], [0.17, 0]]);
        const o = tone('sine', 60, at + s, at + s + 0.2, g);
        o.frequency.setValueAtTime(68, at + s);
        o.frequency.exponentialRampToValueAtTime(38, at + s + 0.15);
      }
    },

    // 低鸣，加上越来越尖的弦，最后突然断掉
    drone(long = 4.4, at = now()) {
      const low = gain(0, calm(0.8, 0.5));
      shape(low, at, [[0, 0], [long * 0.5, 0.35], [long - 0.02, 0.6], [long, 0]]);
      const f = band('lowpass', 150, 2, low);
      for (const hz of [36.7, 38.6, 55, 58.6]) tone('sawtooth', hz, at, at + long + 0.05, gain(0.35, f));
      const high = gain(0, calm(1, 0.9));
      shape(high, at, [[0, 0], [long * 0.45, 0.03], [long * 0.8, 0.16], [long - 0.02, 0.42], [long, 0]]);
      const g = band('bandpass', 1700, 0.6, high);
      for (const [i, hz] of [830, 880, 932, 988, 1397, 1480].entries()) {
        const o = tone('sawtooth', hz, at, at + long + 0.05, gain(0.4, g));
        o.frequency.linearRampToValueAtTime(hz * 1.19, at + long);
        tone('sine', 5.3 + i * 0.7, at, at + long + 0.05, gain(hz * 0.012, o.frequency));
      }
    },

    // 生锈的门轴
    creak(long = 2.5, at = now()) {
      const v = gain(0, calm(3.2, 0.8));
      shape(v, at, [[0, 0], [0.1, 0.8], [long * 0.7, 1], [long, 0]]);
      const rub = gain(0, null);
      for (const [hz, q, k] of [[590, 14, 1], [1120, 18, 0.9], [1930, 14, 0.5], [3100, 10, 0.2]]) { const f = band('bandpass', hz, q, gain(k, v)); f.frequency.linearRampToValueAtTime(hz * 1.22, at + long); rub.connect(f); } // 只留高音的摩擦声
      const o = tone('sawtooth', 60, at, at + long + 0.05, rub);
      for (let s = 0; s < long; s += 0.03 + Math.random() * 0.07) {
        o.frequency.linearRampToValueAtTime(38 + 70 * Math.random() * (0.4 + s / long), at + s);
        rub.gain.linearRampToValueAtTime(Math.random() < 0.25 ? 0.05 : 0.5 + Math.random() * 0.5, at + s);
      }
    },

    // 贴着耳朵吸一口气
    breath(at = now()) {
      const pan = ctx.createStereoPanner();
      pan.connect(gain(1, dry));
      pan.pan.setValueAtTime(-0.9, at);
      pan.pan.linearRampToValueAtTime(0.5, at + 0.9);
      const g = gain(0, pan);
      shape(g, at, [[0, 0], [0.25, 0.12], [0.8, 0.5], [0.9, 0]]);
      for (const [a, b, q] of [[700, 1500, 3], [1900, 3300, 4]]) { const f = band('bandpass', a, q, g); f.frequency.setValueAtTime(a, at); f.frequency.exponentialRampToValueAtTime(b, at + 0.85); wind(at, at + 0.95, f); }
    },

    // 突脸的尖叫：几层人声、低吼、弦、重击叠在一起
    // 集中在 1 到 4 千赫，那是人耳最敏感、手机喇叭也放得出来的地方
    scream(at = now()) {
      const end = 1.42;
      const press = crush(2.6); // 压扁成一整面墙的声音，峰值不会超过 1
      press.connect(gain(0.44, to)); // 上限：和一般音乐差不多大声，不伤耳朵
      press.connect(gain(0.12, wet));
      const all = gain(1, press);

      const thin = band('highpass', 420, 0.7, all);
      const voice = gain(0, thin);
      shape(voice, at, [[0, 0], [0.003, 2.6], [0.9, 2.3], [end - 0.04, 1.8], [end, 0]]);
      const rough = gain(0.6, voice); // 每秒几十下的抖动，人耳听了会本能地紧张
      tone('sine', 71, at, at + end, gain(0.4, rough.gain));
      tone('sine', 43, at, at + end, gain(0.2, rough.gain));
      const grit = crush(6);
      for (const [hz, q, k] of [[1150, 2.5, 0.8], [1900, 3, 1.1], [2900, 3.5, 1.5], [4100, 4, 1.1]]) grit.connect(band('bandpass', hz, q, gain(k, rough)));
      for (const [times, k] of [[1, 0.5], [1.017, 0.45], [1.498, 0.35], [2.03, 0.25]]) {
        const o = tone('sawtooth', 700, at, at + end, gain(k, grit));
        o.frequency.setValueAtTime(620 * times, at);
        o.frequency.exponentialRampToValueAtTime(1350 * times, at + 0.07);
        o.frequency.linearRampToValueAtTime(1580 * times, at + 0.5);
        o.frequency.exponentialRampToValueAtTime(880 * times, at + end);
        tone('sine', 29, at, at + end, gain(55 * times, o.frequency));
      }

      const spit = gain(0, all);
      shape(spit, at, [[0, 0], [0.001, 1.6], [0.09, 0.5], [end - 0.1, 0.35], [end, 0]]);
      wind(at, at + end, band('highpass', 1900, 0.7, spit));

      const stab = gain(0, all);
      shape(stab, at, [[0, 0], [0.002, 0.9], [0.3, 0.45], [end, 0]]);
      for (const hz of [1109, 1175, 1245, 1661, 1760, 2349, 2489, 3322]) tone('sawtooth', hz, at, at + end, gain(0.14, stab));

      const growl = gain(0, all);
      shape(growl, at, [[0, 0], [0.01, 0.34], [end - 0.1, 0.26], [end, 0]]);
      const mud = crush(8);
      mud.connect(band('bandpass', 330, 0.8, growl));
      for (const hz of [83, 58.7]) { const o = tone('sawtooth', hz, at, at + end, gain(0.6, mud)); o.frequency.linearRampToValueAtTime(hz * 0.68, at + end); }

      const boom = gain(0, all);
      shape(boom, at, [[0, 0], [0.003, 0.9], [0.16, 0.35], [0.5, 0]]);
      const o = tone('sine', 120, at, at + 0.55, boom);
      o.frequency.setValueAtTime(170, at);
      o.frequency.exponentialRampToValueAtTime(38, at + 0.35);
    },

    stop() { for (const n of live) { try { n.stop(); } catch { /* 已经停了 */ } } live = []; },
  };
}
