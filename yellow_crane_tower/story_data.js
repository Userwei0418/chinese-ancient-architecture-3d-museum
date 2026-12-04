/**
 * Yellow Crane Tower (武汉黄鹤楼 · 三国黄武二年 223 / 1985 重建)
 * Pure-Chinese Curatorial Narrative, 8 Chronological Construction Stops & 6 Architectural Vantages
 */

export const TOWER_HERO_CAMERA = {
  position: [-58, 42, 112],
  target: [0, 34, 6],
  fov: 38,
};

export const TOWER_VANTAGES = [
  {
    id: 'panorama',
    labelZh: '蛇山全景',
    captionZh: '自长江南岸仰望蛇山之巅，汉白玉双层须弥座、牌坊、黄鹤铜雕、胜像宝塔与五层六十翘角主楼尽收眼底。',
    position: [-58, 42, 112],
    target: [0, 34, 6],
    fov: 38,
  },
  {
    id: 'flying_eaves',
    labelZh: '六十飞檐',
    captionZh: '黄鹤楼最具辨识度的江南建筑奇观：五层四面抱厦层层叠起，六十只琉璃黄瓦飞檐凌空高翘，恰似黄鹤展翅欲飞。',
    position: [34, 54, 44],
    target: [0, 44, 0],
    fov: 36,
  },
  {
    id: 'yangtze_view',
    labelZh: '长江烟波',
    captionZh: '自蛇山高处凭栏远眺，“晴川历历汉阳树，芳草萋萋鹦鹉洲”，浩荡万里长江与江面孤帆在眼底缓缓铺展。',
    position: [-26, 62, -46],
    target: [0, 26, 55],
    fov: 40,
  },
  {
    id: 'archway_stupa',
    labelZh: '牌坊胜像塔',
    captionZh: '漫步前庭广场，“三楚一楼”牌坊巍然迎客，西侧元代遗珍胜像宝塔以藏式覆钵白塔身见证六百余年沧桑。',
    position: [-46, 20, 82],
    target: [-10, 15, 48],
    fov: 38,
  },
  {
    id: 'bronze_crane',
    labelZh: '黄鹤归来',
    captionZh: '广场中央《黄鹤归来》鎏金铜雕，以龟蛇磐石象征武汉三镇“龟蛇锁大江”，双鹤振翅向天呼应千年诗意传说。',
    position: [18, 16, 66],
    target: [0, 12.5, 48],
    fov: 36,
  },
  {
    id: 'aerial_jiangnan',
    labelZh: '江南高空鸟瞰',
    captionZh: '高空俯瞰蛇山园林格局：主楼十字歇山攒尖顶居中统领，千禧吉祥钟亭与白墙黛瓦游廊依山势错落拱卫。',
    position: [82, 88, 92],
    target: [2, 24, 14],
    fov: 40,
  },
];

