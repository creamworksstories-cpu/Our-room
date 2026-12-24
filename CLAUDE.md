# 我们的房间

几个朋友各自用自己的 Claude Code，一起改同一个房间。网站只用来看，玩的部分就是「叫 Claude 改」。
仓库和网站都是公开的。跟用户说话用中文，少讲技术词：说「上线」，不说 commit、push、rebase。

## 每次改房间照这个顺序

1. `git pull --rebase --autostash`，先拿到朋友最新的改动。
2. `npm run map`，看哪里有东西、哪里空着。
3. 改 `room/` 里的文件（怎么写见下面）。
4. `npm run check`，有问题就改到通过。
5. 用预览看一眼成品：`.claude/launch.json` 里的 `room`，或 `npm start` 后打开 http://localhost:8420 。白天和晚上（「关灯看」）都要看。
6. `npm run ship -- "在窗边放了一盆仙人掌"`。它会再检查、提交、合并朋友的改动、上线。那句话会显示在网站的「最近改动」，用中文写清楚改了什么，不要写英文术语。用户不想让大家知道的改动，那句话用「悄悄」开头，网站上就不会提。

大家说好了：用户叫你改房间，就是同意改好后直接上线，不用再问。用户说「先别上线」就停在第 5 步。

## 规矩

- **一样东西一个文件**，放 `room/things/`，地下室的放 `room/basement/things/`，盟主厅的放 `room/hall/things/`。加新东西就开新文件，不要把几样东西写进同一个，这样两个人同时改才不会撞在一起。
- **别动朋友的东西。** 用户没点名，就不要移动、改样子或删除已有的文件。位置不够，先挑别的空位，再不行就问用户。
- 换小人只改自己那个 `room/people/` 文件。用 `git config user.name` 对照文件里的 `git`，确认哪个是用户本人；都对不上就问，再把名字补进去。
- 不要放真实姓名、电话、地址、邮箱、密码，也不要放别人有版权的图。
- 改 `site/`（网站）和 `tools/`（工具）会影响所有人。用户要的东西用 `room/` 做不到时才改，改完跑 `npm test`。
- 上线失败，照它说的改。它说要按「Push origin」时，请用户在 GitHub Desktop 按一下，不要自己去找或输入密码、token。绝不用 `git push --force`，也不要丢掉朋友的改动。
- 想拿掉某次改动：删文件或 `git revert`，再上线。

## 有人说「我是新来的」

1. 确认有 Git 和 Node.js 20 以上。缺了就告诉他去哪里下载，装好再继续。
2. 问他想显示的名字和 GitHub 名字。用 `https://api.github.com/users/GitHub名字` 查 `id`，在这个仓库设定（不要加 `--global`）：
   `git config user.name "GitHub名字"`、`git config user.email "id+GitHub名字@users.noreply.github.com"`。
3. 做他的小人。先看 `room/people/` 有没有名字对得上、`git` 还是空的文件（例如 `friend.js` 是给 Yuki 的）：有就只在 `git` 补上他的 GitHub 名字，造型已经设计好，他没说要换就不要动。没有才新增一个文件。
4. 给他看预览，满意就上线，然后告诉他平时怎么说就行。

## 有人说「帮我设定自动上线」

让 `npm run ship` 能直接推上去，不用再按 Push origin：
1. 装 GitHub 官方的 `gh`：Windows 用 `winget install GitHub.cli`，Mac 从 https://github.com/cli/cli/releases 下载，下载前先告诉他。
2. 只替这个仓库设定：`git config --local --add credential.https://github.com.helper ""`，再 `git config --local --add credential.https://github.com.helper "!gh的完整路径 auth git-credential"`（路径用 `/`）。
3. 请他自己在终端执行 `gh auth login -h github.com -p https -s workflow -w`，在浏览器输入代码并同意。代码和密码都不要替他输入，也不要叫他贴给你。
4. 用 `git push --dry-run origin main` 确认。

## 坐标

- 客厅是 12 × 12 格（其他房间是 10 × 10），设定在 `room/room.js`。`[0, 0]` 在最里面的墙角，x 往画面右下，y 往左下。1 格大约一把椅子宽，小人高约 1.5。
- 左墙沿着 y，右墙沿着 x。门在左墙 10.1 到 11.8，前面留点路。
- 画面从右下方斜着看，所以高的东西靠墙放，不然会挡住后面。
- 网站上的「显示格子」会标出同样的坐标。

## 今日怪事和雪人

