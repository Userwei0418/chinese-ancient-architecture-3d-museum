/**
 * Yingxian Wooden Pagoda (山西应县木塔 · 佛宫寺释迦塔 · 1056)
 * Bilingual Curatorial Story & Camera Choreography
 *
 * 8 chronological construction & structural-engineering stops highlighting the 1056 Liao-dynasty
 * miracle: "5 Visible + 4 Hidden Stories" (明五暗四), double-ring sleeve timber frame (套筒双环柱网),
 * 54-style Museum of Dougong (斗拱博物馆), 11m Golden Sakyamuni Buddha, and 14m Iron Spire with 8 chains,
 * plus 6 architectural focus vantages.
 */

export const PAGODA_HERO_CAMERA = Object.freeze({
  position: [58, 34, 68],
  target: [0, 31, 0],
  fov: 38,
});

export const PAGODA_VANTAGES = Object.freeze([
  {
    id: 'overview',
    numeral: '全景',
    numeralEn: 'All',
    label: {
      zh: '全览 — 佛宫寺与应县木塔',
      en: 'Overview — Fogong Temple & Pagoda',
    },
    caption: {
      zh: '远眺北岳恒山苍茫群峰，67.31米八角纯木释迦塔巍然耸立于佛宫寺山门、钟鼓楼与大雄宝殿中轴之上。',
      en: 'Framed by the distant Hengshan mountains, the 67.31 m octagonal wooden pagoda commands the Fogong Temple ceremonial axis.',
    },
    position: [86, 48, 108],
    target: [0, 26, 4],
    fov: 40,
  },
  {
    id: 'tower_elevation',
    numeral: 'I',
    numeralEn: 'I',
    label: {
      zh: '木塔全姿 — 明五暗四九层八角',
      en: 'Detail I — Full Elevation (67.31 m)',
    },
    caption: {
      zh: '全塔无一铁钉，外观五层六檐、实则明五暗四共九层，层层收分挺拔俊秀，四角风铎随风轻扬。',
      en: 'Built without a single iron nail, five visible stories with six sweeping grey-tile eaves conceal four rigid truss mezzanines.',
    },
    position: [44, 30, 62],
    target: [0, 31, 0],
    fov: 38,
  },
  {
    id: 'dougong_plaques',
    numeral: 'II',
    numeralEn: 'II',
    label: {
      zh: '斗拱与御匾 — 斗拱博物馆',
      en: 'Detail II — 54-Style Dougong & Plaques',
    },
    caption: {
      zh: '近览全塔多达54种的辽代硕大柱头与45°转角铺作斗拱、绿琉璃脊兽、寻杖绞角勾栏及「万古观瞻」「释迦塔」「峻极神工」「天下奇观」御匾。',
      en: 'Close-up of monumental Liao face and 45° corner dougong brackets, celadon-glazed ridge beasts, carved timber balconies, and imperial plaques across stories two to five.',
    },
    position: [18, 35, 34],
    target: [0, 33, 3],
    fov: 34,
  },
  {
    id: 'buddha_sanctuary',
    numeral: 'III',
    numeralEn: 'III',
    label: {
      zh: '一层大佛 — 十一米释迦牟尼金像',
      en: 'Detail III — 11 m Golden Sakyamuni Buddha',
    },
    caption: {
      zh: '沿祥云御路丹陛石阶仰望副阶周匝重檐，敞开南门内可见仰覆莲花宝座上的十一米释迦牟尼金像、三重火焰背光、胁侍菩萨与五供案桌。',
      en: 'Ascend past the carved stone Danbi cloud ramp to glimpse the 11-meter gilded Sakyamuni Buddha on its 48-petal lotus throne, triple flaming mandorla, attendant Bodhisattvas, and Five-Vessel Altar.',
    },
    position: [4.2, 10.6, 29.5],
    target: [0, 10.6, 0.5],
    fov: 34,
  },
  {
    id: 'iron_spire',
    numeral: 'IV',
    numeralEn: 'IV',
    label: {
      zh: '十四米铁刹 — 覆钵相轮与八根铁链',
      en: 'Detail IV — 14 m Iron Spire & Guy-Chains',
    },
    caption: {
      zh: '塔顶八角攒尖顶托起十四米高铸铁刹柱，由仰莲覆钵、七重相轮、宝盖与宝珠构成，八根铁链垂系八角垂脊兼作避雷。',
      en: 'Atop the octagonal crown roof rises the 14-meter cast-iron spire—lotus base, seven honorific rings, canopy, and eight catenary guy-chains.',
    },
    position: [22, 62, 26],
    target: [0, 56, 0],
    fov: 35,
  },
  {
    id: 'temple_axis',
    numeral: 'V',
    numeralEn: 'V',
    label: {
      zh: '佛宫寺中轴 — 山门牌坊与钟鼓楼',
      en: 'Detail V — Mountain Gate & Bell/Drum Towers',
    },
    caption: {
      zh: '自南端四柱三楼冲天木牌坊、佛宫寺山门、辽代八角石经幢、东西御碑亭与钟鼓楼北望释迦塔，感受千年晋北古刹恢弘的礼佛空间序列。',
      en: 'Looking north from the four-pillar wooden Paifang, Mountain Gate, Liao stone Dharani pillars, Imperial Stele Pavilions, and Bell & Drum Towers toward the soaring pagoda.',
    },
    position: [26, 17, 128],
    target: [0, 21, 18],
    fov: 38,
  },
]);

