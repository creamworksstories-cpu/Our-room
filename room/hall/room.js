// 朱拉大森林盟主厅：Yuki 假扮盟主、招募暗黑使者和魔王的地方。写法和客厅的 room/room.js 一样。
export default {
  name: '朱拉大森林盟主厅',
  short: '盟主厅',        // 按钮和格子上用的短名字
  enter: '去盟主厅',      // 客厅里「过去」的按钮
  leave: '回客厅',        // 这里「回去」的按钮
  size: [10, 10],
  height: 4,
  floor: 'moss-stone',
  walls: { left: 'forest', right: 'forest' },
  trim: 'darkleaf',
  edge: '#4a6b4c',
  base: 'soil',
  outside: ['#4f8f78', '#22504a 60%', '#12302e'], // 房间外面的颜色，从中间到四周
  gloom: 0.22,            // 开着灯也有多暗：0 像白天，1 像晚上
};
