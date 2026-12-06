/**
 * Shenyang Imperial Palace — Dazheng Hall & Ten Princes Pavilions
 * (`辽宁沈阳 · 沈阳故宫大政殿与十王亭 · 关东满汉合璧营造`)
 * Pure-Chinese Curatorial Narrative, 7 Progressive Construction Stops & 5 Hero Camera Vantages
 */

export const SHENYANG_HERO_CAMERA = {
  position: [34.5, 22.5, 58.0],
  target: [0, 8.2, 6.5],
  fov: 40,
};

export const SHENYANG_VANTAGES = [
  {
    id: 'panorama',
    label: '全景',
    caption: '八字雁行十王亭夹道北望大政殿八角重檐攒尖顶，背后凤凰楼凌空高峙，尽展盛京八旗帐殿军政格局。',
    position: [34.5, 22.5, 58.0],
    target: [0, 8.2, 6.5],
    fov: 40,
  },
  {
    id: 'dazheng_dragon',
    label: '金龙盘柱',
    caption: '近览大政殿南面正门两侧两尊高浮雕木雕金漆盘龙柱、游龙丹陛与敞开格扇门内的八角金龙宝座。',
    position: [7.8, 5.8, 6.2],
    target: [0, 5.6, -12.0],
    fov: 38,
  },
  {
    id: 'octagonal_roof',
    label: '黄瓦绿剪边',
    caption: '仰视沈阳故宫独创的黄琉璃瓦绿剪边八角重檐攒尖顶、八面垂脊琉璃盘龙与八条鎏金铁索拉结火焰宝顶。',
    position: [-17.5, 16.2, 5.5],
    target: [0, 14.5, -12.0],
    fov: 38,
  },
  {
    id: 'ten_pavilions',
    label: '十王亭八旗',
    caption: '俯瞰左右翼王亭与正黄、镶黄等八旗亭雁行陈列，八色旗帜迎风猎猎，再现清初八旗议政大典。',
    position: [-2.0, 15.5, 62.5],
    target: [0, 6.2, 16.0],
    fov: 42,
  },
  {
    id: 'phoenix_tower',
    label: '凤凰楼',
    caption: '远眺高台三层歇山顶凤凰楼（昔日盛京第一高楼「紫气东来」）与大政殿、红墙琉璃影壁同框。',
    position: [28.0, 20.0, -4.0],
    target: [-16.0, 14.2, -38.0],
    fov: 40,
  },
];

