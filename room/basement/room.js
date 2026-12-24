// 地下室：阿桄的邪恶实验室。写法和楼上的 room/room.js 一样。
export default {
  name: '阿桄的邪恶实验室',
  size: [10, 10],
  height: 4,
  floor: 'lab-tile',
  walls: { left: 'cellar-brick', right: 'cellar-brick' },
  trim: 'iron',
  edge: '#3b3a48',
  base: 'iron',
  gloom: 0.52,      // 开着灯也有多暗：0 像白天，1 像晚上
};
