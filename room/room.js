// 房间本身：名字、大小、地板、墙和门。
export default {
  name: '我们的房间',
  size: [10, 10],   // [x 方向几格, y 方向几格]
  height: 4,        // 墙高
  floor: 'wood',    // room/patterns/ 里的地板花样
  areas: [          // 局部换一种地板：从 at 开始，铺 size 这么大
    { pattern: 'nyonya', at: [5, 5], size: [5, 5] },
  ],
  walls: { left: 'mint', right: 'cream' },
  trim: 'white',    // 踢脚线
  base: 'grape',    // 地基侧面
  door: { wall: 'left', at: 7.6, color: 'orange' }, // 门宽 1.7
};
