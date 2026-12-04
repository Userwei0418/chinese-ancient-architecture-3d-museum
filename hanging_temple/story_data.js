/**
 * Hanging Temple of Mount Heng (山西恒山悬空寺 · 北魏太和十五年 491)
 * Bilingual Curatorial Story & Camera Choreography
 *
 * 8 chronological construction & engineering stops highlighting the cliffside marvel:
 * Jinlong Gorge & overhanging Cuiping Cliff, 27 rock-socketed cantilevered beams (`半插飞梁`),
 * cliffside entrance stairs & Bell/Drum tower, South 3-story Pavilion, high-altitude Sky-Bridge,
 * North 3-story Pavilion & Three Teachings Hall (`三教殿`), and Li Bai's `壮观` cliff carving,
 * plus 6 curated 3D architectural vantages.
 */

export const HANGING_HERO_CAMERA = Object.freeze({
  position: [12, 34, 88],
  target: [-2, 36, 2],
  fov: 40,
});

export const HANGING_VANTAGES = Object.freeze([
  {
    id: 'overview',
    numeral: '全景',
    numeralEn: 'All',
    label: {
      zh: '全览 — 翠屏绝壁与金龙峡谷',
      en: 'Overview — Cuiping Cliff & Jinlong Gorge',
    },
    caption: {
      zh: '仰望北岳恒山翠屏峰百米绝壁，悬空寺巧借天然悬崖雨檐凌空而筑，下临金龙峡清溪、三孔石拱桥与翠屏飞瀑。',
      en: 'Sheltered beneath a natural overhanging limestone brow, the Hanging Temple clings 50 meters above Jinlong Gorge, its stone arch bridge, and cascading waterfall.',
    },
    position: [16, 36, 98],
    target: [-2, 35, 2],
    fov: 42,
  },
  {
    id: 'beams_lookup',
    numeral: 'I',
    numeralEn: 'I',
    label: {
      zh: '仰望飞梁 — 半插飞梁与纤细立木',
      en: 'Detail I — Cantilever Beams & Stilts',
    },
    caption: {
      zh: '自绝壁下方惊心动魄仰视：27根桐油铁杉横梁深插山岩石孔承重，数十根纤细红木立木斜撑岩台，成就「悬空」奇观。',
      en: 'A dizzying look up from the cliff base at the 27 cypress crossbeams driven deep into solid rock sockets and slender red stilt-pillars bracing the decks.',
    },
    position: [-8, 12, 30],
    target: [0, 35, 2],
    fov: 44,
  },
  {
    id: 'sky_bridge',
    numeral: 'II',
    numeralEn: 'II',
    label: {
      zh: '高空栈道 — 双层长线悬空飞桥',
      en: 'Detail II — Two-Tier Cliff Sky-Bridge',
    },
    caption: {
      zh: '近览连接南北两楼的上下双层悬空栈道与飞桥亭，朱漆寻杖勾栏临渊凌空、宫灯轻曳，宛如云中仙阁。',
      en: 'Close-up of the double-tier suspended wooden walkways and central bridge kiosk uniting the South and North cliffside pavilions.',
    },
    position: [-14, 43, 34],
    target: [2, 41, 1],
    fov: 35,
  },
  {
    id: 'three_teachings',
    numeral: 'III',
    numeralEn: 'III',
    label: {
      zh: '北楼三教殿 — 儒释道三教合祀',
      en: 'Detail III — Three Teachings Hall',
    },
    caption: {
      zh: '聚焦北楼最高层敞廊「三教殿」：释迦牟尼居中、老子居左、孔子居右，是中国罕见的三教合一千年古殿。',
      en: 'Focus on the open topmost colonnade of the North Pavilion housing China’s rare Three Teachings Shrine—Sakyamuni Buddha, Laozi, and Confucius seated side by side.',
    },
    position: [22, 51, 24],
    target: [19.5, 49.5, 1.5],
    fov: 32,
  },
  {
    id: 'south_libai',
    numeral: 'IV',
    numeralEn: 'IV',
    label: {
      zh: '南楼与题刻 — 太白「壮观」崖壁',
      en: 'Detail IV — South Pavilion & Li Bai Carving',
    },
    caption: {
      zh: '南楼三官殿、纯阳宫与雷音殿层叠重檐，峭壁之上赫然镌刻唐代诗仙李白手书「壮观」二字朱红摩崖题刻。',
      en: 'The stacked three-story South Pavilion—Sanguan, Chunyang, and Leiyin Halls—flanked by Tang poet Li Bai’s giant crimson cliff inscription “Magnificent.”',
    },
    position: [-26, 36, 38],
    target: [-21, 35, 2],
    fov: 38,
  },
  {
    id: 'gorge_bridge',
    numeral: 'V',
    numeralEn: 'V',
    label: {
      zh: '峡谷入寺 — 金龙石桥与崖畔石阶',
      en: 'Detail V — Gorge Bridge & Cliff Stairs',
    },
    caption: {
      zh: '自金龙峡谷三孔石拱桥与观景台回望入寺石阶、悬空寺石门、钟鼓楼与翠屏绝壁全景。',
      en: 'From the three-arch stone bridge across Jinlong Gorge looking up the zig-zag cliff stairway, entrance arch, Bell Tower, and waterfall.',
    },
    position: [-54, 15, 76],
    target: [-10, 32, 8],
    fov: 40,
  },
]);

