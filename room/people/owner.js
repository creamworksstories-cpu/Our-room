// Liren（房主）。想换样子就改 look，或叫 Claude「把我的小人改成……」。
// 每个选项能填什么，看 CLAUDE.md 的「小人」一节。
const LAB = '#f3f0ea'; // 白大褂
const look = {
  skin: '#ffdcc2',
  hair: 'short',
  hairColor: '#33272f',
  eyes: 'round',
  eyeColor: 'jade',
  top: 'overalls',
  topColor: 'mango',
  bottomColor: 'indigo',
  shoeColor: 'berry',
  hat: 'cap',
  hatColor: '#7f4a2c',
};

export default {
  name: 'Liren',
  git: ['creamworksstories-cpu'], // GitHub / Git 上的名字，用来显示是谁改的
  at: [5, 4.4],                   // 一开始站在哪里
  look,
  says: ['这里还很空，放点什么好？', '火锅滚了！', '猫又在睡觉'], // 偶尔会说的话
  // 在地下实验室的样子：换上白大褂，手里拿着三号舱的钥匙
  below: {
    at: [6.6, 2.5],
    look: { ...look, top: 'tee', topColor: LAB, shoeColor: 'ink' },
    says: ['这个实验室现在归我管', '钥匙在我这里哦', '阿桄，里面舒服吗？', '三号舱有新住客了', '乖乖待着，别乱动'],
    laugh: '哈哈哈，出不来了吧！',
    wear({ body }) {
      // 白大褂：下摆盖到膝盖，中间敞开，看得到里面的黄衣服和领结
      body.lathe(LAB, [[0.2, 0.17], [0.285, 0.16], [0.275, 0.24], [0.225, 0.46], [0.2, 0.5]]);
      body.box('mango', [0.1, 0.5, 0.05], [0, 0.2, 0.2], { round: 0.015, tilt: [-9, 0, 0], line: false });
      for (const s of [-1, 1]) {
        body.flat('white', [[0, 0], [s * 0.1, 0.17], [s * 0.05, 0.22], [s * 0.01, 0.16]], 0.03, [s * 0.035, 0.52, 0.2], { tilt: [-14, s * 8, 0] });
        body.ball('berry', [0.09, 0.07, 0.05], [s * 0.045, 0.655, 0.175], { tilt: [0, 0, s * 16] });
      }
      for (const y of [0.3, 0.4]) body.ball('ink', [0.035, 0.035, 0.02], [0.09, y, 0.245], { line: false });
      // 胸前的名牌
      body.box('sky', [0.09, 0.06, 0.02], [-0.115, 0.5, 0.2], { round: 0.008, tilt: [-10, -24, 0] });
      const key = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
      key.ring('gold', [0.105, 0.032], [0, 0.4, 0.05], { tilt: [90, 0, 0] });
      key.bar('gold', [0, 0.32, 0.05], [0, -0.08, 0.05], 0.032);
      for (const y of [-0.05, 0.04]) key.box('gold', [0.12, 0.05, 0.05], [-0.07, y, 0.05], { round: 0.012 });
    },
  },
};