export const PAGODA_STOPS = Object.freeze([
  {
    stopIndex: 1,
    stopId: '1056_fogong_temple_precinct',
    step: 1.3,
    dateLabel: { zh: '辽清宁二年 · 1056', en: '1056 · Liao Dynasty Site' },
    headline: {
      zh: '晋北佛宫寺：恒山脚下的辽代皇家古刹',
      en: 'Fogong Temple beneath the Northern Hengshan Range',
    },
    narrative: {
      zh: '辽清宁二年（1056），辽兴宗萧皇后于故里山西应州敕建佛宫寺。寺院坐北朝南，沿中轴布设牌坊、山门、东西钟鼓楼与大雄宝殿，为即将拔地而起的释迦木塔奠定庄严伽蓝格局。',
      en: 'Founded in 1056 under the Liao Dynasty in northern Shanxi, Fogong Temple aligns its archway, Mountain Gate, Bell and Drum Towers, and Daxiong Hall along a serene north–south monastic axis.',
    },
    elevationSummary: {
      zh: '佛宫寺中轴伽蓝 · 山门、钟鼓楼、大雄宝殿与远景恒山',
      en: 'Fogong Temple precinct · Mountain Gate, Bell/Drum Towers & Daxiong Hall',
    },
    camera: {
      position: [98, 56, 118],
      target: [0, 8, 8],
      fov: 42,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 2,
    stopId: 'two_tier_stone_platform',
    step: 2.35,
    dateLabel: { zh: '台基夯筑 · 4.4 米', en: '4.4 m Stone Platform' },
    headline: {
      zh: '双层石砌须弥台基：下方上八角的稳固根基',
      en: 'Two-Tier Stone & Brick Platform: Square Base, Octagonal Crown',
    },
    narrative: {
      zh: '木塔矗立于高 4.4 米的双层石砌台基之上：下层为方形巨石台基并出南向月台，上层转为规整八角形青砖须弥座，承托整座近三千吨重的全木塔身，历千年沉降仍稳如磐石。',
      en: 'Supporting nearly 3,000 tons of timber, the 4.4-meter masonry foundation pairs a lower square stone terrace and southern fore-platform with an upper octagonal carved brick Sumeru base.',
    },
    elevationSummary: {
      zh: '双层台基高 4.4 米 · 下方上八角与南北石阶月台',
      en: '4.4 m two-tier foundation · Square lower terrace & octagonal upper plinth',
    },
    camera: {
      position: [44, 18, 48],
      target: [0, 4, 4],
      fov: 38,
    },
    holdSec: 4.6,
  },
  {
    stopIndex: 3,
    stopId: 'story_1_veranda_and_buddha',
    step: 3.85,
    dateLabel: { zh: '第一明层 · 副阶周匝', en: 'Story 1 · Veranda & Buddha' },
    headline: {
      zh: '一层副阶周匝重檐与十一米释迦牟尼大佛',
      en: 'Double-Eave Ground Veranda and 11-Meter Golden Sakyamuni Buddha',
    },
    narrative: {
      zh: '塔身第一层采用双环套筒式柱网——外圈 24 根檐柱与内圈 8 根金柱形成坚固木构圆筒，外加一圈副阶周匝形成重檐，塔心安奉高达十一米的辽代彩塑贴金释迦牟尼坐像。',
      en: 'The ground story establishes the double-ring sleeve frame—24 outer and 8 inner timber columns—encircled by a double-eave cloister veranda housing an 11-meter gilded Sakyamuni Buddha.',
    },
    elevationSummary: {
      zh: '双环 32 柱套筒结构 · 一层双檐副阶与 11 米释迦牟尼坐像',
      en: '32-column double-ring timber core · Double-eave veranda & 11 m Buddha',
    },
    camera: {
      position: [14, 14, 42],
      target: [0, 11.5, 0],
      fov: 36,
    },
    holdSec: 5.2,
  },
  {
    stopIndex: 4,
    stopId: 'hidden_mezzanine_truss_story2',
    step: 5.15,
    dateLabel: { zh: '抗震奥秘 · 明五暗四', en: 'Seismic Secret · Mezzanine Truss' },
    headline: {
      zh: '暗层斜撑刚性环与二层平坐勾栏',
      en: 'Hidden Mezzanine X-Bracing Trusses and Story 2 Balcony',
    },
    narrative: {
      zh: '应县木塔屹立 970 年并历经四十余次强震不倒的核心秘诀在于“明五暗四”：每两层明层之间均藏有一层满布木斜撑的暗层刚性结构环，将内外柱网锁合为弹性抗震巨筒。',
      en: 'The secret to surviving 40+ earthquakes over 970 years lies between every visible floor: four hidden mezzanine stories packed with diagonal timber X-bracing lock the outer and inner rings into a flexible seismic tube.',
    },
    elevationSummary: {
      zh: '第一暗层剪刀斜撑桁架 · 二层平坐斗拱与绕塔木勾栏',
      en: 'Hidden mezzanine diagonal truss ring · Story 2 balcony & brackets',
    },
    camera: {
      position: [34, 24, 38],
      target: [0, 21, 0],
      fov: 36,
    },
    holdSec: 5.2,
  },
  {
    stopIndex: 5,
    stopId: 'story_3_dougong_museum',
    step: 6.45,
    dateLabel: { zh: '斗拱博物馆 · 54 种铺作', en: 'Story 3 · 54 Dougong Types' },
    headline: {
      zh: '第三明层、辽代硕大斗拱群与「释迦塔」竖匾',
      en: 'Story 3, Monumental Liao Dougong and “Sakyamuni Pagoda” Plaque',
    },
    narrative: {
      zh: '应县木塔被梁思成誉为“斗拱博物馆”，全塔共用多达 54 种不同形制的辽代斗拱。硕大的坐斗、泥道拱与深远下昂如朵朵莲花绽放于檐下，正南悬金代竖匾「释迦塔」。',
      en: 'Hailed by Liang Sicheng as a “Museum of Dougong,” the pagoda employs 54 distinct bracket combinations that absorb seismic energy like giant timber springs, crowned on Story 3 by the vertical “Sakyamuni Pagoda” plaque.',
    },
    elevationSummary: {
      zh: '全塔 54 种辽代铺作斗拱 · 第三层「释迦塔」历史竖匾',
      en: '54 distinct Liao bracket types · Historic vertical “Sakyamuni Pagoda” plaque',
    },
    camera: {
      position: [22, 34, 38],
      target: [0, 31, 2],
      fov: 35,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 6,
    stopId: 'story_4_and_5_imperial_plaques',
    step: 8.95,
    dateLabel: { zh: '峻极神工 · 天下奇观', en: 'Stories 4 & 5 · Octagonal Crown' },
    headline: {
      zh: '四五层御笔名匾与八角举折攒尖飞檐',
      en: 'Stories 4 & 5 Imperial Plaques and Octagonal Swept Crown Roof',
    },
    narrative: {
      zh: '塔身逐层收分攀升至第四、五明层，明成祖朱棣亲题「峻极神工」、明武宗朱厚照题写「天下奇观」高悬南檐。顶层以八角举折青灰筒瓦攒尖顶收束，八角翼角起翘、风铎叮当。',
      en: 'Gracefully tapering upward, Stories 4 and 5 carry Ming imperial plaques—“Sublime Divine Craft” and “Wonder of the Realm”—capped by the sweeping octagonal clay-tile crown roof and hanging bronze wind-bells.',
    },
    elevationSummary: {
      zh: '「峻极神工」「天下奇观」御匾 · 八角攒尖青灰筒瓦与风铎',
      en: 'Ming imperial plaques · Swept octagonal crown roof & corner wind-bells',
    },
    camera: {
      position: [-34, 48, 42],
      target: [0, 44, 0],
      fov: 36,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 7,
    stopId: 'iron_spire_14m_chains',
    step: 9.88,
    dateLabel: { zh: '十四米铁刹 · 八链定风', en: '14 m Cast-Iron Spire' },
    headline: {
      zh: '十四米铸铁塔刹与八根防风避雷铁链合龙',
      en: '14-Meter Cast-Iron Pagoda Spire and Eight Guy-Chains',
    },
    narrative: {
      zh: '最后于八角攒尖顶正中安设高达 14 米的铸铁塔刹，集仰莲覆钵、七重相轮、宝盖与火焰宝珠于一身，并引出八根防风铁链斜系八角垂脊，既稳固刹身又兼具千年避雷奇效，全塔总高定格 67.31 米。',
      en: 'Crowning the apex, the 14-meter cast-iron spire unites lotus base, seven honorific rings, canopy, and flame jewel—braced by eight catenary iron chains anchored to the eight roof hips as both wind-stays and ancient lightning protection.',
    },
    elevationSummary: {
      zh: '塔总高 67.31 米 · 14 米铁刹与八根斜拉防风铁链',
      en: '67.31 m total height · 14 m iron spire & 8 catenary guy-chains',
    },
    camera: {
      position: [24, 62, 28],
      target: [0, 56, 0],
      fov: 35,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 8,
    stopId: '1056_pagoda_complete_finale',
    kind: 'hero_3d_model_finale',
    step: 10.0,
    dateLabel: { zh: '1056 · 三维全景', en: '1056 in 3D' },
    headline: {
      zh: '应县木塔（佛宫寺释迦塔）全景三维展示',
      en: 'Complete Yingxian Wooden Pagoda in 3D',
    },
    narrative: {
      zh: '自由拖拽画面环视这座屹立近千年的世界木构摩天奇迹，点击下方六个精选视角细览 54 种斗拱与历代名匾、一层十一米金佛与十四米铁刹，或切换三晋晴日、恒山夕照与古刹夜灯氛围。',
      en: 'Orbit freely around this 970-year-old timber engineering marvel, jump to six curated vantages—from 54-style dougong and the 11 m Golden Buddha to the 14 m iron spire—or cycle daylight, dusk, and temple night.',
    },
    elevationSummary: {
      zh: '自由交互三维模型 · 支持 6 个精选建筑视角与三段光照氛围',
      en: 'Interactive 3D monument · 6 architectural vantages & 3 lighting moods',
    },
    camera: PAGODA_HERO_CAMERA,
    holdSec: 6.0,
  },
]);
