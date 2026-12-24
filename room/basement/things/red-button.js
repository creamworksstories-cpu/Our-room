// 按下去会倒数，然后公布一件坏事。访客按的话，后面还有（site/button-scare.js）
const EVIL = ['WiFi 已关掉', '火锅已换成\n苦瓜汤', '奶茶里的珍珠\n已没收', '沙发已宣布\n归我所有', '哈哈哈\n骗你的'];
let state = { since: Infinity, times: -1, dread: Infinity };

export default {
  name: '千万别按的红按钮',
  at: [8.3, 4.6],
  size: [1.2, 1.1, 2.2],
  work: [[0, 1.0]],
  trap: true,
  build(k) {
    k.box('iron', [1.0, 0.14, 0.92], [0, 0, 0.04], { round: 0.05 });
    k.box('slate', [0.76, 0.6, 0.62], [0, 0.14, 0.06], { round: 0.05, taper: [0.92, 0.92] });
    for (let i = 0; i < 4; i++) k.box(i % 2 ? 'ink' : 'mango', [0.18, 0.12, 0.03], [-0.27 + i * 0.18, 0.2, 0.365], { round: 0.01, line: false, tilt: [-3, 0, 0] });
    k.tube('mango', [0.32, 0.32, 0.07], [0, 0.74, 0.06]);
    k.part('button', [0, 0.8, 0.06]).lathe('berry', [[0, 0], [0.24, 0], [0.24, 0.1], [0.18, 0.19], [0, 0.22]], [0, 0, 0]);
    // 后面的告示牌
    for (const x of [-0.42, 0.42]) k.bar('iron', [x, 0.1, -0.36], [x, 1.86, -0.36], 0.045);
    k.box('ink', [1.12, 0.74, 0.08], [0, 1.14, -0.36], { round: 0.05 });
    k.picture({
      size: [1.02, 0.64], at: [0, 1.19, -0.31], glow: true, every: 0.1,
      draw(c, w, h, t) {
        const { since, times, dread } = state;
        const count = since < 3;
        const real = dread > 6.9 && dread < Infinity; // 不是骗你的
        c.fillStyle = count ? (since % 1 < 0.5 ? '#c22340' : '#7d1230') : real ? '#0d0306' : '#1d1730';
        c.fillRect(0, 0, w, h);
        const text = count ? `${3 - Math.floor(since)}` : real ? (dread < 8.2 ? '你真的\n按了' : '它醒了') : dread < Infinity ? '哈哈哈\n骗你的' : since < 9 ? EVIL[times % EVIL.length] : '千万\n别按';
        const lines = text.split('\n');
        const size = count ? 54 : Math.min(27, 88 / Math.max(...lines.map((l) => [...l].length)));
        c.font = `900 ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = count ? '#ffffff' : real ? '#e0142c' : since < 9 ? '#9dff57' : '#ffcf4a';
        lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + 2 + (i - (lines.length - 1) / 2) * size * 1.12));
      },
    });
    // 警报灯
    k.tube('iron', [0.12, 0.1, 0.08], [0, 1.86, -0.36]);
    k.tube('#7d1230', [0.09, 0.08, 0.18], [0, 1.93, -0.36]);
    k.part('siren', [0, 1.92, -0.36]).tube('#ff4a5e', [0.1, 0.09, 0.2], [0, 0, 0], { glow: true });
  },
  live({ button, siren }, t, night, since, dread = Infinity) {
    if (since < state.since && since < 1) state.times++;
    state.since = since;
    state.dread = dread;
    button.position.y = 0.8 - (since < 0.6 ? 0.11 * Math.sin((since / 0.6) * Math.PI) : 0);
    siren.visible = since < 3 ? since % 0.5 < 0.25 : t % 2 < 0.12;
  },
};
