/**
 * Potala Palace of Lhasa (拉萨布达拉宫 · 631 / 1645)
 * Bilingual Curatorial Walkthrough Stops (8 Historical Construction Stages) & 6 Architectural 3D Vantages
 */

export const POTALA_HERO_CAMERA = Object.freeze({
  position: [-146, 36, 158],
  target: [2, 42, 4],
  fov: 37,
});

export const POTALA_VANTAGES = Object.freeze([
  {
    id: 'yaowangshan',
    labelZh: '药王山全景',
    labelEn: 'Yaowangshan View',
    captionZh: '经典西南药王山机位：白宫、红宫、之字石阶与七座金顶依玛布日红山拔地而起',
    captionEn: 'Classic southwest Yaowangshan vista: White Palace, Red Palace, zig-zag stairs, and seven golden roofs ascending Marpo Ri',
    position: [-146, 36, 158],
    target: [2, 42, 4],
    fov: 37,
  },
  {
    id: 'goldenRoofs',
    labelZh: '七座金顶群',
    labelEn: 'Seven Golden Roofs',
    captionZh: '近赏红宫之巅七座鎏金铜瓦歇山金顶、金鹿法轮、摩羯鱼吻兽与鎏金胜利幢',
    captionEn: 'Close-up of the seven gilded bronze hip-and-gable roofs, Dharma Wheels with twin deer, and Makara finials',
    position: [44, 92, 52],
    target: [-2, 74, 2],
    fov: 34,
  },
  {
    id: 'redPalace',
    labelZh: '红宫圣殿',
    labelEn: 'Red Palace',
    captionZh: '颇章玛波赭红收分高墙、深褐红边玛草鎏金铜镜女儿墙与黑框梯形藏窗',
    captionEn: 'The crimson-ochre battered walls of Potrang Marpo, Bianma grass parapet with copper mirrors, and trapezoidal windows',
    position: [-28, 62, 68],
    target: [-2, 56, 4],
    fov: 36,
  },
  {
    id: 'zigzagStairs',
    labelZh: '之字登宫阶',
    labelEn: 'Zig-Zag Ascent',
    captionZh: '沿红山南崖折转攀升的三段白墙红顶之字形马道石阶与飘扬的五彩经幡',
    captionEn: 'Three monumental white-walled zig-zag stairways sweeping up Red Hill’s south slope lined with prayer flags',
    position: [36, 26, 98],
    target: [-4, 28, 22],
    fov: 38,
  },
  {
    id: 'squarePool',
    labelZh: '广场与白塔',
    labelEn: 'Square & Stupas',
    captionZh: '自布达拉宫广场倒影水池仰望雪城南大门、藏式白塔与高耸入云的红白宫殿',
    captionEn: 'Looking across Potala Square’s reflecting pool toward the Shol South Gate, white stupas, and soaring terraced fortress',
    position: [12, 10, 174],
    target: [0, 38, 12],
    fov: 38,
  },
  {
    id: 'aerial',
    labelZh: '雪域高空鸟瞰',
    labelEn: 'Himalayan Aerial',
    captionZh: '俯瞰海拔三千七百米拉萨河谷、念青唐古拉雪山环抱中的世界最高古代宫堡建筑群',
    captionEn: 'High aerial sweep over the 3,700 m Lhasa valley, snow-capped mountain ring, and the world’s highest ancient palace',
    position: [152, 132, 162],
    target: [0, 32, 8],
    fov: 40,
  },
]);

