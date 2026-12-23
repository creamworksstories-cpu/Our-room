// 房间里的音乐：东西写了 music，镜头靠近就听得到，声音像音乐盒。
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// 'E5 E5 E5:2 -:2' → 每个音在第几拍、多高，以及一共几拍
export function readTune(text) {
  const notes = [];
  let beat = 0;
  for (const word of String(text).trim().split(/\s+/)) {
    const m = /^(?:([A-G])(#?)([2-7])|-)(?::(\d*\.?\d+))?$/.exec(word);
    const long = Number(m?.[4] ?? 1);
    if (!m || !long) throw new Error(`看不懂音符「${word}」，要写成 E5、F#4:2（两拍）或 -（停一拍）`);
    if (m[1]) notes.push({ beat, hz: 440 * 2 ** ((STEPS[m[1]] + m[2].length + m[3] * 12 - 57) / 12) });
    beat += long;
  }
  return { notes, beats: beat };
}

// 一首歌：几个声部排成一条时间线，单位是秒
export function readSong({ beat, tunes }) {
  if (!(beat > 0) || !tunes?.length) throw new Error('music 每首要写成 { beat: 一拍几秒, tunes: [旋律, 伴奏] }');
  const all = tunes.map(readTune);
  const notes = all.flatMap((v) => v.notes).map((n) => ({ at: n.beat * beat, hz: n.hz })).sort((a, b) => a.at - b.at);
  if (!notes.length) throw new Error('music 里有一首没有音符');
  return { notes, long: Math.max(...all.map((v) => v.beats)) * beat };
}

// 拨一下音乐盒：[几倍音高, 多大声, 响多久]
export function pluck(ctx, out, hz, at) {
  for (const [times, loud, last] of [[1, 0.2, 1.7], [2, 0.05, 0.9], [5.4, 0.02, 0.25]]) {
    const osc = ctx.createOscillator();
    const fade = ctx.createGain();
    osc.frequency.value = hz * times;
    fade.gain.setValueAtTime(0, at);
    fade.gain.linearRampToValueAtTime(loud, at + 0.004);
    fade.gain.exponentialRampToValueAtTime(0.0001, at + last);
    osc.connect(fade).connect(out);
    osc.start(at);
    osc.stop(at + last);
  }
}

// near(place)：镜头离它多近，0 听不到，1 最大声。changed：声音开了或关了
export function playMusic(places, near, changed) {
  const boxes = places.map((place) => ({ place, songs: place.def.music.map(readSong), song: 0, note: 0, from: 0, loud: 0 }));
  let ctx = null;
  let bus = null; // 所有音乐都经过这里，要安静时一起关小
  let off = false; // 每次打开网页都是开着的

  const on = () => !off && ctx?.state === 'running';
  // 一打开就试着播。有的浏览器要等访客碰一下网页才准出声，那就等碰的时候再叫一次
  function wake() {
    if (off || document.hidden) return;
    if (!ctx) {
      ctx = new AudioContext();
      ctx.onstatechange = changed;
      bus = ctx.createGain();
      bus.connect(ctx.destination);
      for (const b of boxes) { b.out = ctx.createGain(); b.out.gain.value = 0; b.out.connect(bus); }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  // 回传按完以后是不是开着
  function toggle() {
    off = !off;
    if (off) ctx?.suspend(); else wake();
    changed();
    return !off;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend(); else wake(); });

  function step() {
    if (!on()) return;
    const now = ctx.currentTime;
    for (const b of boxes) {
      const loud = near(b.place);
      if (Math.abs(loud - b.loud) > 0.01 || (!loud && b.loud)) { b.loud = loud; b.out.gain.setTargetAtTime(loud, now, 0.2); }
      if (!loud) continue; // 没人听就停在这里，靠近了再接着弹
      for (;;) {
        const { notes, long } = b.songs[b.song];
        const { at, hz } = notes[b.note];
        if (b.from + at < now) b.from = now + 0.05 - at;
        if (b.from + at > now + 0.5) break;
        pluck(ctx, b.out, hz, b.from + at);
        if (++b.note === notes.length) { b.from += long + 1.5; b.note = 0; b.song = (b.song + 1) % b.songs.length; }
      }
    }
  }
  // sound：别的声音要用同一个出口；访客关了声音就是 null
  const sound = () => (on() ? ctx : null);
  const hush = (quiet) => bus?.gain.setTargetAtTime(quiet ? 0 : 1, ctx.currentTime, 0.25);
  return { wanted: () => !off, wake, toggle, step, sound, hush };
}
