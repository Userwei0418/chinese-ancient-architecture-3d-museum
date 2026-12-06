/**
 * Dengfeng Shaolin Temple & Pagoda Forest (`河南登封 · 嵩山少林寺常住院与少林塔林 · 中原流派`)
 * Pure-Chinese Curatorial Narrative, 7 Progressive Construction Stops & 5 Hero Camera Vantages
 */

export const SHAOLIN_HERO_CAMERA = {
  position: [36.0, 24.0, 62.0],
  target: [-4.0, 7.5, 4.0],
  fov: 40,
};

export const SHAOLIN_VANTAGES = [
  {
    id: 'panorama',
    label: '全寺全景',
    caption: '嵩山少室峰青嶂环抱，少溪石桥直抵山门，中轴七进禅院依山叠起，西麓千年塔林与金秋古银杏交相辉映。',
    position: [36.0, 24.0, 62.0],
    target: [-4.0, 7.5, 4.0],
    fov: 40,
  },
  {
    id: 'shanmen_gate',
    label: '康熙山门',
    caption: '近览少林寺三间歇山顶山门、康熙御笔「少林寺」贴金匾额、红墙琉璃影壁与东西「祖源谛本」石牌坊。',
    position: [9.5, 5.4, 52.5],
    target: [0, 4.8, 31.5],
    fov: 38,
  },
  {
    id: 'stele_corridor',
    label: '碑林银杏',
    caption: '穿行千年银杏古柏掩映的碑林甬道，两侧唐宋明清御碑林立、钟鼓二楼对峙，尽显禅宗祖庭千年文脉。',
    position: [13.5, 6.8, 25.5],
    target: [0, 4.6, 10.0],
    fov: 40,
  },
  {
    id: 'daxiong_hall',
    label: '大雄宝殿',
    caption: '仰视少林常住院核心大雄宝殿：高台须弥月台、重檐歇山黄绿琉璃剪边大顶、宋明斗栱与铜鼎香烟袅袅。',
    position: [18.5, 11.5, -2.5],
    target: [0, 9.2, -20.5],
    fov: 38,
  },
  {
    id: 'pagoda_forest',
    label: '少林塔林',
    caption: '漫步中国现存规模最大的古塔建筑群——少林塔林，细观唐宋金元明清四方、六角密檐与覆钵式高僧墓塔群落。',
    position: [-14.0, 11.5, 52.0],
    target: [-36.5, 5.2, 28.5],
    fov: 40,
  },
];

