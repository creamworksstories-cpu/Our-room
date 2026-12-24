// 房间本身：名字、大小、地板、墙和门。
export default {
  name: '我们的房间',
  size: [12, 12],   // [x 方向几格, y 方向几格]
  height: 4,        // 墙高
  floor: 'concrete',   // room/patterns/ 里的地板花样
  snow: true,       // 房间外面在下雪，墙头和地基边会积雪；不要就删掉这一行
  areas: [],        // 局部换一种地板，例如 { pattern: 'nyonya', at: [5, 5], size: [5, 5] }
  walls: { left: 'plaster', right: 'plaster' },
  trim: 'walnut',   // 踢脚线
  edge: '#6f5a4c',  // 墙的上缘、侧边和门框
  base: 'walnut',   // 地基侧面
  door: { wall: 'left', at: 10.1, color: 'walnut', note: '别开门' }, // 门宽 1.7。note 是贴在门上的纸条
};
