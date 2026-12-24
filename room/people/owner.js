// Liren（房主）。想换样子就改 look，或叫 Claude「把我的小人改成……」。
// 每个选项能填什么，看 CLAUDE.md 的「小人」一节。
const LAB = '#f3f0ea'; // 白大褂
// 复古英伦绅士：墨绿粗呢外套、芥末黄马甲、酒红领结、格纹长裤
const TWEED = '#41614f';
const LAPEL = '#2f4a3c';
const TROUSERS = '#b99a72';

// 格纹长裤和白色鞋套，楼上楼下都穿
function trousers(body) {
  for (const leg of [body.parts.legL, body.parts.legR]) {
    for (const y of [-0.09, -0.18]) leg.ring('walnut', [0.083, 0.012], [0, y, 0], { line: false });
    leg.bar('walnut', [0, -0.02, 0.09], [0, -0.22, 0.09], 0.011, { line: false });
    leg.tube('cream', [0.118, 0.11, 0.085], [0, -0.275, 0.012], { round: 0.02 });
  }
}

const look = {
  skin: '#ffdcc2',
  hair: 'short',
  hairColor: '#33272f',
  eyes: 'round',
  eyeColor: 'jade',
  top: 'tee',
  topColor: TWEED,
  bottomColor: TROUSERS,
  shoeColor: 'walnut',
  hat: 'cap',
  hatColor: '#7f4a2c',
};

export default {
  name: 'Liren',
  git: ['creamworksstories-cpu'], // GitHub / Git 上的名字，用来显示是谁改的
  at: [5, 4.4],                   // 一开始站在哪里
  look,
  says: ['这里还很空，放点什么好？', '火锅滚了！', '猫又在睡觉'], // 偶尔会说的话
  // 只有阿桄在自己电脑上预览时，才看得到有个 Liren 站在客厅角落
  lurk: { who: 'aguang', line: '你终于发现我了' },
  // 在地下实验室的样子：换上白大褂，手里拿着三号舱的钥匙
  below: {
    at: [6.6, 2.5],
    look: { ...look, top: 'tee', topColor: LAB, shoeColor: 'ink' },
    says: ['这个实验室现在归我管', '钥匙在我这里哦', '阿桄，里面舒服吗？', '三号舱有新住客了', '乖乖待着，别乱动'],
    laugh: '哈哈哈，出不来了吧！',
    live: undefined, // 钥匙一直拿在手上
    wear({ body }) {
      trousers(body);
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
  wear({ body }) {
    trousers(body);
    // 收腰外套，后面开衩的长下摆
    body.lathe(TWEED, [[0.252, 0.3], [0.262, 0.31], [0.222, 0.44], [0.2, 0.58], [0.145, 0.735], [0.12, 0.745]]);
    for (const s of [-1, 1]) body.flat(TWEED, [[-0.07, 0.1], [0.07, 0.1], [0.085, -0.08], [0.05, -0.13], [-0.05, -0.13], [-0.085, -0.08]], 0.04, [s * 0.088, 0.3, -0.222], { tilt: [8, s * -20, 0] });
    // 马甲、白衬衫、翻领
    body.flat('mango', [[-0.08, 0.27], [0, 0.15], [0.08, 0.27], [0.09, 0.02], [0.045, -0.05], [0, 0], [-0.045, -0.05], [-0.09, 0.02]], 0.04, [0, 0.37, 0.238], { tilt: [-12, 0, 0] });
    body.flat('white', [[-0.075, 0.13], [0.075, 0.13], [0, -0.03]], 0.04, [0, 0.56, 0.205], { tilt: [-16, 0, 0], line: false });
    for (const y of [0.39, 0.46]) body.ball('gold', [0.034, 0.034, 0.025], [0, y, 0.264 - (y - 0.39) * 0.2], { line: false });
    for (const s of [-1, 1]) {
      body.flat(LAPEL, [[s * 0.05, 0.16], [s * 0.135, 0.11], [s * 0.115, 0.04], [s * 0.145, 0.03], [s * 0.08, -0.11]], 0.03, [0, 0.55, 0.2], { tilt: [-15, s * 10, 0] });
      body.ball('berry', [0.12, 0.09, 0.06], [s * 0.058, 0.635, 0.185], { tilt: [0, 0, s * 14] });
      // 手肘补丁
      body.parts[s > 0 ? 'armL' : 'armR'].ball('bronze', [0.05, 0.09, 0.08], [s * 0.105, -0.13, -0.02], { line: false });
    }
    body.ball('berry', [0.05, 0.055, 0.06], [0, 0.65, 0.2]);
    // 胸前的白手帕、怀表的金链子
    body.flat('white', [[-0.045, 0], [0.045, 0], [0.03, 0.055], [0, 0.03], [-0.03, 0.065]], 0.025, [0.145, 0.51, 0.168], { tilt: [-14, 38, 0] });
    const chain = [[0.015, 0.43, 0.254], [0.06, 0.395, 0.258], [0.115, 0.395, 0.24], [0.15, 0.43, 0.2]];
    for (let i = 1; i < chain.length; i++) body.bar('gold', chain[i - 1], chain[i], 0.013, { line: false });
    // 收好的长柄伞，当拐杖拿
    const cane = body.parts.armR.part('held', [-0.105, -0.26, 0.04]);
    cane.bar('darkwood', [0, -0.05, 0.05], [0, 0.12, 0.05], 0.024);
    cane.ring('darkwood', [0.055, 0.024], [0, 0.096, 0.105], { tilt: [0, 0, 90] });
    cane.lathe('ink', [[0, -0.38], [0.02, -0.38], [0.06, -0.13], [0.045, -0.05], [0, -0.04]], [0, 0, 0.05]);
    cane.ring('berry', [0.055, 0.014], [0, -0.2, 0.05], { line: false });
  },
  // 举起双手时伞会戳到脸，先收起来
  live({ held }, t, act) { held.visible = !['laugh', 'ouch', 'cheer'].includes(act); },
};