export const POTALA_STOPS = Object.freeze([
  {
    id: 'red_hill_631',
    step: 0.8,
    dateZh: '公元631 · 吐蕃红山',
    dateEn: '631 CE · Marpo Ri',
    headlineZh: '玛布日红山与拉萨圣谷',
    headlineEn: 'Marpo Ri Red Hill & Lhasa Valley',
    narrativeZh:
      '公元七世纪，吐蕃赞普松赞干布为迎娶文成公主与尺尊公主，在海拔三千七百米、雪山环抱的拉萨玛布日红山之巅初建九层红山宫堡，奠定了布达拉宫“依山垒砌、群楼重叠”的空间格局。',
    narrativeEn:
      'In the 7th century, Tibetan King Songtsen Gampo selected Marpo Ri (Red Hill)—a granite ridge rising above the 3,700 m Lhasa valley ringed by snow-capped peaks—for the earliest nine-story royal citadel.',
    elevationZh: '海拔 3,700 米 · 玛布日红山花岗岩峰脊与雪山环谷',
    elevationEn: 'Elevation 3,700 m · Marpo Ri Granite Ridge & Snow-Capped Valley',
    camera: { position: [-168, 56, 178], target: [0, 22, 8], fov: 39 },
  },
  {
    id: 'shol_fortress',
    step: 2.8,
    dateZh: '雪城 · 山脚宫城',
    dateEn: 'Shol Fortress',
    headlineZh: '雪城宫墙、角楼与拉萨白塔',
    headlineEn: 'Shol Precinct, Watchtowers & Stupas',
    narrativeZh:
      '红山南麓筑起绵延数百米的雪城夯石防御宫墙与四座收分角楼，拱卫南大门与旧衙署、印经院。门前广场与山脚矗立着须弥座覆钵式藏传白塔，构成世俗城池过渡到神圣天宫的第一重礼仪门户。',
    narrativeEn:
      'Fortified stone walls and tapered corner watchtowers enclose the Shol foothill precinct with its ceremonial South Gate and administrative quarters, flanked by white Chorten stupas marking the sacred threshold.',
    elevationZh: '雪城南墙 · 四座角楼 · 广场倒影水池与藏式白塔群',
    elevationEn: 'Shol Perimeter Wall · Corner Watchtowers · Reflecting Pool & White Stupas',
    camera: { position: [24, 18, 164], target: [0, 16, 48], fov: 38 },
  },
  {
    id: 'zigzag_stairs',
    step: 4.4,
    dateZh: '登宫天梯 · 之字石阶',
    dateEn: 'The Zig-Zag Ascent',
    headlineZh: '南崖之字形马道与夯石巨壁',
    headlineEn: 'Monumental Zig-Zag South Stairways',
    narrativeZh:
      '三段气势恢宏的之字形白墙石阶顺着红山南崖折转而上，墙体下厚上薄、向内收分约十度，顶部以深褐红边玛草与鎏金铜镜收边。迎风猎猎的五彩经幡牵引着朝圣者一步步攀向高空宫殿。',
    narrativeEn:
      'Three dramatic white-walled zig-zag stair ramps sweep diagonally across Red Hill’s southern cliffs. Thick battered masonry walls topped with crimson Bianma parapets and fluttering five-color prayer flags guide pilgrims skyward.',
    elevationZh: '三段折转石阶 · 10° 收分白墙 · 五彩经幡',
    elevationEn: 'Three Zig-Zag Flights · 10° Battered Walls · Five-Color Prayer Flags',
    camera: { position: [38, 28, 104], target: [-2, 22, 24], fov: 38 },
  },
  {
    id: 'white_palace_east',
    step: 6.0,
    dateZh: '1645 · 颇章嘎波',
    dateEn: '1645 · White Palace East',
    headlineZh: '白宫东翼、德阳厦与日光殿',
    headlineEn: 'White Palace East & Deyangsha Courtyard',
    narrativeZh:
      '清顺治二年（1645年），五世达赖重建白宫“颇章嘎波”，历时三年竣工。东翼以一千六百平方米的德阳厦广场为核心，簇拥着黄墙僧官学院、措钦夏东大殿与顶层东日光殿，洁白夯石墙面上点缀着密密层层的黑框梯形藏窗。',
    narrativeEn:
      'Rebuilt in 1645–1648 under the Fifth Dalai Lama, the eastern White Palace (Potrang Karpo) centers on the 1,600 m² Deyangsha ceremonial courtyard, yellow-ochre monastic college, Great East Hall, and rooftop Sunlight Hall.',
    elevationZh: '德阳厦广场 · 措钦夏东大殿 · 黑框梯形藏窗与香布窗幔',
    elevationEn: 'Deyangsha Courtyard · Great East Hall · Trapezoidal Tibetan Windows',
    camera: { position: [122, 46, 118], target: [34, 38, 6], fov: 37 },
  },
  {
    id: 'white_palace_west',
    step: 7.4,
    dateZh: '1648 · 白宫西翼',
    dateEn: '1648 · White Palace West',
    headlineZh: '白宫西翼、僧舍与北崖护墙',
    headlineEn: 'White Palace West Wing & Ramparts',
    narrativeZh:
      '白宫西翼顺山势层层叠落至药王山一侧，容纳数百间僧舍、藏经库与执事官邸，与北面陡峭的护崖高墙连为一体。整座白宫以牛奶、白灰与藏红花调浆年年泼洒粉刷，在高原烈日下熠熠生辉。',
    narrativeEn:
      'Cascading down Red Hill’s western flank toward Yaowangshan, the western White Palace houses monastic quarters, scripture vaults, and towering defensive buttresses freshly lime-washed each autumn to blaze in the plateau sun.',
    elevationZh: '西翼层叠宫楼 · 巨型收分护壁 · 全山环抱式堡垒布局',
    elevationEn: 'Cascading West Wing · Massive Retaining Buttresses · 360° Citadel Massing',
    camera: { position: [-136, 48, 92], target: [-36, 38, 2], fov: 37 },
  },
  {
    id: 'red_palace',
    step: 8.8,
    dateZh: '1690–1693 · 红宫',
    dateEn: '1690–1693 · Red Palace',
    headlineZh: '颇章玛波：赭红圣殿与边玛草女儿墙',
    headlineEn: 'Potrang Marpo: The Sacred Red Palace',
    narrativeZh:
      '公元1690年，第司桑结嘉措征调七千余名藏汉尼泊尔工匠，在红山最高巅增建赭红色的宗教核心——红宫“颇章玛波”。高耸入云的红墙围合着西大殿与历世达赖灵塔殿，墙顶深褐红边玛草饰带与鎏金铜镜威严庄重。',
    narrativeEn:
      'Constructed between 1690 and 1693 by over 7,000 Tibetan, Han, and Nepalese artisans, the soaring crimson-ochre Red Palace (Potrang Marpo) crowns the summit, housing the Great West Hall and gilded stupa tombs behind deep Bianma parapets.',
    elevationZh: '红宫十三层圣殿 · 边玛草鎏金铜镜饰带 · 巨幅经幢挂毯',
    elevationEn: '13-Story Red Sanctuary · Bianma Parapet & Copper Mirrors · South Banner',
    camera: { position: [-32, 62, 74], target: [-2, 54, 4], fov: 36 },
  },
  {
    id: 'golden_roofs',
    step: 9.8,
    dateZh: '1693 · 金顶落成',
    dateEn: '1693 · Golden Roofs',
    headlineZh: '七座汉藏合璧鎏金铜瓦金顶群',
    headlineEn: 'Seven Gilded Bronze Golden Roofs',
    narrativeZh:
      '红宫之巅巍然屹立七座汉式歇山飞檐与藏式宗教法器融为一体的鎏金铜瓦金顶，以五世达赖灵塔殿重檐大金顶为尊。正脊中央金鹿法轮端庄璀璨，屋角摩羯鱼与鎏金宝瓶在湛蓝天穹下放射万丈光芒。',
    narrativeEn:
      'Seven dazzling gilded bronze hip-and-gable roofs crown the Red Palace, blending Han swept eaves with Tibetan sacred iconography—centered on the Fifth Dalai Lama’s double-eave stupa roof crowned by a Dharma Wheel and twin golden deer.',
    elevationZh: '最高殿顶距山脚 117 米 · 七座鎏金铜瓦金顶 · 金鹿法轮与宝瓶',
    elevationEn: '117 m Above Valley · Seven Gilded Bronze Roofs · Dharma Wheel & Twin Deer',
    camera: { position: [44, 92, 52], target: [-2, 74, 2], fov: 34 },
  },
  {
    id: 'complete_1693',
    step: 10.0,
    dateZh: '世界屋脊 · 千年圣殿',
    dateEn: 'Roof of the World',
    headlineZh: '布达拉宫：雪域高原上的建筑史诗',
    headlineEn: 'Potala Palace: Citadel of the Himalayas',
    narrativeZh:
      '全宫东西长三百六十米、南北宽二百七十米、主楼十三层高逾百米，以白红金三色在湛蓝高原天空与雪山之间谱写出震撼心灵的立体交响。请自由环绕欣赏，或切换「高原晴空 / 红山晚照 / 圣殿星夜」感受雪域圣光。',
    narrativeEn:
      'Spanning 360 meters across Marpo Ri and soaring 13 stories above Lhasa, the Potala Palace composes an unforgettable symphony of white lime, sacred crimson, and blazing gold beneath the Himalayan sky. Orbit freely or switch plateau lighting moods.',
    elevationZh: '十三层宫堡 · 千余间宫室 · 1994 年列入世界文化遗产名录',
    elevationEn: '13 Stories · 1,000+ Chambers · UNESCO World Heritage Site (1994)',
    camera: POTALA_HERO_CAMERA,
  },
]);
