/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Pure-Chinese Curatorial Narrative, 8 Chronological Construction Stops & 8 Architectural Vantages
 */

export const WALL_HERO_CAMERA = {
  position: [-76, 56, 118],
  target: [6, 26, -6],
  fov: 40,
};

export const WALL_VANTAGES = [
  {
    id: 'panorama',
    labelZh: '燕山巨龙全景',
    captionZh: '俯瞰燕山叠嶂，万里长城如苍龙盘踞奇峰怪石之间，居庸雄关、半圆北瓮城与元代云台沿关沟古道次第铺展。',
    position: [-76, 56, 118],
    target: [6, 26, -6],
    fov: 40,
  },
  {
    id: 'pass_fortress',
    labelZh: '天下第一雄关',
    captionZh: '近观居庸关正楼：汉白玉守门石狮、乾隆“居庸叠翠”御碑与青铜大鼎镇守关前，重檐歇山箭楼飞椽斗栱威仪赫然。',
    position: [-15, 23, 46],
    target: [0, 19, 2],
    fov: 36,
  },
  {
    id: 'barbican_fort',
    labelZh: '北瓮城与锁钥',
    captionZh: '深入关北半圆形月城（瓮城）：外辟“北门锁钥”券门与单檐谯楼，瓮城内双侧登城马道拾级直通主关城台，“重门设险、瓮中捉鳖”。',
    position: [22, 34, -56],
    target: [0, 17, -18],
    fov: 38,
  },
  {
    id: 'cloud_platform',
    labelZh: '元代居庸云台',
    captionZh: '瞻仰公元 1345 年元代汉白玉过街塔基“居庸关云台”：折角六边形券洞横跨关沟古道，须弥座莲瓣浮雕、四角螭首吐水嘴与石塔遗珍古朴精美。',
    position: [15.5, 19.5, 86],
    target: [4.5, 14.2, 64],
    fov: 36,
  },
  {
    id: 'hero_slope',
    labelZh: '好汉坡与北八楼',
    captionZh: '仰望东翼陡峭山脊，“好汉坡”跺道石阶与横跨马道的挡马障墙层层递进，山巅“北八楼”高悬戚字帅旗守望塞外。',
    position: [26, 42, 66],
    target: [68, 44, -22],
    fov: 38,
  },
  {
    id: 'rampart_walk',
    labelZh: '垛口障墙马道',
    captionZh: '漫步明代砖石马道：外侧雉堞压顶砖与射孔面向塞北，陡坡处设挡马墙节制冲锋，马道穿骑墙过洞券门贯通空心敌台。',
    position: [34, 38, 12],
    target: [80, 48, -26],
    fov: 42,
  },
  {
    id: 'beacon_tower',
    labelZh: '五路烟墩烽燧',
    captionZh: '北岭孤峰主烽火台设悬梯与干柴垛，侧翼配三座明代发火烟墩，与远山峰巅连绵烽火遥相呼应，昼燃狼烟、夜举火号。',
    position: [-14, 58, -18],
    target: [-34, 48, -68],
    fov: 37,
  },
  {
    id: 'aerial_ridge',
    labelZh: '万里云海鸟瞰',
    captionZh: '高空俯瞰“因地形，用险制塞”的完备军防体系：关沟云台、南北重门瓮城、两翼长城敌台与塞外烽燧同框辉映。',
    position: [112, 108, 124],
    target: [4, 24, -12],
    fov: 42,
  },
];