export const SHAOLIN_STOPS = [
  {
    id: 'songshan_landscape',
    step: 1,
    date: '北魏太和十九年 495 · 跋陀开山',
    headline: '中岳嵩山少室峰、少溪河与三孔石桥',
    narrative:
      '北魏孝文帝为印度高僧跋陀在嵩山少室山北麓茂林之中敕建少林寺。石英砂岩层叠的五乳峰屏立寺后，少溪清流绕寺前东去，青石三孔拱桥横跨溪面，奠定「深山藏古寺」的中原山水禅境。',
    elevation: '嵩山少室山北麓 · 少溪青石三孔拱桥 · 中原山水形胜',
    camera: {
      position: [28.0, 20.0, 74.0],
      target: [-4.0, 4.0, 26.0],
      fov: 42,
    },
  },
  {
    id: 'shanmen_archways',
    step: 2,
    date: '清雍正十三年 1735 · 御笔山门',
    headline: '少林寺山门、康熙金匾与东西石牌坊',
    narrative:
      '山门建于两米青石高台之上，面阔三间单檐歇山顶，覆中原青灰筒瓦与绿琉璃剪边，门额高悬清康熙帝御书「少林寺」黑漆金字巨匾。门前东西分立「祖源谛本」「嵩少禅林」四柱冲天石坊，气度森严。',
    elevation: '山门脊高 +10.2 m · 康熙御笔「少林寺」匾 · 东西石牌坊',
    camera: {
      position: [10.8, 6.2, 53.5],
      target: [0, 4.6, 32.0],
      fov: 38,
    },
  },
  {
    id: 'stele_bell_drum',
    step: 3,
    date: '唐武德至明清 · 碑林钟鼓',
    headline: '历代碑林神道与重檐钟楼、鼓楼',
    narrative:
      '步入山门，青石甬道两侧碑石如林，荟萃唐《太宗赐少林寺教碑》、元《息庵禅师道行碑》等历代名碑，龟趺螭首巍然矗立。东西两侧对峙两层重檐歇山钟楼与鼓楼，晨钟暮鼓回荡中岳山谷。',
    elevation: '少林碑林 14 通名碑 · 东西两层重檐钟鼓楼',
    camera: {
      position: [16.5, 9.2, 28.5],
      target: [0, 5.2, 12.0],
      fov: 40,
    },
  },
  {
    id: 'tianwang_cloisters',
    step: 4,
    date: '元明重修 · 护法中院',
    headline: '天王殿、红墙灰瓦配殿与禅堂回廊',
    narrative:
      '甬道尽头耸立红墙绿瓦、斗栱严整的天王殿，内奉弥勒与四大天王，气势凝重。东西厢房以中原水磨青砖、朱红柱廊与硬山青瓦屋面合围院落，构成谨严静谧的佛寺演武与禅修空间。',
    elevation: '天王殿面阔五间 · 东西禅堂廊庑合围院落',
    camera: {
      position: [-19.5, 11.2, 24.0],
      target: [0, 5.4, 3.5],
      fov: 39,
    },
  },
  {
    id: 'daxiong_sutra_hall',
    step: 5,
    date: '中原官式规制 · 禅宗正殿',
    headline: '大雄宝殿重檐歇山巨顶与后坡藏经阁',
    narrative:
      '常住院中轴制高点为大雄宝殿，屹立于双层青石须弥月台之上，面阔五间、重檐歇山顶覆深青琉璃瓦与黄绿剪边，檐下施中原宋明和玺彩画斗栱与雕花雀替；其后依山势再升一级，矗立法堂藏经阁。',
    elevation: '大雄宝殿正脊标高 +19.4 m · 藏经阁依山叠建',
    camera: {
      position: [20.5, 13.0, 2.0],
      target: [0, 9.6, -22.0],
      fov: 38,
    },
  },
  {
    id: 'pagoda_forest_west',
    step: 6,
    date: '唐贞元七年 791 至清嘉庆 · 千年塔林',
    headline: '少林塔林：历代高僧砖石墓塔群落',
    narrative:
      '常住院西侧山麓林间绵延着中国现存规模最大的古塔建筑群——少林塔林。此处汇集唐代方形单檐砖塔、宋金元六角与八角多级密檐砖塔、元代覆钵式喇嘛塔及明清石雕经幢塔，堪称一部立体中国古塔史。',
    elevation: '少林塔林 20 座代表性历代高僧砖石墓塔 · 世界文化遗产',
    camera: {
      position: [-12.0, 12.2, 53.0],
      target: [-36.5, 5.0, 28.0],
      fov: 40,
    },
  },
  {
    id: 'living_shaolin',
    step: 7,
    date: '世界文化遗产 · 禅武祖庭四时',
    headline: '千年古银杏、嵩山古柏与中岳四时禅境',
    narrative:
      '院内千年银杏满树金黄、嵩山古柏苍劲如盖，大雄宝殿月台铜鼎香烟轻袅，少溪清泉波光流转。可切换嵩山晨钟、中岳晴昼、古刹金杏与禅院星灯四时天光，静赏中原千年禅宗祖庭的庄严与空灵。',
    elevation: '495 始建 · 嵩山天地之中历史建筑群 · 世界文化遗产',
    camera: {
      position: [36.0, 24.0, 62.0],
      target: [-4.0, 7.5, 4.0],
      fov: 40,
    },
  },
];
