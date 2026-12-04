/**
 * Forbidden City (紫禁城 · 1406–1420) Bilingual Curatorial Story & Camera Choreography
 *
 * 8 chronological construction & imperial axis stops from the 1406 Ming Yongle decree
 * to the 1420 inauguration of the completed palace complex, plus 5 architectural focus vantages.
 */

export const FORBIDDEN_CITY_HERO_CAMERA = Object.freeze({
  position: [132, 66, 178],
  target: [0, 12, -16],
  fov: 40,
});

export const FORBIDDEN_CITY_VANTAGES = Object.freeze([
  {
    id: 'overview',
    numeral: '全景',
    numeralEn: 'All',
    label: {
      zh: '全览 — 紫禁城中轴线',
      en: 'Overview — Imperial Central Axis',
    },
    caption: {
      zh: '自午门至神武门，前朝三大殿与内廷三宫沿南北中轴线层层递进，背倚景山。',
      en: 'From Meridian Gate to Shenwumen, the Outer Court and Inner Court unfold along the north–south axis against Jingshan Hill.',
    },
    position: [132, 66, 178],
    target: [0, 12, -16],
    fov: 40,
  },
  {
    id: 'taihedian',
    numeral: 'I',
    numeralEn: 'I',
    label: {
      zh: '太和殿 — 重檐庑殿与十走兽',
      en: 'Detail I — Hall of Supreme Harmony',
    },
    caption: {
      zh: '面阔十一间重檐庑殿顶，配满汉合璧御笔匾额、十尊仙人走兽、立体斗拱飞椽与三层千龙吐水须弥座。',
      en: 'Eleven-bay double-eave hip-roofed throne hall featuring calligraphy plaque, eleven ridge beasts, 3D dougong brackets, and dragon-spout marble terraces.',
    },
    position: [52, 24, 58],
    target: [0, 16, 2],
    fov: 35,
  },
  {
    id: 'danbi_detail',
    numeral: 'II',
    numeralEn: 'II',
    label: {
      zh: '丹陛近景 — 斗拱御路与铜鹤日晷',
      en: 'Detail II — Dougong, Dragon Ramp & Treasures',
    },
    caption: {
      zh: '近观太和殿阶前丹陛云龙浮雕御路、鎏金铜缸、日晷嘉量、铜鹤铜龟及殿内隐现的金漆雕龙宝座。',
      en: 'Close-up of the carved Cloud-Dragon marble ramp, gilded fire vats, sundial, bronze cranes and tortoises, and the Dragon Throne within.',
    },
    position: [20, 14.5, 42],
    target: [0, 11.5, 11],
    fov: 34,
  },
  {
    id: 'wumen_bridges',
    numeral: 'III',
    numeralEn: 'III',
    label: {
      zh: '午门与金水桥 — 华表券门与拱桥',
      en: 'Detail III — Meridian Gate & Bridges',
    },
    caption: {
      zh: '汉白玉盘龙华表夹道，凹字形午门三券门洞配八十一颗鎏金门钉朱门，北接五座敞肩单孔汉白玉金水桥与铜狮。',
      en: 'Marble Huabiao columns lead to Meridian Gate’s vaulted 81-stud crimson portals and five open-arch marble Golden Water Bridges.',
    },
    position: [72, 30, 112],
    target: [0, 10, 152],
    fov: 39,
  },
  {
    id: 'watchtower',
    numeral: 'IV',
    numeralEn: 'IV',
    label: {
      zh: '角楼 — 九梁十八柱七十二条脊',
      en: 'Detail IV — Imperial Corner Watchtower',
    },
    caption: {
      zh: '条石收分城台冠以汉白玉栏板，三重十字歇山飞檐层叠交错，俯瞰筒子河护城水面。',
      en: 'Battered bastion crowned with marble balustrades and interlocking triple-tier cross-gable golden roofs overlooking the moat.',
    },
    position: [188, 23, 202],
    target: [155, 15, 170],
    fov: 35,
  },
  {
    id: 'inner_court',
    numeral: 'V',
    numeralEn: 'V',
    label: {
      zh: '内廷三宫 — 乾清宫与御花园',
      en: 'Detail V — Inner Court & Garden',
    },
    caption: {
      zh: '越过乾清门与鎏金铜狮进入后三宫，北抵御花园万春千秋亭、太湖石假山、古柏林及神武门。',
      en: 'Beyond the Gate of Heavenly Purity rise the inner palaces, Imperial Garden pavilions, scholar rockeries, ancient cypresses, and Shenwumen.',
    },
    position: [-74, 38, -118],
    target: [0, 10, -196],
    fov: 39,
  },
]);

