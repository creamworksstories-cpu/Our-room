// 飞龙的窝：树枝编的圈，里面一个软垫。两只龙的窝共用，只是垫子颜色不一样。
export const NEST = [1.3, 1.3, 0.75];
export function nest(k, cushion, trim) {
  k.lathe('darkwood', [[0, 0], [0.44, 0], [0.58, 0.14], [0.6, 0.28], [0.5, 0.3], [0.44, 0.16], [0, 0.14]], [0, 0, 0], { sides: 18 });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const b = a + 0.62;
    const [r, y] = [0.545, 0.1 + ((i * 7) % 5) * 0.045];
    k.bar(['wood', 'walnut', 'lightwood'][i % 3], [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(b) * r, y + (i % 2 ? 0.06 : -0.02), Math.cos(b) * r], 0.036, { sides: 6 });
  }
  k.ball(cushion, [0.94, 0.24, 0.94], [0, 0.14, 0]);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; k.ball(trim, [0.12, 0.1, 0.12], [Math.sin(a) * 0.4, 0.22, Math.cos(a) * 0.4]); }
}