- **今日怪事**：客厅每天发生一件（停电、猫变多……），大家同一天看到同一件。想加新的，在 `site/today.js` 的 `EVENTS` 多写一条。预览时用 http://localhost:8420/?event=cats 指定看哪一件，名字是那条的 `id`。
- **雪人**在院子里（`site/snowman.js`），大家一起堆，次数和排行榜存在同一个数据库。
- **数据库规则**在 `tools/scores-rules.json`。改了要请房主 Liren 到 Firebase 的 Rules 贴上并发布，不然新东西写不进去。

## 地下室

楼下还有一层：阿桄的邪恶实验室，点楼上的地窖口或按「下楼看」就到。那是阿桄的地方，别人没点名就不要动。
- 设定在 `room/basement/room.js`，写法和楼上一样，多一个 `gloom`（开着灯也有多暗，0 到 1）。东西放 `room/basement/things/`，写法也一样，只是引入 kit 要写 `'../../../site/kit.js'`。
- 颜色、地板和墙的花样、小人两层共用。培养舱的壳在 `room/basement/tank.js`。
- **幻觉和真相**：阿桄被关在三号舱，其实是阿桄用「幻觉植入机」（`dream-machine.js`）在 Liren 脑袋里植入的画面。进来先看到幻觉，过一会儿露出真相（Liren 坐在机器上做梦，阿桄在外面），来回切换；点机器马上切换。改 Liren 那一版照旧改，它就是幻觉的内容。
- 直接看地下室：http://localhost:8420/#basement 。

## 盟主厅

点客厅的传送阵或按「去盟主厅」就到「朱拉大森林盟主厅」：Yuki 假扮盟主，在这里招募暗黑使者和魔王。那是 Yuki 的地方，别人没点名就不要动。
- 设定在 `room/hall/room.js`，东西放 `room/hall/things/`。直接看：http://localhost:8420/#hall 。
- **来应征的人**放 `room/hall/guests/`，一人一个文件，欢迎新增。造型和小人写法一样（`look`、`wear`、`live`、`says`、`poked`），再加 `hello`（冒出来时说的话）、`interviews: [{ hired: true, lines: [{ me: '……' }, { them: '录取！', act: 'laugh' }] }]`（随机抽一场，`me` 是应征的人，`them` 是 Yuki，`hired` 是有没有录取）、`tall`（帽子很高时，说的话显示在多高）。照抄 `stone-guard.js`。只写原创角色，不要照搬动画里的人物。现在这六位是一套：`true-chief.js` 橡果是正牌盟主、Yuki 的死党，其他五位都认识橡果。
- 流程：法阵（`summons: true`）被点到或 Yuki 去用 → 冒出一位 → 写了 `recruiter: ['来了来了！']` 的人走过来面试 → 招募处（`stamps: true`）盖章 → 录取就去坐 `reserved: true` 的椅子。六张椅子坐满，或大家都来过了，再点一次法阵就开宴会（圆桌 `council: true`），吃完各自离开、从头来过。
- 这几样东西的 `live` 会多拿到一个参数：椅子是 `{ taken }`，招募处和圆桌是 `{ hired, last, feast }`。

想再加一个房间：新增 `room/名字/room.js` 和 `room/名字/things/`，网站会自己找到，不用改 `site/`。`room.js` 可以多写 `short` 短名字、`enter` 和 `leave` 按钮上的字、`outside` 外面的颜色。再放一样 `stairs: '名字'` 的东西当入口、一样 `stairs: 'room'` 的东西当出口。

## 写一样东西

文件名用小写英文和 `-`。可以照抄的例子：`sofa.js` 能坐、`dining-chair.js` 同款多张、`bubble-tea.js` 放桌上、`orange-cat.js` 会动、`table-lamp.js` 会亮、`clock.js` 挂墙上加画布、`diamond-rug.js` 地毯。

```js
export default {
  name: '仙人掌',            // 网站上显示的名字
  at: [1.5, 5],              // 从哪一格开始（占地最靠墙角的那个点），可以有小数
  size: [0.6, 0.6, 0.9],     // 宽、深、高。画出来的样子不能超出
  turn: 0,                   // 朝向：0 左下、1 右下、2 右上、3 左上
  build(k) {
    k.tube('clay', [0.16, 0.21, 0.26]);
    k.ball('leaf', [0.3, 0.6, 0.3], [0, 0.22, 0]);
  },
};
```

其他可选的：

