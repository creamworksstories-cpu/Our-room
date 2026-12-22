// Liren（房主）。想换样子就改 look，或叫 Claude「把我的小人改成……」。
// 每个选项能填什么，看 CLAUDE.md 的「小人」一节。
export default {
  name: 'Liren',
  git: ['creamworksstories-cpu'], // GitHub / Git 上的名字，用来显示是谁改的
  at: [5, 4.4],                   // 一开始站在哪里
  look: {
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
  },
  says: ['这里还很空，放点什么好？', '火锅滚了！', '猫又在睡觉'], // 偶尔会说的话
};
