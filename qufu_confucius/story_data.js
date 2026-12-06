/**
 * Qufu Temple of Confucius (`山东曲阜 · 孔庙大成殿与杏坛 · 齐鲁流派`)
 * Curatorial Walkthrough Stops (7 Historical & Architectural Stages) & 8 Curated 3D Vantages
 */

export const CONFUCIUS_HERO_CAMERA = {
  position: [42, 24, 52],
  target: [0, 9.5, -2],
  fov: 42,
};

export const CONFUCIUS_STOPS = [
  {
    id: 'stage-1',
    step: 1.0,
    dateZh: '鲁哀公十七年 前479 · 阙里故宅',
    headlineZh: '洙泗文脉与曲阜宫墙基址',
    narrativeZh:
      '孔子逝后次年，鲁哀公于曲阜阙里孔子故宅三间立庙奉祀，历经汉唐宋金元明清两千余载扩建，渐成九进院落、南北纵深千米之帝王级礼制宫殿群。红墙黄瓦角楼围合青石神道，远接尼山苍翠余脉。',
    elevationZh: '标高 ±0.00 m · 鲁国故城阙里中轴',
    camera: { position: [56, 32, 74], target: [0, 4, 8], fov: 44 },
  },
  {
    id: 'stage-2',
    step: 2.0,
    dateZh: '双层汉白玉须弥座 · 礼乐露台',
    headlineZh: '两层须弥高台与二龙戏珠丹陛',
    narrativeZh:
      '大成殿坐落于高逾三米的两层汉白玉须弥座高台之上，殿前展拓宽阔「露台」以备祭孔八佾雅乐。台周环列雕花望柱勾栏与螭首排水石雕，中轴三出斜垂带踏道正中镶嵌整石高浮雕「二龙戏珠」御路丹陛。',
    elevationZh: '大成殿台顶标高 +3.00 m · 露台宽 38.4 m',
    camera: { position: [24, 11.5, 22], target: [0, 3.2, -5], fov: 40 },
  },
  {
    id: 'stage-3',
    step: 3.0,
    dateZh: '明弘治十二年 1499 · 十龙石柱',
    headlineZh: '前檐十根高浮雕深镂空盘龙石柱',
    narrativeZh:
      '大成殿最负盛名之绝技，乃前檐廊下十根整块曲阜青白石雕凿的深浮雕盘龙柱。每柱高约六米，双龙绕柱盘旋升降、以中轴对称戏珠于祥云水浪之间，雕工玲珑剔透，皇宫太和殿亦无此石雕奇观；周匝另列十八根八棱云龙石柱，殿内高悬康熙御笔「万世师表」金匾。',
    elevationZh: '二十八根整石巨柱 · 柱顶标高 +9.25 m',
    camera: { position: [14.5, 7.8, 7.2], target: [-1.5, 6.2, -4.5], fov: 36 },
  },
  {
    id: 'stage-4',
    step: 4.0,
    dateZh: '清雍正二年 1724 · 东方三大殿',
    headlineZh: '重檐黄琉璃庑殿顶与金龙和玺彩画',
    narrativeZh:
      '雍正年间大火后敕令按最高皇宫规制重建大成殿：面阔九间、进深五间，覆明黄琉璃瓦重檐庑殿顶，与北京太和殿、泰山岱庙天贶殿并称「东方三大殿」。檐下绘青绿沥粉贴金和玺彩画，密排官式斗栱承托深远飞檐，正脊大吻凌空，垂脊列九尊仙人走兽，高悬雍正御书「大成殿」竖匾。',
    elevationZh: '正脊标高 +22.55 m · 中国古建最高等级屋顶',
    camera: { position: [34, 21, 24], target: [0, 12.8, -12], fov: 40 },
  },
  {
    id: 'stage-5',
    step: 5.0,
    dateZh: '宋天圣二年 1024 · 杏坛讲学处',
    headlineZh: '杏坛重檐黄瓦攒尖亭与春杏繁花',
    narrativeZh:
      '孔子「休坐乎杏坛之上，弟子读书，孔子弦歌鼓琴」。北宋孔道辅于正殿前旧址筑方形汉白玉高台、环植古杏；明清复建重檐黄琉璃瓦攒尖方亭，鎏金宝顶耀日，亭内立金代党怀英篆书「杏坛」石碑，春风起时杏花纷飞绕坛。',
    elevationZh: '杏坛宝顶标高 +13.80 m · 中轴礼教精神核心',
    camera: { position: [19, 11.2, 34], target: [0, 6.2, 17.5], fov: 40 },
  },
  {
    id: 'stage-6',
    step: 6.0,
    dateZh: '九进院落 · 前殿后寝礼制格局',
    headlineZh: '金声玉振坊、大成门、御碑亭与东西两庑',
    narrativeZh:
      '沿中轴由南而北步步递进：南端「金声玉振」四柱冲天石坊辟邪镇顶，昭示孔子集礼乐之大成；入重檐威严「大成门」，东西矗立赑屃驮碑「御碑亭」与供奉七十二贤之「东西两庑」长廊；大成殿正北矗立七间重檐「寝殿」，完整体现「前殿后寝」皇家庙制。',
    elevationZh: '中轴南北纵深 128 m · 严整对称宫殿院落',
    camera: { position: [-44, 26, 66], target: [0, 8.5, 16], fov: 44 },
  },
  {
    id: 'stage-7',
    step: 7.0,
    dateZh: '万世师表 · 齐鲁营造巅峰',
    headlineZh: '古桧苍翠、编钟礼器与杏坛花雨',
    narrativeZh:
      '大成殿东侧石栏围护「先师手植桧」，苍皮左旋如龙，历经枯荣两千余载；千年古桧柏荫蔽庭院，露台之上青铜大香炉青烟袅袅、雅乐编钟肃穆陈列，春杏飞瓣与宫灯摇曳其间。可切换四时天光，遍览洙泗晴昼、鲁壁夕照、礼乐华灯与杏坛晨露。',
    elevationZh: '全院完整呈现 · 20 座华夏古建三维展馆 · 齐鲁派',
    camera: CONFUCIUS_HERO_CAMERA,
  },
];