export const SHENYANG_STOPS = [
  {
    id: 'grounds_wall',
    step: 1,
    date: '后金天命十年 1625 · 迁都沈阳',
    headline: '盛京皇城东路广场与琉璃照壁',
    narrative:
      '天命十年（1625年），努尔哈赤定都沈阳（后称盛京），择址皇城东路营建八旗大政广场。青石铺墁御道贯通南北，朱红宫墙覆以黄琉璃瓦绿剪边墙顶，南端矗立绿黄琉璃盘龙照壁，奠定满洲营帐化作砖木宫城的壮阔基址。',
    elevation: '盛京皇城东路广场 · 南北轴线 96 m · 黄瓦绿剪边宫墙',
    camera: {
      position: [26.0, 19.0, 66.0],
      target: [0, 3.0, 16.0],
      fov: 42,
    },
  },
  {
    id: 'octagonal_terrace',
    step: 2,
    date: '天命十年 1625 · 须弥基座',
    headline: '八角汉白玉须弥高台与游龙丹陛',
    narrative:
      '大政殿拔起于高大规整的八角形双层汉白玉须弥座高台之上，四周环绕万字纹石栏板与莲花望柱，八角转折处伸出石雕螭首吐水。南面正阶中央嵌刻整块高浮雕云龙戏珠御路丹陛，尽显大汗登基受朝之威仪。',
    elevation: '八角须弥高台标高 +1.85 m · 游龙御路丹陛',
    camera: {
      position: [14.5, 9.2, 11.5],
      target: [0, 2.2, -12.0],
      fov: 39,
    },
  },
  {
    id: 'dazheng_hall_body',
    step: 3,
    date: '天命十年 1625 · 八角殿身',
    headline: '八角十六柱回廊与殿前二金龙盘柱',
    narrative:
      '大政殿脱胎于满蒙游牧大汗八角穹庐帐殿，以十六根朱漆回廊巨柱合围八角殿身。南门两侧独创两根高浮雕木雕金漆盘龙柱，双龙矫首戏珠、鳞甲生辉；朱红三交六椀格扇门洞开，内设八角金龙宝座与五扇金漆屏风。',
    elevation: '八角对径 19.6 m · 殿前木雕金漆双龙盘柱',
    camera: {
      position: [8.4, 6.0, 6.8],
      target: [0, 5.4, -12.0],
      fov: 38,
    },
  },
  {
    id: 'glazed_octagonal_roof',
    step: 4,
    date: '清初独创法式 · 满汉蒙合璧',
    headline: '黄琉璃瓦绿剪边重檐攒尖顶与盘龙垂脊',
    narrative:
      '大政殿覆以独步关东的「黄琉璃瓦绿剪边」八角重檐攒尖巨顶，檐下施金龙和玺彩画斗栱。八条上檐垂脊上琉璃彩釉游龙昂首盘旋、仙人走兽列队飞翘，顶巅高耸鎏金火焰宝瓶摩尼宝顶，并以八条鎏金铁索拉结八角翼檐。',
    elevation: '大政殿宝顶标高 +21.8 m · 满汉双文「大政殿」九龙匾',
    camera: {
      position: [-18.0, 16.5, 6.0],
      target: [0, 13.8, -12.0],
      fov: 38,
    },
  },
  {
    id: 'ten_princes_pavilions',
    step: 5,
    date: '天命至崇德 · 八旗军政制度',
    headline: '十王亭八字雁行阵与八旗猎猎旌旗',
    narrative:
      '广场东西两侧呈「八字雁行」列置十王亭：北首左右翼王亭覆黄瓦绿剪边琉璃顶，其南依次排布正黄、正白、正红、正蓝与镶黄、镶白、镶红、镶蓝八旗亭。十亭如行军帐幕拱卫大政殿，是清初八旗贝勒合议军政的建筑绝响。',
    elevation: '左右翼王亭 + 八旗亭（共十座） · 八色满洲八旗军旗',
    camera: {
      position: [2.0, 17.0, 65.0],
      target: [0, 6.0, 16.0],
      fov: 42,
    },
  },
  {
    id: 'phoenix_tower_archways',
    step: 6,
    date: '清崇德元年 1636 · 盛京中路',
    headline: '凤凰楼高台三层巨阁与文德武功牌楼',
    narrative:
      '大政殿西北侧红墙之外，崇德年间筑起高达二十余米的青砖高台与三层重檐歇山顶凤凰楼，曾为盛京全城最高建筑，乾隆御题「紫气东来」；广场南端立文德、武功重檐彩画牌楼，与东路十王亭遥相呼应。',
    elevation: '凤凰楼高台总高 +26.4 m · 昔日盛京第一高楼',
    camera: {
      position: [26.5, 19.5, 4.0],
      target: [-14.0, 13.5, -36.0],
      fov: 40,
    },
  },
  {
    id: 'living_shengjing',
    step: 7,
    date: '清康乾东巡 · 关东帝王祖脉',
    headline: '鎏金太平缸、关东古松杏花与盛京四时',
    narrative:
      '殿阶两侧安设防患防火的鎏金太平大铜缸、镇殿铜狮与铜鼎香炉，青石树池间关东古柏苍翠如云、春杏绽放红萼白花。可切换晴昼、盛京金秋、关东瑞雪与皇城华灯四时天光，静赏世界文化遗产沈阳故宫的永恒气象。',
    elevation: '1625 始建 · 满汉蒙建筑艺术巅峰 · 世界文化遗产',
    camera: {
      position: [34.5, 22.5, 58.0],
      target: [0, 8.2, 6.5],
      fov: 40,
    },
  },
];
