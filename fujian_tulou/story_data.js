/**
 * Fujian Tulou — Yongding "King of Tulou" Chengqilou & Shizelou Curatorial Story Data
 * (福建土楼 · 永定高头乡“土楼王”承启楼与方圆聚落历史导览与焦点机位)
 */

export const TULOU_HERO_CAMERA = {
  position: [56, 48, 86],
  target: [-6, 13.5, 2],
  fov: 44,
};

export const TULOU_VANTAGES = [
  {
    id: 'panorama',
    labelZh: '方圆聚落全景',
    captionZh: '远眺永定高头乡山谷：“土楼王”四环圆形承启楼与三层方形世泽楼方圆并峙，金丰溪、青石拱桥与层叠茶山环抱。',
    position: [56, 48, 86],
    target: [-6, 13.5, 2],
    fov: 44,
  },
  {
    id: 'concentric',
    labelZh: '四环同心俯瞰',
    captionZh: '凌空俯视“高四层，楼四圈，上上下下四百间；圆中圆，圈套圈”的同心圆环礼制空间与鹅卵石排水天街。',
    position: [2, 62, 34],
    target: [0, 10.5, 0],
    fov: 43,
  },
  {
    id: 'stone_gate',
    labelZh: '承启楼青石门',
    captionZh: '近观两米厚三合土夯墙正面唯一的青石拱券大门、铁皮包镶双扇防卫木门、“承启楼”石匾楹联与门前晒秋竹匾。',
    position: [8.5, 13.2, 46.5],
    target: [0, 12.2, 30.5],
    fov: 40,
  },
  {
    id: 'zoumalang',
    labelZh: '四层走马通廊',
    captionZh: '探入外环内院，仰视三十六榀杉木穿斗柱网挑出的四层环形走马通廊、七十二开间木隔扇与层层高悬的客家红灯笼。',
    position: [6.5, 24.8, 19.5],
    target: [-8, 15.8, -24],
    fov: 44,
  },
  {
    id: 'ancestral_hall',
    labelZh: '世泽堂燕尾脊',
    captionZh: '驻足八卦鹅卵石天井中央，细赏核心祖堂“世泽堂”石雕盘龙前柱、青铜三足香炉袅袅香烟与闽南双翘燕尾正脊。',
    position: [3.8, 13.8, 8.2],
    target: [0, 11.4, -1.2],
    fov: 42,
  },
  {
    id: 'twin_wells',
    labelZh: '八卦日月双井',
    captionZh: '俯看中心天井左右对称的“日月双井（阴阳古井）”与十六道放射纹鹅卵石铺地，体现客家宗族饮水思源的营造智慧。',
    position: [-5.8, 16.5, 8.0],
    target: [0.8, 8.6, 2.8],
    fov: 42,
  },
  {
    id: 'square_tulou',
    labelZh: '世泽方楼并峙',
    captionZh: '侧观与承启楼毗邻而立的三层方形夯土巨堡“世泽楼”，一圆一方演绎中国传统“天圆地方、方圆相生”的聚落哲学。',
    position: [-28, 26, 24],
    target: [-60, 14.5, -14],
    fov: 43,
  },
  {
    id: 'waterwheel_bridge',
    labelZh: '溪桥古法筒车',
    captionZh: '临金丰溪畔近观单孔青石石拱桥与昼夜随清波徐徐旋转的客家古法竹木筒车（水车），引溪水灌溉山麓梯田。',
    position: [-4, 19.5, 76],
    target: [-4, 9.2, 54.5],
    fov: 42,
  },
];