export const CONFUCIUS_VANTAGES = [
  {
    id: 'panorama',
    labelZh: '阙里全景',
    captionZh: '东南斜瞰大成殿重檐庑殿巨顶、十根盘龙石柱、杏坛重檐亭、御碑亭与东西两庑全景。',
    position: [42, 24, 52],
    target: [0, 9.5, -2],
    fov: 42,
  },
  {
    id: 'dragon-columns',
    labelZh: '盘龙石柱',
    captionZh: '近距离仰赏大成殿前檐十根高浮雕深镂空盘龙石柱——双龙对称盘柱戏珠、祥云缠绕与和玺斗栱。',
    position: [10.8, 6.8, 5.2],
    target: [-2.8, 6.2, -4.2],
    fov: 35,
  },
  {
    id: 'dacheng-hall',
    labelZh: '大成巨殿',
    captionZh: '立于杏坛北侧中轴正望大成殿双层须弥露台、二龙戏珠丹陛、「大成殿」竖匾与「万世师表」内殿。',
    position: [0.5, 8.8, 12.2],
    target: [0, 10.6, -12.5],
    fov: 44,
  },
  {
    id: 'xingtan',
    labelZh: '杏坛春色',
    captionZh: '聚焦宋代筑台、明清重檐黄瓦攒尖亭「杏坛」、金代篆书石碑与四周绽放的春杏花雨。',
    position: [16.5, 9.6, 30.5],
    target: [0, 5.6, 17.5],
    fov: 39,
  },
  {
    id: 'bixi-steles',
    labelZh: '御碑赑屃',
    captionZh: '走近东御碑亭与先师手植桧，细观昂首驮碑的巨型石雕赑屃龙龟、螭首御碑与古桧苍干。',
    position: [9.5, 5.6, 39.2],
    target: [17.5, 3.6, 30.5],
    fov: 40,
  },
  {
    id: 'archway',
    labelZh: '金声玉振',
    captionZh: '自孔庙南端「金声玉振」四柱冲天石坊沿青石神道北望大成门、杏坛与大成殿层叠礼制中轴。',
    position: [14.5, 8.2, 77.5],
    target: [0, 6.8, 42.0],
    fov: 42,
  },
  {
    id: 'roof-craft',
    labelZh: '重檐大吻',
    captionZh: '高空近览明黄琉璃筒板瓦坡面、鎏金大吻正脊、垂脊九尊仙人走兽与上檐和玺彩画斗栱。',
    position: [-23.5, 22.8, 6.5],
    target: [-1.5, 16.2, -12.5],
    fov: 36,
  },
  {
    id: 'aerial',
    labelZh: '礼制鸟瞰',
    captionZh: '高空俯瞰曲阜孔庙「前殿后寝」严整布局——金声玉振坊、大成门、御碑亭、杏坛、大成殿与寝殿一线贯通。',
    position: [68, 66, 66],
    target: [0, 6.0, 2.0],
    fov: 42,
  },
];
