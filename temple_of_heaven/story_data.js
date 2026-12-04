/**
 * Temple of Heaven (北京天坛 · 1420) Bilingual Curatorial Story & Camera Choreography
 *
 * 8 chronological construction & cosmological axis stops highlighting "Round Heaven, Square Earth"
 * (天圆地方), the 28-pillar timber structure of the Hall of Prayer for Good Harvests (祈年殿),
 * the Circular Mound Altar (圜丘坛), the Echo Wall (回音壁), and the Danbi Bridge (丹陛桥),
 * plus 6 architectural focus vantages.
 */

export const TEMPLE_HERO_CAMERA = Object.freeze({
  position: [80, 38, -22],
  target: [0, 18, -96],
  fov: 38,
});

export const TEMPLE_VANTAGES = Object.freeze([
  {
    id: 'overview',
    numeral: '全景',
    numeralEn: 'All',
    label: {
      zh: '全览 — 天圆地方祭天中轴',
      en: 'Overview — Sacred North–South Axis',
    },
    caption: {
      zh: '北圆南方双坛垣合抱古柏林，自圜丘坛、皇穹宇、丹陛桥至祈年殿沿中轴线步步登高。',
      en: 'Round northern and square southern walls enclose ancient cypress groves along the ascending axis from Circular Mound to Hall of Prayer.',
    },
    position: [176, 98, 126],
    target: [0, 10, 26],
    fov: 42,
  },
  {
    id: 'qiniandian',
    numeral: 'I',
    numeralEn: 'I',
    label: {
      zh: '祈年殿 — 三重蓝琉璃攒尖顶',
      en: 'Detail I — Hall of Prayer for Good Harvests',
    },
    caption: {
      zh: '矗立于三层汉白玉祈谷坛之上，三重霁蓝琉璃瓦飞檐层叠收束至鎏金宝顶，全殿纯木构无一根大梁。',
      en: 'Triple-eave cobalt-blue glazed circular timber hall crowning the three-tiered white marble Qigu Altar.',
    },
    position: [62, 29, -36],
    target: [0, 21, -96],
    fov: 36,
  },
  {
    id: 'qiniandian_detail',
    numeral: 'II',
    numeralEn: 'II',
    label: {
      zh: '祈年殿细部 — 瓦垄斗拱、菱花槛窗与龙井柱',
      en: 'Detail II — Glazed Ribs, Dougong & Inner Pillars',
    },
    caption: {
      zh: '近览三重立体琉璃瓦垄与滴水瓦当、四重环形斗拱、二三层明层菱花槛窗、满汉合璧御匾，及敞门内盘龙金漆龙井柱与神龛。',
      en: 'Close-up of 3D radial cobalt roof ribs, 4-part dougong, clerestory diamond-lattice windows, imperial plaque, and spiraling Dragon-Well pillars inside.',
    },
    position: [13, 15.5, -58],
    target: [0, 14.5, -93],
    fov: 33,
  },
  {
    id: 'danbi_bridge',
    numeral: 'III',
    numeralEn: 'III',
    label: {
      zh: '丹陛桥 — 汉白玉望柱长桥与祈年门',
      en: 'Detail III — Danbi Bridge & Qinian Gate',
    },
    caption: {
      zh: '南低北高的白玉石神道长桥两侧环列汉白玉望柱栏板，桥下设白玉券洞，直抵须弥座祈年门与祈年殿三重蓝瓦穹顶。',
      en: 'The gently rising three-lane stone causeway lined with carved marble balustrades and subterranean arch tunnel, ascending straight to Qinian Gate.',
    },
    position: [23, 12.5, 48],
    target: [0, 10.5, -72],
    fov: 36,
  },
  {
    id: 'echo_wall',
    numeral: 'IV',
    numeralEn: 'IV',
    label: {
      zh: '皇穹宇与回音壁 — 三音石与对话石',
      en: 'Detail IV — Imperial Vault & Echo Wall',
    },
    caption: {
      zh: '单檐立体瓦垄蓝瓦皇穹宇敞门可见鎏金神龛，外绕双坡蓝琉璃覆顶的圆形磨砖回音壁，阶前神道嵌设三音石与对话石。',
      en: 'Single-eave cobalt-ribbed Imperial Vault encircled by the smooth-coped Echo Wall, with the Three Echo Stones and Dialogue Stone set along the axis.',
    },
    position: [36, 19.5, 142],
    target: [0, 6.5, 106],
    fov: 36,
  },
  {
    id: 'huanqiu',
    numeral: 'V',
    numeralEn: 'V',
    label: {
      zh: '圜丘坛 — 九重天心石、棂星门与燔柴炉',
      en: 'Detail V — Circular Mound & Heaven Heart Stone',
    },
    caption: {
      zh: '冬至祭天三层圆形露坛，艾叶青扇面石以“九”的倍数环绕天心石，外设八座雕兽汉白玉棂星门、绿琉璃燔柴炉与八座铁燎炉。',
      en: 'Three-tiered open marble altar paved in concentric multiples of nine around the Heavenly Heart Stone, ringed by eight Lingxing gates, kiln furnace, and eight iron braziers.',
    },
    position: [48, 31, 240],
    target: [4, 3.5, 196],
    fov: 37,
  },
]);