| 写法 | 作用 |
| --- | --- |
| `on: 'sofa'` | 放在别的东西上面。这时 `at` 是离它中心多远，它搬走会跟着走 |
| `top: 0.46` | 这样东西的台面高度，写了别的东西才能放上来 |
| `seats: [[左右, 高, 前后]]` | 小人可以坐的位置，会面向正面 |
| `wall: 'left'` 或 `'right'` | 挂墙上。`at` 是 [沿墙第几格, 离地多高]，`size` 是 [宽, 高, 突出多少] |
| `rug: true` | 地毯，不挡路，可以压在家具下 |
| `more: [{ at, turn }]` | 同款再摆几个 |
| `music: [{ beat: 0.3, tunes: ['E5 E5 E5:2', 'C4 G4 E4 G4'] }]` | 镜头靠近就听得到的音乐盒，一首接一首。`beat` 是一拍几秒，`tunes` 是旋律和伴奏；`F#4:2` 是两拍，`-` 是停一拍。只用没有版权的老歌，照抄 `christmas-tree.js` |
| `work: [[左右, 前后]]` | 小人会走到这个位置，面向它忙一阵子再大笑，等于点了它一下。位置要在 `size` 外面，照抄 `workbench.js` |
| `stairs: true` | 点它就上楼或下楼。写房间的文件夹名就去那个房间：`'hall'` 去盟主厅，`'room'` 回客厅 |
| `cheer: ['小菜一碟！', ...]` | 小人用完它以后说的话，和 `work` 一起用 |
| `sulk: ['又输了！', ...]` | 和 `cheer` 一起用：小人用完它，一半机会玩输了气得跳起来，说这里的话。照抄 `arcade.js` |
| `tap(t, night) { return { note: '第 2 台：天气预报' } }` | 访客每点一下执行一次，`note` 显示在卡片上，用来做「点一下换一样」。多回传 `gather: { lines: ['好烫！'], sick: false }`，有空的小人就会走到附近的椅子坐下来，说 `lines` 里的话；`sick: true` 会脸绿。照抄 `hotpot.js`、`tv.js` |
| `play: 'dodge'` | 点它就打开小游戏「躲电击」。规则在 `site/dodge.js`，画面在 `site/arcade.js`，排行榜在 `site/scores.js` |
| `cage: { who: 'aguang', at: [左右, 高, 前后], face: 45, says: [...], ouch: [...] }` | 把 `who`（小人的文件名）关在里面，他会拍玻璃喊话，走不出来；被点到时喊 `ouch`。加 `zap: 5, zapped: [...]` 就每 5 秒被电一次，喊 `zapped`；再加 `burns: 3, charred: [...], revived: [...]` 就越电越黑，第 3 次烧焦，等人复原。只在这样东西所在的那一层有效，拿掉就放人。照抄 `tank-broken.js` |
| `dream: { who: 'owner', by: 'aguang', hides: ['reset-button'], ... }` | 有人被植入幻觉：这一层分成幻觉和真相两个版本。真相里 `who` 坐在这样东西上，被 `cage` 关的人是自由的，`hides` 里的东西不见，`by` 站到 `work` 的位置大笑。`draw` 和 `live` 最后会多拿到 `real`（现在是不是真相）。一层只能有一个，照抄 `dream-machine.js` |
| `resets: 'tank-broken', stand: [0, 0.8], call: '我来救你了～'` | 复原按钮：有人烧焦了，附近的小人会喊 `call`、走到 `stand` 去按。访客点它也有效。照抄 `reset-button.js` |
| `live(parts, t, night, since)` | 每一帧执行。`t` 是秒，用来转动 `k.part` 做出的部分。`since` 是上次被点到（或小人用了它）以后过了几秒，没点过是 `Infinity`，用来做「一点就有反应」 |

### k 能画什么

以占地中心为原点：x 左右、y 上下、z 前后（z 越大越靠前）。位置写底部中心，`y = 0` 是贴地。挂墙的东西 z 从 0（墙面）往外。

| 形状 | 写法 |
| --- | --- |
| 方块 | `k.box(颜色, [宽, 高, 深], [x, y, z], { round: 0.04, taper: [1, 1] })` |
| 圆柱、圆锥 | `k.tube(颜色, [底半径, 顶半径, 高], 位置)` |
| 椭球 | `k.ball(颜色, [宽, 高, 深], 位置)` |
| 转一圈的形状（花瓶、灯罩、碗） | `k.lathe(颜色, [[半径, 高度], ...从下到上], 位置)` |
| 圆环 | `k.ring(颜色, [圈半径, 粗细], 位置)` |
| 圆棍（桌脚、树枝） | `k.bar(颜色, [起点], [终点], 半径)` |
| 平面板（叶子、星星、任意轮廓） | `k.flat(颜色, 一圈 [x, y] 点, 厚度, 位置)`，现成的有 `shapes.star / heart / leaf / round`，从 `../../site/kit.js` 引入 |
| 图画、文字、屏幕 | `k.picture({ size, at, draw(c, 宽, 高, t, night), every, glow })`，1 格 = 100，会动才写 `every`（几秒重画一次） |
| 灯光 | `k.light({ at, color, reach })`，晚上才亮。真正照亮周围的最多 5 盏 |
| 会动的部分 | `const tail = k.part('tail', [转轴位置])`，再用 `tail.ball(...)` 画，在 `live` 里用 `tail.rotation / position / scale / visible` |