export const TOWER_STOPS = [
  {
    id: 'snake_hill_yangtze',
    step: 0.8,
    dateZh: '三国黄武二年 · 223',
    headlineZh: '蛇山矶头与大江天险',
    narrativeZh:
      '公元二二三年，东吴孙权于武昌蛇山黄鹄矶头修筑军事瞭望楼，俯瞰万里长江与汉阳龟山，“龟蛇锁大江”的雄奇地势由此奠定江南第一名楼的千年坐标。',
    elevationZh: '武昌蛇山高地 · 临万里长江 · 对望汉阳龟山',
    camera: { position: [-72, 40, 126], target: [0, 12, 28], fov: 40 },
  },
  {
    id: 'terrace_archway',
    step: 2.6,
    dateZh: '汉白玉台基 · 牌坊',
    headlineZh: '双层须弥座与三楚一楼',
    narrativeZh:
      '依蛇山山脊整修出双层汉白玉须弥座台基，由滨江石堤拾级而上，穿过三间四柱琉璃重檐的“三楚一楼”牌坊与丹陛石阶，礼制轴线层层抬升直达山巅。',
    elevationZh: '双层汉白玉台基 · 三段登山石阶 · 三楚一楼牌坊',
    camera: { position: [-42, 28, 92], target: [0, 14, 34], fov: 38 },
  },
  {
    id: 'stupa_cranes_bell',
    step: 4.2,
    dateZh: '元代遗珍 · 园林盛景',
    headlineZh: '胜像宝塔、黄鹤铜雕与钟亭',
    narrativeZh:
      '前庭矗立《黄鹤归来》鎏金铜雕，西侧保留始建于元至正三年（1343）的汉藏合璧白塔“胜像宝塔”，东岭则建六角重檐千禧吉祥钟亭，古今文脉交相辉映。',
    elevationZh: '元代胜像宝塔 · 龟蛇双鹤铜雕 · 六角千禧钟亭',
    camera: { position: [-54, 24, 78], target: [-4, 15, 36], fov: 38 },
  },
  {
    id: 'lower_stories',
    step: 5.8,
    dateZh: '七十二柱 · 重檐初起',
    headlineZh: '朱红廊柱、苏式彩画与雕花隔扇',
    narrativeZh:
      '主楼以七十二根朱红大柱撑起轩敞回廊，配汉白玉覆盆柱础、镂空雕花隔扇门窗、青绿金彩苏式额枋与立体斗拱群，首层正檐高悬“黄鹤楼”鎏金巨匾。',
    elevationZh: '一至二层主体 · 朱红回廊 · 立体斗拱与苏式彩画',
    camera: { position: [38, 30, 52], target: [0, 26, 2], fov: 37 },
  },
  {
    id: 'upper_stories',
    step: 7.4,
    dateZh: '六十翘角 · 层叠飞翼',
    headlineZh: '五层收分与四面抱厦飞檐',
    narrativeZh:
      '自一层至五层逐级内收，每层皆于正方主殿四面出挑歇山抱厦，使整座名楼在五个外观楼层间汇聚出六十只凌空高翘的琉璃黄瓦飞檐，轻盈宛若仙鹤展翼。',
    elevationZh: '三至五层飞檐群 · 四面抱厦 · 六十只琉璃翘角',
    camera: { position: [-38, 48, 52], target: [0, 42, 0], fov: 37 },
  },
  {
    id: 'crown_spire',
    step: 8.8,
    dateZh: '攒尖宝顶 · 通高五十一米',
    headlineZh: '鎏金葫芦宝顶与琉璃华盖',
    narrativeZh:
      '顶层覆以宏伟的攒尖鎏金琉璃大顶，四条垂脊高昂卷翘并垂挂铜风铎，正顶托起高逾七米的鎏金铜葫芦宝顶，在晴空与落日下折射出璀璨夺目的楚天金辉。',
    elevationZh: '楼高 51.4 米 · 顶层攒尖大顶 · 鎏金葫芦宝顶',
    camera: { position: [28, 66, 36], target: [0, 58, 0], fov: 35 },
  },
  {
    id: 'corridors_boats',
    step: 9.8,
    dateZh: '江南园林 · 孤帆远影',
    headlineZh: '白墙黛瓦游廊与长江孤帆',
    narrativeZh:
      '主楼两翼延展白墙黛瓦的江南园林游廊与宫灯石柱，山下大江之上点点木帆顺流缓行，再现李白笔下“孤帆远影碧空尽，唯见长江天际流”的壮阔诗境。',
    elevationZh: '白墙黛瓦游廊 · 滨江石灯笼 · 万里长江帆影',
    camera: { position: [56, 34, 86], target: [0, 22, 34], fov: 40 },
  },
  {
    id: 'complete_tower',
    step: 10.0,
    dateZh: '天下江山第一楼 · 全景',
    headlineZh: '黄鹤楼：江南三大名楼之首',
    narrativeZh:
      '历经唐宋元明清屡毁屡建，一九八五年于蛇山之巅重现盛唐气象与清代同治楼神韵。请自由环绕欣赏，或切换「晴川历历 / 烟波晚照 / 江城灯火」感受大江名楼的四季光影。',
    elevationZh: '五层九重 · 七十二柱 · 六十翘角 · 江南第一名楼',
    camera: TOWER_HERO_CAMERA,
  },
];
