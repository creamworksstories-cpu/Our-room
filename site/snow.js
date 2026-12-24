// 房间外面的雪：room.js 写了 snow: true 的房间才下。画在房间后面，所以不会飘进屋里。
export function buildSnow(canvas, still) {
  const c = canvas.getContext('2d');
  let size = [0, 0];
  let flakes = [];
  let t = 0;
  let drawn = false;
  let colors = ['#fff']; // 平常下雪；今日怪事可以换成别的

  function resize(w, h) {
    const sharp = Math.min(devicePixelRatio, 1.5);
    size = [w, h];
    canvas.width = Math.round(w * sharp);
    canvas.height = Math.round(h * sharp);
    c.setTransform(sharp, 0, 0, sharp, 0, 0);
    const n = Math.min(190, Math.round((w * h) / 6000));
    // near：0 远，1 近。近的大、落得快
    flakes = Array.from({ length: n }, (_, i) => { const near = (i / n) ** 1.6; return { near, x: Math.random(), y: Math.random(), r: 1.3 + near * 3.6, fall: 22 + near * 58, sway: 6 + Math.random() * 16, beat: 0.4 + Math.random() * 0.8, from: Math.random() * 7 }; });
    drawn = false;
  }

  return {
    resize,
    colors(list) { colors = list; },
    step(dt, on) {
      canvas.hidden = !on;
      if (!on || (still && drawn)) return;
      t += dt;
      const [w, h] = size;
      c.clearRect(0, 0, w, h);
      for (const [i, f] of flakes.entries()) {
        c.fillStyle = colors[i % colors.length];
        const y = ((f.y * (h + 20) + t * f.fall) % (h + 20)) - 10;
        const x = ((f.x * (w + 40) + t * (4 + f.near * 9) + Math.sin(t * f.beat + f.from) * f.sway) % (w + 40) + w + 40) % (w + 40) - 20;
        c.globalAlpha = 0.5 + f.near * 0.45;
        c.beginPath();
        c.arc(x, y, f.r, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      drawn = true;
    },
  };
}