export const TULOU_STOPS = [
  {
    step: 1.0,
    dateZh: '清康熙年间 · 相地立基',
    headlineZh: '闽西溪谷、高山茶垄与千年风水古榕',
    narrativeZh:
      '永定高头乡群山叠翠，金丰溪自楼前蜿蜒东流。江氏族人依“背山面水、藏风聚气”之法择定溪北开阔平坝，四周层叠茶山梯田与村口古榕翠竹共构天然屏障。',
    elevationZh: '金丰溪清波 · 层叠茶山梯田 · 风水古榕翠竹',
    camera: { position: [64, 48, 92], target: [-6, 11, 4], fov: 45 },
  },
  {
    step: 2.0,
    dateZh: '康熙四十八年 · 溪石夯墙',
    headlineZh: '溪石固基、三合土版筑巨墙与青石券门',
    narrativeZh:
      '取溪中大卵石深砌墙基以绝山洪潮气；其上以闽西红壤混石灰、河砂及红糖糯米汁配制“三合土”，逐层版筑夯实成底厚近两米、向上微收分的四层防卫圆墙，唯南辟青石拱券大门。',
    elevationZh: '溪石大卵石墙基 · 版筑收分夯土墙 · 承启楼青石券门',
    camera: { position: [32, 24, 66], target: [0, 13.5, 18], fov: 42 },
  },
  {
    step: 3.0,
    dateZh: '内木穿斗 · 七十二开间',
    headlineZh: '外土内木、四层走马通廊与四部木梯',
    narrativeZh:
      '夯土外墙内侧植三十六榀杉木穿斗柱架，挑出四层环形“走马通廊”。全环均分七十二开间：一层灶间膳厅、二层储粮谷仓、三四层族人卧房，东西南北分设四部木梯上下贯通。',
    elevationZh: '三十六榀杉木穿斗 · 四层环形走马廊 · 七十二开间木隔扇',
    camera: { position: [18, 38, 44], target: [0, 14.5, -12], fov: 44 },
  },
  {
    step: 4.0,
    dateZh: '飞檐覆瓦 · 防雨护墙',
    headlineZh: '巨环双坡小青瓦圆顶与外挑飞椽撑拱',
    narrativeZh:
      '夯土最忌雨水直冲，工匠于墙顶架设七十二攒挑檐斜撑与飞椽，铺筑外挑逾三米的巨型双坡阴阳小青瓦圆环屋顶，“大出檐”如巨伞覆护三百年夯土不朽。',
    elevationZh: '双坡阴阳小青瓦圆顶 · 七十二攒挑檐撑拱 · 青砖圆环正脊',
    camera: { position: [44, 34, 58], target: [0, 19.5, 0], fov: 43 },
  },
  {
    step: 5.0,
    dateZh: '圆中套圆 · 二三环内楼',
    headlineZh: '二环两层书塾、三环议事斋与鹅卵石天街',
    narrativeZh:
      '外环之内次第营建两层高的第二环（族学书塾与宾客居室）及单层的第三环（宗族议事与藏书斋），环间留设采光通风的鹅卵石环形天街，并沿滴水线砌筑石质环形明沟排水。',
    elevationZh: '二环两层环楼 · 三环单层环屋 · 环形滴水明沟天街',
    camera: { position: [0, 46, 42], target: [0, 12.0, -2], fov: 44 },
  },
  {
    step: 6.0,
    dateZh: '宗族核心 · 礼制中枢',
    headlineZh: '八卦鹅卵石天井、日月双井与燕尾脊世泽堂',
    narrativeZh:
      '四环圆心乃全楼礼制灵魂——核心祖堂“世泽堂（观音厅）”，前立石雕盘龙柱、悬黑底金字匾、屋脊高翘闽南燕尾双脊；堂前八卦放射纹鹅卵石天井对称凿“日月双井”，香火绵延。',
    elevationZh: '世泽堂燕尾脊祖堂 · 日月阴阳双井 · 八卦放射纹天井',
    camera: { position: [4, 27.5, 20.5], target: [0, 10.8, -0.5], fov: 43 },
  },
  {
    step: 7.0,
    dateZh: '方圆相生 · 聚落水利',
    headlineZh: '世泽方楼并峙、金丰溪石拱桥与古法筒车',
    narrativeZh:
      '承启楼西侧并峙三层方形夯土巨堡“世泽楼”，两楼相距咫尺、一圆一方，凝练“天圆地方”之营造哲思；南侧金丰溪横跨单孔青石拱桥，溪畔竹木筒车借水力日夜提水灌田。',
    elevationZh: '三层方形世泽楼 · 金丰溪单孔石拱桥 · 旋转竹木筒车',
    camera: { position: [-26, 36, 86], target: [-26, 12.5, 4], fov: 45 },
  },
  {
    step: 10.0,
    dateZh: '1709 / 2008 · 世界文化遗产',
    headlineZh: '万家红灯：永定“土楼王”四百间宗族奇观',
    narrativeZh:
      '历三代江氏族人呕心营建，承启楼于康熙四十八年（1709）告竣，鼎盛时聚居八十余户六百余人，2008年列入世界文化遗产。切换暮色或红灯夜景，尽览四环走马廊灯火辉煌的客家盛景。',
    elevationZh: '高四层楼四圈四百间 · 门前竹匾晒秋 · 四环红灯夜景',
    camera: { position: [56, 48, 86], target: [-6, 13.5, 2], fov: 44 },
  },
];