每个形状最后都能加选项：`tilt: [前后倒, 转身, 左右歪]`（度）、`glow: true` 一直发亮、`lamp: true` 晚上才发亮、`glass: true` 半透明、`line: false` 不描边（小花纹用）、`shade: 0` 不要上亮下暗。

## 画风

- 圆润、Q 版、像玩具：边角要圆，比例矮胖一点，细节少而明显。描边和卡通阴影是自动的。
- 颜色先用 `room/palette.js` 里的名字。一样东西 2 到 4 种颜色，一个主色。
- 看成品要问自己：缩小到整个房间时，还认得出是什么吗？认不出就放大特征、减少零件。
- 太小（不到 0.03）的零件看不见，不要画。

## 小人

`room/people/名字.js`，照 `owner.js` 写。`git` 填 Git 上的名字，网站才知道是谁改的。`look` 可以填：

- `hair`：short 短发、spiky 刺猬头、bob 波波头、long 长直发、twintails 双马尾、bun 丸子头、ponytail 马尾、curly 卷发
- `top`：tee T 恤、hoodie 卫衣、dress 连衣裙、overalls 背带裤
- `hat`：none、glasses 眼镜、cap 鸭舌帽、headphones 耳机、catears 猫耳、bow 蝴蝶结、santa 圣诞帽
- `eyes`：round 圆眼、cat 猫眼、smile 眯眯眼
- 颜色：`skin hairColor eyeColor topColor bottomColor shoeColor hatColor`
- `says`：偶尔会说的话，每句最多 24 个字

想要清单里没有的配件，加 `wear({ head, body })`，用同样的形状画。头的中心大约在 `[0, 0.34, 0]`，头宽 0.78。
手上拿的东西画在 `body.parts.armR.part('held', [-0.105, -0.26, 0.04])` 里，会跟着右手动。
想让他恶作剧，加 `sneak: { who: 'owner', start: '嘘……', ouch: '💥 哎哟！', end: '嘿嘿嘿' }`：他会偷偷跟着 `who`（对方的文件名），趁对方没看到戳一下，对方会跳起来。三句话分别是开始跟、对方被戳到、得手后说的。
想让他遇到某人就举牌鞠躬，加 `salute: { who: 'friend', line: '盟主！' }`，再用 `body.part('sign', [0, 0.8, 0.02])` 画牌子（平时会自动收起来）。照抄 `aguang.js`。
被举牌的人加 `hailed: ['免礼！']` 就会回话。
想让他被访客点到时回一句、举手大笑，加 `poked: ['干嘛？', ...]`。
想让他主动找人聊天，加 `chats: [{ who: 'owner', lines: [{ me: '在吗？' }, { them: '在', act: 'wave' }] }]`：他会走到 `who` 面前，一人一句。`me` 是他说的，`them` 是对方说的，`act` 可以是 `laugh` 大笑、`wave` 招手、`stab` 往前戳、`ouch` 跳起来。以上每句最多 24 个字。
想让身上的东西会动（宠物、翅膀），在 `wear({ head, body, kit })` 里用 `kit.part('名字', [x, y, z])` 画，再加 `live(parts, t, act, dt)` 去移动它；`act` 是他正在做的动作。照抄 `friend.js` 的两只小飞龙。
想让他也出现在地下室，加 `below: { at, look, says, laugh, wear }`：里面写了的，在楼下会换掉原来的；`laugh` 是做完事大笑时说的话。照抄 `aguang.js`。想让他出现在盟主厅就加 `hall: { ... }`，写法一样；其他房间用那个文件夹的名字。照抄 `friend.js`。
新朋友加入，就新增一个文件。

## 地板和墙

花样在 `room/patterns/`，一种一个文件；铺哪种写在 `room/room.js`。改 `room.js` 前先跟用户确认，因为那是整个房间的样子。
