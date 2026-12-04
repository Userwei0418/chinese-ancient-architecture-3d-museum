/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Pure-Chinese Curatorial Narrative, 8 Chronological Construction Stops & 6 Architectural Vantages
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
    captionZh: '俯瞰燕山叠嶂，万里长城如苍龙盘踞群峰之间，居庸关雄关城楼锁钥峡谷，敌台与烽火台错落屹立。',
    position: [-76, 56, 118],
    target: [6, 26, -6],
    fov: 40,
  },
  {
    id: 'pass_fortress',
    labelZh: '天下第一雄关',
    captionZh: '近观关城正楼：花岗岩条石砌筑高大拱券城门，包铁铜钉朱红大门敞开，重檐歇山箭楼威仪赫然。',
    position: [-16, 24, 52],
    target: [0, 21, 0],
    fov: 36,
  },
  {
    id: 'hero_slope',
    labelZh: '好汉坡与北八楼',
    captionZh: '仰望东翼陡峭山脊，“不到长城非好汉”的拾级马道盘旋直上，双层空心敌台凌空守望关外群山。',
    position: [26, 42, 66],
    target: [68, 44, -22],
    fov: 38,
  },
  {
    id: 'rampart_walk',
    labelZh: '垛口马道视角',
    captionZh: '漫步明代砖石马道：外侧垛口与射孔面向塞外，内侧宇墙防护守军，青石排水嘴与青铜火炮尽显军工智慧。',
    position: [34, 38, 12],
    target: [80, 48, -26],
    fov: 42,
  },
  {
    id: 'beacon_tower',
    labelZh: '孤峰烽火台',
    captionZh: '北岭孤峰独立烽火台燃起昼烟夜火，“烽火连三月”的古代军情速传体系借由山巅狼烟瞬息千里。',
    position: [-14, 58, -18],
    target: [-34, 48, -68],
    fov: 37,
  },
  {
    id: 'aerial_ridge',
    labelZh: '万里云海鸟瞰',
    captionZh: '高空俯瞰“因地形，用险制塞”的古代国防布局：主干城墙随山脊起伏延绵，与关沟古道、漫山秋林相映成画。',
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
    headlineZh: '燕山叠嶂与关沟古道',
    narrativeZh:
      '燕山山脉层峦叠嶂，关沟峡谷为华北平原通往塞北草原的咽喉要道。古人秉持“因地形，用险制塞”的营造方略，择崇山峻岭之巅谋划万里防线。',
    elevationZh: '燕山群峰 · 关沟峡谷 · 漫山苍松与秋红',
    camera: { position: [-88, 62, 128], target: [0, 18, -8], fov: 42 },
  },
  {
    id: 'ashlar_wall',
    step: 2.5,
    dateZh: '秦汉夯筑 · 明代包砖',
    headlineZh: '花岗岩条石基座与蛇行城墙',
    narrativeZh:
      '城墙依山脊走势盘旋砌筑，底部以巨型花岗岩条石打牢基座，上砌明代特制青灰大城砖，外陡内缓、顶宽可容五马并行，将千仞山岭连为铜墙铁壁。',
    elevationZh: '花岗岩条石基 · 青砖收分墙体 · 拾级青石马道',
    camera: { position: [-42, 46, 86], target: [16, 26, -10], fov: 40 },
  },
  {
    id: 'crenellations',
    step: 4.0,
    dateZh: '明代防务 · 垛口女墙',
    headlineZh: '雉堞垛口、宇墙与排水吐水嘴',
    narrativeZh:
      '城顶外侧筑高近两米的锯齿形垛口女墙，设瞭望口与射孔以蔽守军；内侧砌筑宇墙防坠，并沿墙身等距安设石雕吐水嘴，历数百年山雨冲刷仍坚固如初。',
    elevationZh: '锯齿垛口射孔 · 内侧宇墙 · 石雕吐水嘴',
    camera: { position: [24, 38, 42], target: [54, 38, -16], fov: 38 },
  },
  {
    id: 'pass_fortress',
    step: 5.6,
    dateZh: '明洪武至万历 · 居庸雄关',
    headlineZh: '关城券门与重檐歇山城楼',
    narrativeZh:
      '在关沟咽喉构筑高大砖石关城，中开深邃砖石券洞，设包铁铜钉朱红大门与汉白玉“天下第一雄关”石刻额匾；墩台之上矗立重檐歇山木构箭楼，威镇南北通途。',
    elevationZh: '拱券城门 · 包铁朱门 · 青绿彩画重檐城楼',
    camera: { position: [-18, 25, 56], target: [0, 21, 0], fov: 36 },
  },
  {
    id: 'watchtowers',
    step: 7.2,
    dateZh: '戚继光创制 · 空心敌台',
    headlineZh: '双层空心敌台与骑墙守望',
    narrativeZh:
      '明隆庆年间戚继光督修蓟镇长城，创制跨墙而立的双层“空心敌台”：下层砖砌拱券箭窗可藏兵储粮，上层露天平台配铺房、明字帅旗与火炮，形成严密交叉火力网。',
    elevationZh: '跨墙空心敌台 · 券窗箭楼 · 炮台与帅旗',
    camera: { position: [30, 44, 68], target: [68, 44, -22], fov: 38 },
  },
  {
    id: 'beacon_fire',
    step: 8.6,
    dateZh: '边塞军情 · 昼烟夜火',
    headlineZh: '孤峰烽火台与千里狼烟',
    narrativeZh:
      '在主城墙外侧孤峰高处筑立独立烽火台，与各敌台遥相呼应。一旦敌情来犯，白昼燃狼烟直冲云霄、黑夜举烽火照亮群山，数小时内便可将边警直传京师。',
    elevationZh: '独立烽火台 · 昼烟夜火 · 燕山军情速传网',
    camera: { position: [-12, 58, -16], target: [-34, 48, -68], fov: 37 },
  },
  {
    id: 'garrison_life',
    step: 9.6,
    dateZh: '关塞风貌 · 云海灯火',
    headlineZh: '关隘夜灯、帅旗与群峰云海',
    narrativeZh:
      '沿城墙女墙安设防风宫灯，关楼与敌台高悬帅旗，燕山深谷间流云缭绕。每逢暮色降临，绵延群峰的灯火将雄关勾勒成一条熠熠生辉的东方金色巨龙。',
    elevationZh: '长城夜灯带 · 关隘帅旗 · 燕山流云雾海',
    camera: { position: [-62, 48, 96], target: [8, 28, -8], fov: 40 },
  },
  {
    id: 'complete_wall',
    step: 10.0,
    dateZh: '万里长城 · 世界奇迹',
    headlineZh: '万里长城：中华文明的脊梁',
    narrativeZh:
      '绵延两万余公里、跨越两千余年历史，长城以雄伟浑厚的砖石工程与山川融为一体。请自由环绕漫游，或切换「燕山晴岚 / 残阳烽火 / 月照边关」领略千年雄关的壮美光影。',
    elevationZh: '1987 年列入世界文化遗产 · 雄关 · 敌台 · 烽火台',
    camera: WALL_HERO_CAMERA,
  },
];
