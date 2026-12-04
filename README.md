# 中国古建筑三维数字展馆

- **GitHub 仓库**：[Userwei0418/chinese-ancient-architecture-3d-museum](https://github.com/Userwei0418/chinese-ancient-architecture-3d-museum)
- **在线预览（GitHub Pages）**：`https://userwei0418.github.io/chinese-ancient-architecture-3d-museum/`（在仓库 `Settings → Pages → Source` 中选择 `GitHub Actions` 后自动生效）

基于 **Three.js + Vite** 构建的纯中文交互式中国古代建筑三维数字博物馆。全站采用 **100% 程序化几何建模与程序化 PBR 材质贴图**（零外部 `.glb` 模型依赖），支持 360° 自由环绕漫游、分阶段历史营建导览、建筑焦点视角切换以及昼/暮/夜三段式天光氛围。

## 已收录展厅（共九座）

| 展厅 | 历史纪年与地域 | 核心营造看点 | 路由入口 |
| :--- | :--- | :--- | :--- |
| **紫禁城（故宫）** | 1406–1420 · 北京 | 午门五凤楼、内金水桥、汉白玉三台须弥座、太和/中和/保和三大殿、九梁十八柱七十二脊角楼 | `/forbidden-city.html` |
| **天坛（祈年殿）** | 1420–1545 · 北京 | 三重蓝琉璃瓦攒尖圆顶、二十八楠木巨柱四时廿四节气柱网、三层汉白玉祈谷坛 | `/temple-of-heaven.html` |
| **应县木塔（佛宫寺释迦塔）** | 1056（辽清宁二年）· 山西应县 | 通高 67.31 米纯木结构楼阁式塔、“五明四暗”九层结构、五十四种斗拱、八角攒尖铁刹 | `/yingxian-pagoda.html` |
| **恒山悬空寺** | 491（北魏太和十五年）· 山西浑源 | 翠屏峰百米绝壁半插飞梁、铁杉木立柱、三官殿与纯阳宫栈道、三教殿凌空楼阁 | `/hanging-temple.html` |
| **布达拉宫** | 631 / 1645 · 西藏拉萨 | 玛布日红山地形、白宫之字形登宫石阶、红宫边玛草墙与八宝金幢、七座汉藏合璧鎏金铜瓦金顶 | `/potala-palace.html` |
| **武汉黄鹤楼** | 223 / 1985 · 湖北武汉 | 蛇山双层汉白玉须弥座、三楚一楼牌坊、元代胜像宝塔、黄鹤归来铜雕、千禧钟亭、五层六十翘角琉璃飞檐 | `/yellow-crane-tower.html` |
| **万里长城（居庸关与八达岭）** | 春秋战国至明代 · 北京燕山 | 元代汉白玉居庸云台、天下第一雄关重檐箭楼、半圆北瓮城与登城马道、好汉坡石阶障墙、戚继光空心敌台、五路烟墩连烽 | `/great-wall.html` |
| **福建土楼（永定承启楼与方圆聚落）** | 1709（清康熙四十八年）· 福建龙岩 | 四层三合土版筑夯墙、青石拱券大门、四层七十二间走马通廊、二三环书塾天街、燕尾脊世泽堂祖堂、方形世泽楼、古法竹木筒车 | `/fujian-tulou.html` |
| **苏州园林（拙政园）** | 1509（明正德四年）· 江苏苏州 | 远香堂四面长窗与卷棚歇山飞檐、小飞虹朱栏廊桥、香洲青石画舫与澄观楼、太湖石雪香云蔚六角亭、九曲桥荷池锦鲤、梧竹幽居圆洞月洞门 | `/suzhou-garden.html` |

## 交互特性

- **分阶段历史营建导览**：底部统一可收起控制栏内置时间轴滑轨，支持逐步回溯从山形勘舆、台基夯筑到木构重檐、琉璃宝顶的完整营造次序，也可一键自动播放。
- **建筑三维焦点视角**：完工阶段提供多组精选机位，一键平滑飞行聚焦斗拱、飞檐、牌坊、敌台与烽火台等核心构件。
- **三段式天光与夜景照明**：每个展厅均配备专属昼、暮、夜三套程序化天穹、PMREM 环境反射与宫灯/泛光灯照明氛围。
- **纯净观赏模式**：点击右上角纯净视角图标（或按 `H` 收起底部控制栏、`Esc` 退出全屏纯净模式），零遮挡欣赏三维古建。

## 本地运行与构建

### 环境要求

- Node.js `>= 20`（或 Bun `>= 1.1`）

### 启动开发服务器

```bash
npm install
npm run dev
```

启动后访问 `http://localhost:3000` 即可进入展馆。

### 类型检查与生产构建

```bash
npm run lint
npm run build
npm run preview
```

构建产物输出至 `dist/` 目录，已配置相对路径（`base: './'`）与 GitHub Pages 自动部署工作流（`.github/workflows/deploy-pages.yml`）。

## 目录结构

```text
├── index.html                  # 默认入口（紫禁城展厅）
├── forbidden-city.html         # 紫禁城三维展厅页面
├── temple-of-heaven.html       # 天坛三维展厅页面
├── yingxian-pagoda.html        # 应县木塔三维展厅页面
├── hanging-temple.html         # 恒山悬空寺三维展厅页面
├── potala-palace.html          # 拉萨布达拉宫三维展厅页面
├── yellow-crane-tower.html     # 武汉黄鹤楼三维展厅页面
├── great-wall.html             # 万里长城三维展厅页面
├── fujian-tulou.html           # 福建永定土楼三维展厅页面
├── suzhou-garden.html          # 苏州拙政园三维展厅页面
├── forbidden_city/             # 紫禁城几何营造、材质与导览模块
├── temple_of_heaven/           # 天坛几何营造、材质与导览模块
├── yingxian_pagoda/            # 应县木塔几何营造、材质与导览模块
├── hanging_temple/             # 悬空寺几何营造、材质与导览模块
├── potala_palace/              # 布达拉宫几何营造、材质与导览模块
├── yellow_crane_tower/         # 黄鹤楼几何营造、材质与导览模块
├── great_wall/                 # 万里长城几何营造、材质与导览模块
├── fujian_tulou/               # 福建土楼几何营造、材质与导览模块
├── suzhou_garden/              # 苏州拙政园几何营造、材质与导览模块
├── vendor/three/               # 内置 Three.js 核心与控制器模块
└── vite.config.ts              # 多页面（MPA）构建与路由别名配置
```

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
