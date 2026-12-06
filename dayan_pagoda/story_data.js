/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺`)
 * Curatorial Walkthrough Stops (7 Historical & Architectural Stages) & 8 Curated 3D Vantages
 */

export const DAYAN_HERO_CAMERA = {
  position: [72, 42, 86],
  target: [0, 26, -2],
  fov: 42,
};

export const DAYAN_STOPS = [
  {
    id: 'stage-1',
    step: 1.0,
    dateZh: '唐贞观二十二年 648 · 晋昌坊',
    headlineZh: '曲江胜地与大慈恩寺基址',
    narrativeZh:
      '贞观二十二年，太子李治为追念亡母文德皇后，于长安城东南晋昌坊敕建大慈恩寺。北望长安朱雀宏规，南眺终南山青黛连绵，曲江清流绕寺而过，古槐翠柳环抱中轴石坪。',
    elevationZh: '标高 ±0.00 m · 关中平原与终南远岫',
    camera: { position: [76, 36, 92], target: [0, 6, 4], fov: 44 },
  },
  {
    id: 'stage-2',
    step: 2.0,
    dateZh: '唐永徽三年 652 · 砖台须弥座',
    headlineZh: '方形高台与三藏圣教双碑',
    narrativeZh:
      '玄奘法师西行归国后奏请筑塔藏经。全塔坐落于高 4.2 米、东西宽 48 米的方形大砖台之上，四面设青石踏道与唐式望柱勾栏；南台双龛供奉唐太宗撰文、褚遂良楷书《大唐三藏圣教序》与高宗《序记》双碑。',
    elevationZh: '砖台顶标高 +4.20 m · 东西 48 m × 南北 45 m',
    camera: { position: [34, 16, 48], target: [0, 5.2, 16], fov: 40 },
  },
  {
    id: 'stage-3',
    step: 3.0,
    dateZh: '唐长安元年 701 · 底层至三层',
    headlineZh: '砖砌仿木倚柱与菱角牙子叠涩檐',
    narrativeZh:
      '武周长安年间改建为方形楼阁式纯砖塔。底层面阔九间、二三层收为七间，四壁以青黄磨砖隐出倚柱、阑额与仿木斗栱；每层出檐由多层叠涩砖与锯齿状菱角牙子层叠挑出，四面开青石券门，西门楣精刻盛唐《阿弥陀佛说法图》。',
    elevationZh: '塔身三层顶标高 +32.5 m · 底边宽 25.5 m',
    camera: { position: [-42, 22, 34], target: [0, 18, 0], fov: 42 },
  },
  {
    id: 'stage-4',
    step: 4.0,
    dateZh: '唐长安四年 704 · 七层宝刹',
    headlineZh: '七层收分拔起与鎏金莲座塔刹',
    narrativeZh:
      '塔身自下而上呈显著棱锥形收分，四至七层渐次缩为七间、五间，气势庄重古朴、如涌地而出。顶层覆四坡攒尖砖瓦顶，上承砖雕须弥莲座、相轮与鎏金宝瓶塔刹，全塔通高 64.517 米，为盛唐长安最高地标。',
    elevationZh: '宝刹顶标高 +64.52 m · 现存最早唐代方形砖塔',
    camera: { position: [54, 48, 56], target: [0, 38, 0], fov: 40 },
  },
  {
    id: 'stage-5',
    step: 5.0,
    dateZh: '大慈恩寺中轴 · 前殿钟鼓',
    headlineZh: '大雄宝殿与雁塔晨钟暮鼓',
    narrativeZh:
      '宝塔正南中轴屹立盛唐风规大雄宝殿：出檐深远的重檐庑殿青瓦顶、高耸鸱尾、粗壮丹朱柱列与五铺作偷心造斗栱相映成辉；东西两侧分列钟楼与鼓楼，晨钟清越名列「关中八景」之「雁塔晨钟」。',
    elevationZh: '大雄宝殿脊高 +17.8 m · 东西钟鼓楼对峙',
    camera: { position: [48, 22, 66], target: [0, 12, 24], fov: 43 },
  },
  {
    id: 'stage-6',
    step: 6.0,
    dateZh: '玄奘三藏院 · 碑林回廊',
    headlineZh: '大遍觉堂与东西雁塔题名回廊',
    narrativeZh:
      '塔院正北建玄奘三藏院大遍觉堂以奉高僧遗泽，东西两翼以红墙青瓦直棂回廊围合中庭，廊下罗列唐代进士及第所书「雁塔题名」石碑，白居易「慈恩塔下题名处，十七人中最少年」即咏此地。',
    elevationZh: '禅院南北轴长 120 m · 东西廊宽 68 m',
    camera: { position: [-56, 30, -58], target: [0, 18, -8], fov: 44 },
  },
  {
    id: 'stage-7',
    step: 7.0,
    dateZh: '盛唐气象 · 关中营造巅峰',
    headlineZh: '塔势如涌出，孤高耸天宫',
    narrativeZh:
      '宝塔巍然矗立于古槐修竹与香烟缭绕之间，南坪玄奘法师锡杖东望，归雁盘旋于七层叠涩砖檐与鎏金宝刹之畔。可自由切换四时天光，欣赏大雁塔晨钟晓雾、盛唐晴昼、长河落日与长安华灯。',
    elevationZh: '全院完整呈现 · 19 座华夏古建三维展馆 · 关中派',
    camera: DAYAN_HERO_CAMERA,
  },
];

export const DAYAN_VANTAGES = [
  {
    id: 'panorama',
    labelZh: '慈恩全景',
    captionZh: '西南斜瞰大雁塔七层收分塔身、大雄宝殿、钟鼓楼、东西回廊与终南山远岫全景。',
    position: [72, 42, 86],
    target: [0, 26, -2],
    fov: 42,
  },
  {
    id: 'facade',
    labelZh: '南轴仰望',
    captionZh: '立于南广场玄奘像前，沿中轴越过大雄宝殿屋脊仰望 64.5 米方形楼阁砖塔雄姿。',
    position: [2.5, 11.5, 76],
    target: [0, 28, 0],
    fov: 45,
  },
  {
    id: 'eaves',
    labelZh: '叠涩砖檐',
    captionZh: '近观磨砖对缝隐出倚柱、砖雕仿木斗栱、锯齿状菱角牙子与多层叠涩青瓦披水檐。',
    position: [-24, 24, 24],
    target: [-3, 22, 3],
    fov: 36,
  },
  {
    id: 'steles',
    labelZh: '圣教双碑',
    captionZh: '聚焦 4.2 米高砖台踏道、底层南券门与褚遂良楷书《大唐三藏圣教序》双碑亭龛。',
    position: [13, 9.5, 31],
    target: [0, 7.6, 13],
    fov: 38,
  },
  {
    id: 'finial',
    labelZh: '宝刹凌空',
    captionZh: '高空近赏六七层塔身、四坡攒尖顶、仰莲须弥座与鎏金相轮宝瓶塔刹及绕塔归雁。',
    position: [26, 59, 28],
    target: [0, 56, 0],
    fov: 36,
  },
  {
    id: 'courtyard',
    labelZh: '古槐禅庭',
    captionZh: '置身东侧雁塔题名回廊前，透过千年古槐、青铜大香炉与袅袅青烟仰瞻巨塔。',
    position: [29, 7.5, 19],
    target: [-2, 22, -1],
    fov: 48,
  },
  {
    id: 'sanzang',
    labelZh: '三藏北院',
    captionZh: '由北侧玄奘三藏院大遍觉堂回望大雁塔北立面，体会唐代寺观严整对称格局。',
    position: [-38, 20, -60],
    target: [0, 24, -8],
    fov: 42,
  },
  {
    id: 'aerial',
    labelZh: '长安俯瞰',
    captionZh: '高空鸟瞰晋昌坊中轴伽蓝布局——南广场、大雄宝殿、钟鼓楼、砖塔庭院与三藏院一目了然。',
    position: [92, 92, 68],
    target: [0, 14, 2],
    fov: 42,
  },
];
