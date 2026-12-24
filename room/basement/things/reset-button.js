// 三号舱的复原按钮。里面的人烧焦了会亮红灯，楼下的人会自己走来按；访客点它也有效。
export default {
  name: '三号舱复原按钮',
  at: [6.92, 1.3],
  size: [0.62, 0.62, 1.32],
  resets: 'tank-broken',   // 复原哪一样东西里的人
  stand: [0, 0.8],         // 按的人站在哪里
  call: '我来救你了～',
  build(k) {
    k.tube('iron', [0.28, 0.24, 0.1]);
    k.tube('slate', [0.12, 0.12, 0.56], [0, 0.08, 0]);
    k.box('iron', [0.56, 0.16, 0.5], [0, 0.6, 0], { tilt: [16, 0, 0], round: 0.05 });
    k.ring('mango', [0.17, 0.03], [0, 0.74, 0.02], { tilt: [16, 0, 0] });
    k.part('button', [0, 0.75, 0.02]).lathe('toxic', [[0, 0], [0.15, 0], [0.15, 0.07], [0.1, 0.13], [0, 0.15]], [0, 0, 0], { tilt: [16, 0, 0] });
    // 后面的牌子
    k.bar('iron', [0, 0.62, -0.2], [0, 0.92, -0.24], 0.03);
    k.box('ink', [0.58, 0.32, 0.05], [0, 0.88, -0.24], { round: 0.03 });
    k.picture({
      size: [0.52, 0.26], at: [0, 0.91, -0.208], glow: true,
      draw(c, w, h) {
        c.fillStyle = '#173a2a';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#9dff57';
        c.font = '900 20px "PingFang SC", "Microsoft YaHei", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('复原', w / 2, h / 2 + 1);
      },
    });
    k.part('alarm', [0, 1.2, -0.24]).ball('#ff4a5e', [0.12, 0.11, 0.12], [0, 0, 0], { glow: true });
    k.part('calm', [0, 1.2, -0.24]).ball('leaf', [0.12, 0.11, 0.12], [0, 0, 0]);
  },
  live({ button, alarm, calm }, t, night, since, inside) {
    button.position.y = 0.75 - (since < 0.5 ? 0.06 * Math.sin((since / 0.5) * Math.PI) : 0);
    const help = !!inside?.done;
    alarm.visible = help;
    calm.visible = !help;
    alarm.scale.setScalar(1 + (help ? Math.sin(t * 6) * 0.18 : 0));
  },
};