export const FORBIDDEN_CITY_STOPS = Object.freeze([
  {
    stopIndex: 1,
    stopId: '1406_meridian_axis',
    step: 0.7,
    dateLabel: { zh: '永乐四年 · 1406', en: '1406 · Yongle Era' },
    headline: {
      zh: '勘舆定轴与引水凿河',
      en: 'Surveying the Imperial Axis and Golden Water Canal',
    },
    narrative: {
      zh: '明成祖朱棣下诏营建北京宫殿。工匠依《周礼·考工记》“前朝后寝、左祖右社”之制确立南北中轴线，开凿宽阔筒子河与弓形内金水河，夯筑紫禁城基址。',
      en: 'Emperor Yongle decreed the construction of the Beijing palace. Master builders aligned the north–south ceremonial axis, excavating the outer moat and bow-shaped Inner Golden Water River.',
    },
    elevationSummary: {
      zh: '占地约 72 万平方米 · 南北中轴长约 961 米',
      en: '720,000 m² walled precinct · 961 m north–south axis',
    },
    camera: {
      position: [158, 128, 165],
      target: [0, 0, -20],
      fov: 42,
    },
    holdSec: 4.5,
  },
  {
    stopIndex: 2,
    stopId: '1411_marble_terraces',
    step: 2.35,
    dateLabel: { zh: '1407–1411', en: '1407–1411' },
    headline: {
      zh: '三层汉白玉“土”字形须弥座台基',
      en: 'Three-Tiered White Marble Sumeru Terraces',
    },
    narrative: {
      zh: '取房山大石窝上等汉白玉，借冬日泼水成冰之法运抵京师，垒筑高达八米的三层“土”字形台基，环以望柱栏板与千余排水螭首，构成三大殿的礼制底座。',
      en: 'Quarried Fangshan white marble blocks were hauled over winter ice roads to raise the 8-meter three-tiered terrace shaped like the character "土", ringed with carved balustrades and dragon-head spouts.',
    },
    elevationSummary: {
      zh: '三台通高约 8 米 · 房山汉白玉须弥座与丹陛御路',
      en: '8 m three-tiered white marble plinth · Imperial dragon ramp',
    },
    camera: {
      position: [68, 28, 72],
      target: [0, 6, -18],
      fov: 38,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 3,
    stopId: '1415_walls_wumen',
    step: 3.65,
    dateLabel: { zh: '1412–1415', en: '1412–1415' },
    headline: {
      zh: '红墙城垣、角楼与午门五凤楼',
      en: 'Vermilion City Walls, Watchtowers, and Meridian Gate',
    },
    narrative: {
      zh: '十米高朱红城墙合围宫城，四角建九梁十八柱七十二条脊的十字歇山角楼。南端正门午门呈“凹”字形合抱，正楼与两翼雁翅楼四座方亭合称“五凤楼”。',
      en: 'Ten-meter vermilion walls enclosed the precinct, crowned by four intricate cross-gable watchtowers. On the south, the U-shaped Meridian Gate rises with five pavilions known as the Five-Phoenix Towers.',
    },
    elevationSummary: {
      zh: '城墙高约 10 米 · 午门墩台与五座重檐阙楼',
      en: '10 m perimeter walls · U-shaped Meridian Gate bastion',
    },
    camera: {
      position: [98, 42, 238],
      target: [0, 12, 162],
      fov: 40,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 4,
    stopId: '1417_bridges_taihemen',
    step: 5.05,
    dateLabel: { zh: '1416–1417', en: '1416–1417' },
    headline: {
      zh: '五座金水桥、太和门与东西庑房',
      en: 'Five Golden Water Bridges and Gate of Supreme Harmony',
    },
    narrative: {
      zh: '五座汉白玉单孔拱桥飞架内金水河，正中御路桥专供帝王通行。北接太和门及东西廊庑，合围出开阔庄严的太和殿大广场，礼制空间由此层层展开。',
      en: 'Five arched marble bridges cross the Inner Golden Water River, leading to the Gate of Supreme Harmony and continuous flanking corridors that frame the vast ceremonial courtyard.',
    },
    elevationSummary: {
      zh: '内金水桥五座 · 太和门九开间重檐歇山顶',
      en: '5 marble bridges · 9-bay Gate of Supreme Harmony',
    },
    camera: {
      position: [64, 28, 138],
      target: [0, 9, 86],
      fov: 40,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 5,
    stopId: '1418_taihedian_timber',
    step: 6.55,
    dateLabel: { zh: '永乐十六年 · 1418', en: '1418 · Timber Framing' },
    headline: {
      zh: '三大殿大木作：楠木廊柱与和玺彩画',
      en: 'Great Timber Colonnades, Dougong, and Hexi Friezes',
    },
    narrative: {
      zh: '来自西南深山的金丝楠木巨柱竖立于汉白玉柱础之上。柱顶以层叠斗拱承托梁枋，绘以最高等级的青绿底沥粉贴金“和玺彩画”，展现无一铁钉的榫卯结构力学。',
      en: 'Colossal nanmu timber pillars stand atop marble bases, crowned with interlocking dougong bracket sets and lapis-malachite-gold Hexi painted architraves joined purely by mortise and tenon.',
    },
    elevationSummary: {
      zh: '太和殿面阔 64 米、进深 37 米 · 72 根大柱与斗拱挑檐',
      en: '64 m × 37 m throne hall · 72 pillars and cantilevered dougong',
    },
    camera: {
      position: [48, 22, 46],
      target: [0, 14, -4],
      fov: 36,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 6,
    stopId: '1419_glazed_roofs',
    step: 8.2,
    dateLabel: { zh: '永乐十七年 · 1419', en: '1419 · Glazed Roofs' },
    headline: {
      zh: '黄琉璃瓦重檐庑殿与反宇飞檐',
      en: 'Imperial Golden Glazed Roofs and Swept Flying Eaves',
    },
    narrative: {
      zh: '太和殿加盖中国古建最高规格的重檐庑殿顶，中和殿冠以四角攒尖鎏金宝顶，保和殿覆以重檐歇山顶。举折弧面与起翘翼角在晴空下化作连绵金色波浪。',
      en: 'Swept double-eave golden glazed roofs crown Supreme Harmony, a gilded pyramidal finial tops Central Harmony, and a hip-and-gable roof completes Preserving Harmony.',
    },
    elevationSummary: {
      zh: '太和殿连台通高约 35 米 · 黄琉璃筒瓦与螭吻正脊',
      en: '35 m combined height · Yellow glazed tiles and dragon finials',
    },
    camera: {
      position: [-62, 34, 48],
      target: [0, 18, -26],
      fov: 38,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 7,
    stopId: '1420_inner_court',
    step: 9.5,
    dateLabel: { zh: '1419–1420', en: '1419–1420' },
    headline: {
      zh: '内廷后三宫、御花园与神武门',
      en: 'The Inner Court Palaces, Imperial Garden, and Shenwumen',
    },
    narrative: {
      zh: '以乾清门为界，北入帝后起居的内廷。乾清宫、交泰殿、坤宁宫居中，东西六宫对称环列；最北端御花园古柏苍翠，神武门遥对景山万春亭。',
      en: 'North of the Gate of Heavenly Purity stand the three imperial residences flanked by six eastern and western courts, terminating in the cypress-shaded Imperial Garden and Gate of Divine Prowess.',
    },
    elevationSummary: {
      zh: '乾清宫、交泰殿、坤宁宫 · 御花园与景山中轴收束',
      en: 'Three Inner Palaces · Cypress Imperial Garden and Jingshan Hill',
    },
    camera: {
      position: [-84, 48, -112],
      target: [0, 10, -206],
      fov: 40,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 8,
    stopId: '1420_completed_3d_finale',
    kind: 'hero_3d_model_finale',
    step: 10.0,
    dateLabel: { zh: '1420 · 三维全景', en: '1420 in 3D' },
    headline: {
      zh: '紫禁城落成全景三维展示',
      en: 'Complete 1420 Forbidden City in 3D',
    },
    narrative: {
      zh: '历时十四载，明代紫禁城于永乐十八年冬正式告成。拖动画面自由环视，或切换下方建筑视角与晨昏夜色光照，细览红墙黄瓦之间的东方建筑礼制。',
      en: 'Completed in winter 1420 after fourteen years of imperial construction. Orbit freely around the 3D palace complex, switch architectural vantages, or shift between daylight, dusk, and lantern-lit night.',
    },
    elevationSummary: {
      zh: '自由交互三维模型 · 支持多视角切换与白昼/夕照/夜色光照',
      en: 'Interactive 3D complex · Architectural vantages and 3 lighting moods',
    },
    camera: FORBIDDEN_CITY_HERO_CAMERA,
    holdSec: 6.0,
  },
]);