export const HANGING_STOPS = Object.freeze([
  {
    stopIndex: 1,
    stopId: '491_jinlong_gorge_cuiping_cliff',
    step: 0.9,
    dateLabel: { zh: '北魏太和十五年 · 491', en: '491 CE · Jinlong Gorge' },
    headline: {
      zh: '恒山金龙峡与翠屏峰天然悬崖雨檐',
      en: 'Jinlong Gorge and Cuiping Peak’s Natural Limestone Overhang',
    },
    narrative: {
      zh: '北魏太和十五年（491），工匠选址北岳恒山金龙峡西岸翠屏峰绝壁：上方突出的天然巨岩如巨伞遮挡暴雨落石，下方深潭绝壁免受洪水侵蚀，山谷两崖更大幅削弱烈日暴晒，造就千年不朽的绝佳微气候。',
      en: 'Built in 491 CE under the Northern Wei Dynasty, artisans chose a recessed alcove beneath Cuiping Peak’s overhanging rock brow—shielding the timber temple from rain, rockfall, floods, and harsh direct sun for 1,500 years.',
    },
    elevationSummary: {
      zh: '翠屏峰百米绝壁 · 天然悬崖雨檐、金龙溪流、三孔石桥与翠屏飞瀑',
      en: '100 m Cuiping Cliff · Natural rock overhang, gorge river, stone bridge & waterfall',
    },
    camera: {
      position: [26, 32, 108],
      target: [0, 34, 4],
      fov: 42,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 2,
    stopId: 'half_inserted_flying_beams',
    step: 2.85,
    dateLabel: { zh: '力学奇迹 · 半插飞梁', en: 'Engineering · Cantilever Beams' },
    headline: {
      zh: '凿岩孔、插铁杉：27根「半插飞梁」与立木支撑',
      en: '27 Rock-Socketed Cypress Cantilever Beams and Slender Stilt-Pillars',
    },
    narrative: {
      zh: '悬空寺真正承重的并非纤细立木，而是深凿入崖壁石孔、以桐油浸渍防蛀的 27 根铁杉木横梁（半插飞梁）利用杠杆原理凌空挑出；下方的长立木则在重压下分担垂直荷载与斜向抗震支撑。',
      en: 'Rather than resting solely on its slender stilts, the temple’s true strength lies in 27 tung-oil-treated cypress beams driven deep into square rock sockets like stone-anchored cantilevers, braced beneath by vertical stilt-pillars.',
    },
    elevationSummary: {
      zh: '半插飞梁力学体系 · 27 根凿岩悬挑铁杉横梁、斜撑与纤细立木柱',
      en: 'Cantilevered structural base · 27 rock-socketed cypress beams & stilt-pillars',
    },
    camera: {
      position: [-10, 14, 34],
      target: [0, 33, 2],
      fov: 43,
    },
    holdSec: 5.2,
  },
  {
    stopIndex: 3,
    stopId: 'cliff_stairs_and_bell_tower',
    step: 4.25,
    dateLabel: { zh: '曲径登临 · 山门钟鼓', en: 'Cliff Stairs & Bell Tower' },
    headline: {
      zh: '南端崖畔石阶、悬空寺石门与钟鼓楼',
      en: 'Zig-Zag Cliffside Stairway, Entrance Gate and Bell/Drum Pavilion',
    },
    narrative: {
      zh: '游人自金龙峡石拱桥跨越清溪，沿绝壁凿出的曲折石阶拾级而上，穿过高悬「悬空寺」匾额的崖壁石门与南端钟鼓楼，正式步入离地数十米的凌空佛国世界。',
      en: 'Crossing the stone arch bridge over Jinlong River, visitors climb zig-zag rock-cut steps through the “Hanging Temple” stone portal and perched Bell & Drum Pavilion to enter the cliffside sanctuary.',
    },
    elevationSummary: {
      zh: '入寺曲折石阶 · 悬空寺石门与南端崖畔钟鼓楼',
      en: 'Rock-cut entrance stairs · Hanging Temple stone gate & Bell/Drum Pavilion',
    },
    camera: {
      position: [-52, 24, 38],
      target: [-35, 25, 4],
      fov: 38,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 4,
    stopId: 'south_three_story_pavilion',
    step: 5.75,
    dateLabel: { zh: '南楼三层 · 重檐叠阁', en: 'South 3-Story Pavilion' },
    headline: {
      zh: '南楼重檐叠阁：三官殿、纯阳宫与雷音殿',
      en: 'South Three-Story Cliff Pavilion: Sanguan, Chunyang & Leiyin Halls',
    },
    narrative: {
      zh: '南楼顺应岩壁势态层层凌空叠建三层殿阁——下层三官殿、中层纯阳宫、顶层雷音殿，彩画额枋、五铺作斗拱与绿琉璃剪边举折飞檐交相辉映，朱漆挑廊凌空探出绝壁之外。',
      en: 'Stepping three stories up the southern cliff face, Sanguan Hall, Chunyang Palace, and Leiyin Hall layer polychrome friezes, five-part dougong brackets, and emerald-trimmed swept roofs over cantilevered verandas.',
    },
    elevationSummary: {
      zh: '南楼三层殿阁 · 三官殿、纯阳宫、雷音殿与挑出木构回廊',
      en: 'South 3-story complex · Sanguan, Chunyang & Leiyin Halls',
    },
    camera: {
      position: [-26, 42, 34],
      target: [-19, 41, 2],
      fov: 36,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 5,
    stopId: 'suspended_sky_bridge',
    step: 7.15,
    dateLabel: { zh: '云中飞桥 · 长线栈道', en: 'High-Altitude Sky-Bridge' },
    headline: {
      zh: '高空双层悬空栈道与云中飞桥亭',
      en: 'Two-Tier High-Altitude Cliff Sky-Bridge and Pavilion Kiosk',
    },
    narrative: {
      zh: '南北两座三层主楼之间隔崖相望，工匠以两道凌空木构栈道与悬空飞桥将其串联——下为遮檐画廊、上为临渊长线栈道，步行其上如履云端，向下直俯金龙峡深渊。',
      en: 'Spanning the sheer abyss between South and North Pavilions, two tiers of cantilevered wooden walkways and a central bridge kiosk suspend pilgrims 42 meters above the gorge floor.',
    },
    elevationSummary: {
      zh: '双层高空悬空栈道 · 悬空飞桥亭与朱漆寻杖勾栏',
      en: 'Double-tier suspended cliff walkways · Sky-bridge kiosk & carved railings',
    },
    camera: {
      position: [-12, 43, 30],
      target: [1, 41, 1],
      fov: 35,
    },
    holdSec: 5.0,
  },
  {
    stopIndex: 6,
    stopId: 'north_pavilion_three_teachings',
    step: 8.65,
    dateLabel: { zh: '北楼顶层 · 三教合一', en: 'North Pavilion · Three Teachings' },
    headline: {
      zh: '北楼与「三教殿」：儒释道三圣同堂的千古奇观',
      en: 'North Pavilion & Three Teachings Hall: Buddha, Laozi & Confucius Together',
    },
    narrative: {
      zh: '北楼自下而上叠筑五佛殿、观音殿与最高处的「三教殿」——殿内打破门户之见，将佛教释迦牟尼、道教老子与儒家孔子同尊一堂，展现中华文化兼容并蓄的博大胸怀。',
      en: 'Rising through Five Buddhas and Guanyin Halls to the topmost open colonnade, the Three Teachings Hall enshrines Sakyamuni Buddha, Laozi, and Confucius side by side—a singular monument to Chinese philosophical harmony.',
    },
    elevationSummary: {
      zh: '北楼三层与三教殿 · 释迦牟尼、老子、孔子三圣合祀金像',
      en: 'North 3-story pavilion · Open Three Teachings Shrine (Buddha, Laozi & Confucius)',
    },
    camera: {
      position: [24, 50, 26],
      target: [19.5, 48.5, 1.5],
      fov: 33,
    },
    holdSec: 5.2,
  },
  {
    stopIndex: 7,
    stopId: 'libai_zhuangguan_xuxiake',
    step: 9.8,
    dateLabel: { zh: '摩崖赞叹 · 壮观天巧', en: 'Li Bai & Xu Xiake Praise' },
    headline: {
      zh: '李白「壮观」与徐霞客「天下巨观 · 公输天巧」',
      en: 'Li Bai’s “Magnificent” and Xu Xiake’s “Craft of Heaven” Cliff Carvings',
    },
    narrative: {
      zh: '唐开元二十三年诗仙李白游览悬空寺，挥毫在崖壁题下「壮观」二字并意犹未尽在“壮”旁多加一点；明代旅行家徐霞客更盛赞其为「天下巨观」，后人于峭壁镌刻「公输天巧」永志匠心。',
      en: 'Visiting in 735 CE, Tang poet Li Bai brushed “Magnificent” (壮观) into the cliff—adding an extra stroke to express his awe—while Ming explorer Xu Xiake hailed it as “Heavenly Craftsmanship” (公输天巧).',
    },
    elevationSummary: {
      zh: '太白「壮观」与「公输天巧」摩崖题刻 · 绝壁古松与悬空红灯笼',
      en: 'Crimson cliff inscriptions · Twisted cliff pines & swaying temple lanterns',
    },
    camera: {
      position: [-14, 30, 56],
      target: [-4, 35, 2],
      fov: 40,
    },
    holdSec: 4.8,
  },
  {
    stopIndex: 8,
    stopId: '491_hanging_temple_finale',
    kind: 'hero_3d_model_finale',
    step: 10.0,
    dateLabel: { zh: '491 · 三维全景', en: '491 CE in 3D' },
    headline: {
      zh: '山西恒山悬空寺全景三维展示',
      en: 'Complete Hanging Temple of Mount Heng in 3D',
    },
    narrative: {
      zh: '自由拖拽画面环视这座凌空千五百年的绝壁建筑奇迹，点击下方六个精选视角仰望半插飞梁、漫步高空栈道、瞻礼北楼三教殿，或切换金龙晴峡、翠屏晚照与悬灯映峡三段氛围。',
      en: 'Orbit freely around this 1,500-year-old cliffside wonder, jump to six curated vantages—from the rock-socketed cantilever beams and sky-bridge to the Three Teachings Shrine—or cycle daylight, sunset, and lantern night.',
    },
    elevationSummary: {
      zh: '自由交互三维模型 · 支持 6 个精选建筑视角与三段峡谷光照氛围',
      en: 'Interactive 3D monument · 6 architectural vantages & 3 gorge lighting moods',
    },
    camera: HANGING_HERO_CAMERA,
    holdSec: 6.0,
  },
]);