export const WALL_STOPS = [
  {
    id: 'yanshan_ridge',
    step: 0.8,
    dateZh: '春秋战国 · 燕山天险',
    headlineZh: '燕山奇峰与关沟古道',
    narrativeZh:
      '太行余脉与燕山群峰在此交汇，花岗岩奇峰怪石夹峙出“太行八陉”之军都陉（关沟峡谷）。历代兵家秉持“因地形，用险制塞”方略，择南北咽喉之巅谋划万里防线。',
    elevationZh: '燕山花岗岩奇峰 · 关沟古道 · 漫山苍松与红叶',
    camera: { position: [-88, 62, 128], target: [0, 18, -8], fov: 42 },
  },
  {
    id: 'ashlar_wall',
    step: 2.5,
    dateZh: '秦汉夯筑 · 明代包砖',
    headlineZh: '条石基座与好汉坡跺道石阶',
    narrativeZh:
      '城墙随山势蛇行起伏：下以巨型花岗岩条石稳固山崖，上用糯米白灰浆砌筑青灰大城砖；凡遇陡峻坡段皆铺砌防滑青石“跺道石阶”，令守军得以疾步驰援高岭。',
    elevationZh: '花岗岩条石基 · 糯米灰浆城砖 · 好汉坡跺道石阶',
    camera: { position: [-42, 46, 86], target: [16, 26, -10], fov: 40 },
  },
  {
    id: 'crenellations',
    step: 4.0,
    dateZh: '明代防务 · 雉堞障墙',
    headlineZh: '垛口射孔、挡马障墙与吐水嘴',
    narrativeZh:
      '城顶外侧筑锯齿形雉堞垛口，覆防雨压顶砖并辟内敛射孔；陡坡要冲横筑“挡马墙（障墙）”以防敌骑突入后顺坡席卷，内侧配宇墙与石雕吐水嘴，攻防排水俱臻完备。',
    elevationZh: '压顶砖垛口射孔 · 砖券挡马障墙 · 石雕吐水嘴',
    camera: { position: [14, 34, 28], target: [44, 27, -14], fov: 38 },
  },
  {
    id: 'pass_fortress',
    step: 5.6,
    dateZh: '元代云台 · 明筑瓮城',
    headlineZh: '居庸雄关、半圆北瓮城与元代云台',
    narrativeZh:
      '关内南道横跨 1345 年元代汉白玉六角券洞“居庸云台”；正关设包铁铺首朱门、守门石狮、乾隆“居庸叠翠”御碑与重檐歇山箭楼；关北环抱半圆形月城（瓮城）、双侧登城马道与“北门锁钥”谯楼，重门固若金汤。',
    elevationZh: '元代汉白玉云台 · 重檐正关城楼 · 北门锁钥半圆瓮城',
    camera: { position: [-16, 24, 48], target: [0, 19, 0], fov: 36 },
  },
  {
    id: 'watchtowers',
    step: 7.2,
    dateZh: '戚继光创制 · 空心敌台',
    headlineZh: '跨墙券门、双层敌台与火炮弹丸',
    narrativeZh:
      '明隆庆年间戚继光督修蓟镇长城，创制跨墙双层“空心敌台”：两侧辟骑墙过洞券门连通马道，中层三面开砖石券窗藏兵施射，顶层设飞椽铺房、红夷火炮、铁弹丸垛及戚/明帅旗。',
    elevationZh: '骑墙过洞券门 · 拱券箭窗 · 红夷火炮与戚字帅旗',
    camera: { position: [30, 44, 68], target: [68, 44, -22], fov: 38 },
  },
  {
    id: 'beacon_fire',
    step: 8.6,
    dateZh: '五路烟墩 · 千里传警',
    headlineZh: '孤峰主烽燧、发火烟墩与远山连烽',
    narrativeZh:
      '北岭孤峰矗立收分方台主烽燧，高辟悬梯门以防偷袭，台顶储干柴垛，山脊两侧并列明代“发火烟墩”按敌数举一至五道烟火，更与塞外群峰远燧接力，瞬息传警京师。',
    elevationZh: '悬梯主烽火台 · 明制发火烟墩 · 塞外群山连绵烽火',
    camera: { position: [-12, 58, -16], target: [-34, 48, -68], fov: 37 },
  },
  {
    id: 'garrison_life',
    step: 9.6,
    dateZh: '关塞风貌 · 云海灯火',
    headlineZh: '瓮城夜灯、猎猎帅旗与燕山云海',
    narrativeZh:
      '主城墙与半圆北瓮城遍设防风宫灯，关楼与北八楼帅旗迎风猎猎，燕山深谷流云缓移。暮色与月夜降临之际，万点金灯勾勒出雄踞崇山之巅的华夏苍龙。',
    elevationZh: '关城与瓮城夜灯 · 戚/明帅旗 · 燕山流云雾海',
    camera: { position: [-62, 48, 96], target: [8, 28, -8], fov: 40 },
  },
  {
    id: 'complete_wall',
    step: 10.0,
    dateZh: '万里长城 · 世界奇迹',
    headlineZh: '万里长城：燕山雄关与烽火苍龙',
    narrativeZh:
      '集元代云台雕刻、明代重门瓮城、好汉坡石阶障墙、戚继光空心敌台与五路烟墩烽燧于一体。请自由环绕漫游，或切换「燕山晴岚 / 残阳烽火 / 月照边关」品鉴千年雄关的营造细节。',
    elevationZh: '1987 年世界文化遗产 · 云台 · 雄关瓮城 · 敌台 · 连烽',
    camera: WALL_HERO_CAMERA,
  },
];