export const TEMPLE_STOPS = Object.freeze([
  {
    stopIndex: 1,
    stopId: '1420_round_north_square_south',
    step: 1.25,
    dateLabel: { zh: '永乐十八年 · 1420', en: '1420 · Cosmological Plan' },
    headline: {
      zh: '天圆地方：北圆南方坛墙与古柏林',
      en: 'Round Heaven, Square Earth: Sacred Enclosure',
    },
    narrative: {
      zh: '明永乐十八年，天坛与紫禁城同期告成。整座坛域以“天圆地方”宇宙观规划，北墙呈半圆弧形象征苍穹，南墙呈方形象征大地，林木森森的古柏环抱南北祭天中轴。',
      en: 'Completed alongside the Forbidden City in 1420, the Temple of Heaven embodies ancient cosmology: semicircular northern walls symbolize Heaven, square southern walls symbolize Earth, framed by centuries-old cypress groves.',
    },
    elevationSummary: {
      zh: '北圆南方双坛墙 · 明代古柏群落与昭亨门华表',
      en: 'Semicircular north & square south walls · Ancient cypress precinct',
    },
    camera: {
      position: [195, 138, 170],
      target: [0, 0, 15],
      fov: 44,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 2,
    stopId: '1530_circular_mound_altar',
    step: 2.55,
    dateLabel: { zh: '冬至祭天 · 圜丘坛', en: 'Winter Solstice · Circular Mound' },
    headline: {
      zh: '圜丘坛、九重扇面天心石与棂星门',
      en: 'Circular Mound Altar, Heaven Heart Stone & Lingxing Gates',
    },
    narrative: {
      zh: '圜丘坛专为冬至露天祭天而建。三层汉白玉圆台处处暗合“九”的阳数：上层坛面中央为天心石，外围九环扇面石依次为九至八十一块；外绕内圆外方红墙、八座白玉棂星门、绿琉璃燔柴炉与望灯杆。',
      en: 'Built for open-air Winter Solstice rites, the three-tiered marble altar encodes the imperial number nine across concentric fan stones around the Heavenly Heart Stone, ringed by eight marble Lingxing gateways, burnt-offering furnace, and sky-lantern poles.',
    },
    elevationSummary: {
      zh: '三层圆形露坛 · 天心石九重扇面石板与八座棂星门',
      en: '3-tier open circular altar · 9-fold fan stones & 8 Lingxing gates',
    },
    camera: {
      position: [58, 36, 250],
      target: [0, 4, 194],
      fov: 38,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 3,
    stopId: 'echo_wall_imperial_vault',
    step: 3.85,
    dateLabel: { zh: '声学奇观 · 皇穹宇', en: 'Acoustic Marvel · Echo Wall' },
    headline: {
      zh: '皇穹宇单檐蓝瓦圆殿与圆形回音壁',
      en: 'Imperial Vault of Heaven and the Circular Echo Wall',
    },
    narrative: {
      zh: '圜丘以北为供奉皇天上帝神版的皇穹宇，采用单檐蓝琉璃攒尖顶与八柱无梁木构。环绕院落的圆形磨砖墙即闻名遐迩的“回音壁”，声波沿光滑弧壁连续反射，附耳可闻百步之外低语。',
      en: 'North of the Circular Mound stands the single-eave cobalt-blue Imperial Vault of Heaven, encircled by the precision-fitted Echo Wall whose curved masonry carries whispers cleanly around the entire perimeter.',
    },
    elevationSummary: {
      zh: '皇穹宇单檐攒尖顶 · 圆形回音壁与神道三音石',
      en: 'Single-eave circular pavilion · Echo Wall & Three Echo Stones',
    },
    camera: {
      position: [48, 26, 152],
      target: [0, 9, 106],
      fov: 38,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 4,
    stopId: 'danbi_sacred_bridge',
    step: 4.95,
    dateLabel: { zh: '步步登高 · 丹陛桥', en: 'Ascending Causeway · Danbi Bridge' },
    headline: {
      zh: '丹陛桥海墁大道：神道、御道与王道',
      en: 'Danbi Sacred Causeway Bridge and Qinian Gate',
    },
    narrative: {
      zh: '连接南北两坛的丹陛桥宽阔笔直，南低北高缓缓攀升，寓意帝王步步登天。桥面并列三条石道：正中白玉为“神道”，东侧“御道”供皇帝行走，西侧“王道”为宗室大臣专用，北端直抵祈年门。',
      en: 'Linking the southern and northern sanctuaries, the elevated Danbi Bridge rises gently from south to north. Three parallel stone lanes separate the central Spirit Way, eastern Imperial Way, and western Princes’ Way leading to Qinian Gate.',
    },
    elevationSummary: {
      zh: '南低北高海墁石桥 · 三道并列与桥下券洞',
      en: 'Ascending 3-lane sacred causeway · Subterranean arch tunnel',
    },
    camera: {
      position: [32, 17, 56],
      target: [0, 8, -22],
      fov: 38,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 5,
    stopId: 'qigu_three_tier_altar',
    step: 6.35,
    dateLabel: { zh: '祈谷坛台 · 三层圆坛', en: 'Qigu Altar · Three-Tier Plinth' },
    headline: {
      zh: '三层汉白玉祈谷坛、云龙云凤御路与千龙吐水',
      en: 'Three-Tier White Marble Qigu Altar and Dragon Spouts',
    },
    narrative: {
      zh: '穿过祈年门，高达六米的三层圆形汉白玉祈谷坛拔地而起。每层须弥座环以汉白玉望柱栏板与数百尊排水螭首，南北正阶嵌以独具天坛特色的“上龙、中凤、下流云”高浮雕丹陛大石。',
      en: 'Beyond Qinian Gate rises the 6-meter three-tiered circular Qigu Altar of Fangshan white marble, ringed by cloud-capped posts, hundreds of projecting dragon water spouts, and carved Dragon-Phoenix ceremonial ramps.',
    },
    elevationSummary: {
      zh: '三层汉白玉须弥座圆坛 · 四向踏步与东西配殿、皇乾殿',
      en: '6 m 3-tier circular marble altar · Dragon-Phoenix ramps & annex halls',
    },
    camera: {
      position: [64, 24, -34],
      target: [0, 7, -96],
      fov: 36,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 6,
    stopId: 'qiniandian_28_pillars',
    step: 7.55,
    dateLabel: { zh: '营造绝技 · 二十八宿柱网', en: 'Timber Framing · 28 Pillars' },
    headline: {
      zh: '祈年殿大木作：四龙井柱、十二金柱与十二檐柱',
      en: 'Cosmological 28-Pillar Timber Skeleton and Dragon Caisson',
    },
    narrative: {
      zh: '祈年殿全殿不设一根横跨大梁，仅凭二十八根楠木巨柱与层叠斗拱撑起三十八米穹顶：内圈四根金漆龙井柱象征春夏秋冬四季，中圈十二金柱象征十二个月，外圈十二檐柱象征十二时辰，合称二十八宿，顶部承托鎏金团龙藻井。',
      en: 'Built without a single crossbeam or iron nail, twenty-eight colossal timber pillars support the 38-meter rotunda: four gilded Dragon-Well pillars symbolize the Four Seasons, twelve middle pillars the Twelve Months, and twelve outer pillars the Twelve Hours—supporting the coffered Dragon Caisson ceiling.',
    },
    elevationSummary: {
      zh: '4 根龙井柱（四季）+ 12 金柱（十二月）+ 12 檐柱（十二时辰）',
      en: '4 Season Dragon-Well pillars + 12 Month + 12 Hour pillars = 28 Mansions',
    },
    camera: {
      position: [36, 22, -52],
      target: [0, 16, -96],
      fov: 36,
    },
    holdSec: 5.8,
  },
  {
    stopIndex: 7,
    stopId: 'qiniandian_triple_blue_roof',
    step: 9.55,
    dateLabel: { zh: '三重霁蓝 · 祈年殿合龙', en: 'Triple Cobalt Roofs' },
    headline: {
      zh: '三重蓝琉璃攒尖顶、环形斗拱与鎏金宝顶',
      en: 'Triple Cobalt-Blue Glazed Roofs and Gilded Finial',
    },
    narrative: {
      zh: '三层环形金龙和玺彩画额枋、立体斗拱与辐射飞椽依次收分叠起，覆以象征浩瀚苍穹的三重霁蓝琉璃瓦攒尖顶，正面悬满汉合璧「祈年殿」御笔匾额，顶冠硕大鎏金宝顶，成为中国古建筑最具辨识度的天际轮廓。',
      en: 'Three concentric tiers of Hexi painted architraves, 3D dougong rings, and radial rafters carry three swept cobalt-blue glazed roofs symbolizing Heaven itself, crowned by the luminous gilded bronze flame finial.',
    },
    elevationSummary: {
      zh: '祈年殿高约 38 米（连台 44 米）· 三重霁蓝琉璃瓦与鎏金宝顶',
      en: '38 m timber rotunda (44 m total) · Triple cobalt-blue glazed tiles',
    },
    camera: {
      position: [-56, 30, -40],
      target: [0, 22, -96],
      fov: 36,
    },
    holdSec: 5.2,
  },
  {
    stopIndex: 8,
    stopId: '1420_temple_complete_finale',
    kind: 'hero_3d_model_finale',
    step: 10.0,
    dateLabel: { zh: '1420 · 三维全景', en: '1420 in 3D' },
    headline: {
      zh: '北京天坛祭天中轴全景三维展示',
      en: 'Complete Temple of Heaven in 3D',
    },
    narrative: {
      zh: '自由拖拽画面环视北京天坛全景，点击下方六个精选建筑视角细览祈年殿斗拱与龙井柱、丹陛桥、回音壁与圜丘天心石，或切换白昼、夕照与夜色氛围。',
      en: 'Orbit freely across the complete Temple of Heaven sacred axis, jump to six curated architectural vantages—from the Hall of Prayer’s dougong and Dragon-Well pillars to the Heavenly Heart Stone—or cycle daylight, dusk, and lantern-lit night.',
    },
    elevationSummary: {
      zh: '自由交互三维模型 · 支持 6 个精选建筑视角与三段光照氛围',
      en: 'Interactive 3D complex · 6 architectural vantages & 3 lighting moods',
    },
    camera: TEMPLE_HERO_CAMERA,
    holdSec: 6.0,
  },
]);
