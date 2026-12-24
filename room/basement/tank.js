// 培养舱的壳：铁座、玻璃筒、发亮的药水、铁盖。几个培养舱共用，里面泡什么写在 things/ 各自的文件里。
// 正面朝镜头的斜角，所以里面的东西要转 45 度。
export const FACE = Math.PI / 4;
const S = Math.SQRT1_2;

export function base(k, label) {
  k.tube('iron', [0.62, 0.58, 0.32]);
  k.ring('bronze', [0.55, 0.04], [0, 0.29, 0]);
  k.picture({
    size: [0.7, 0.21], at: [S * 0.63, 0.05, S * 0.63], tilt: [0, 45, 0],
    draw(c, w, h) {
      c.fillStyle = '#f3e6b0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#3d3147';
      c.font = '700 13px "PingFang SC", "Microsoft YaHei", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, w / 2, h / 2 + 1);
    },
  });
}

// color 药水、deep 药水暗的地方，都写 #rrggbb
export function tank(k, label, color, deep) {
  base(k, label);
  // 药水的光：立在后面的一块亮板
  k.picture({
    size: [1.0, 1.86], at: [-S * 0.27, 0.32, -S * 0.27], tilt: [0, 45, 0], glow: true,
    draw(c, w, h) {
      const g = c.createRadialGradient(w / 2, h * 0.55, 5, w / 2, h * 0.55, h * 0.62);
      g.addColorStop(0, color);
      g.addColorStop(1, deep);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    },
  });
  // 前面的玻璃：几乎透明，只有反光。下缘跟着圆筒弯
  k.picture({
    size: [1.0, 1.94], at: [S * 0.5, 0.32, S * 0.5], tilt: [0, 45, 0], glow: true,
    draw(c, w, h) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(w, 0);
      c.lineTo(w, h - 30);
      c.ellipse(w / 2, h - 30, w / 2, 30, 0, 0, Math.PI);
      c.closePath();
      c.clip();
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, deep);
      g.addColorStop(0.3, 'rgba(255,255,255,0)');
      g.addColorStop(0.75, 'rgba(255,255,255,0)');
      g.addColorStop(1, deep);
      c.globalAlpha = 0.6;
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalAlpha = 0.5;
      c.fillStyle = '#ffffff';
      c.beginPath(); c.roundRect(15, 26, 7, h - 100, 4); c.fill();
      c.beginPath(); c.roundRect(27, 40, 3.5, h - 150, 2); c.fill();
    },
  });
  k.tube('iron', [0.55, 0.6, 0.2], [0, 2.26, 0]);
  k.tube('iron', [0.45, 0.2, 0.2], [0, 2.46, 0]);
  k.ring('bronze', [0.55, 0.04], [0, 2.24, 0]);
  k.bar('bronze', [0, 2.6, 0], [0, 2.74, 0], 0.07);
  for (let i = 0; i < 6; i++) k.part(`bubble${i}`, [0, 0, 0]).ball('white', [0.07 + (i % 3) * 0.02, 0.07 + (i % 3) * 0.02, 0.07 + (i % 3) * 0.02], [0, 0, 0], { glow: true, line: false });
}

// 泡泡一直往上冒，fast 越大冒得越快
export function bubbles(parts, t, fast = 1) {
  for (let i = 0; i < 6; i++) {
    const k = (t * (0.16 + i * 0.017) * fast + i * 0.37) % 1;
    const a = i * 2.4;
    parts[`bubble${i}`].position.set(Math.sin(a) * 0.33 + Math.sin(t * 3 + i) * 0.02, 0.4 + k * 1.56, Math.cos(a) * 0.33);
  }
}
