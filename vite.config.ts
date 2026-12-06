import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const rootDir = dirname(fileURLToPath(import.meta.url));

const WRAPPER_META_FILES = new Set([
  'package.json',
  'package-lock.json',
  'bun.lock',
  'bun.lockb',
  'tsconfig.json',
  'metadata.json',
  'vite.config.ts',
  'vite.config.mjs',
  'README.md',
  'LICENSE',
]);

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.aistudio',
  '.build-outputs',
  'public',
]);

function hoistImportmapsFirst(html: string): string {
  const importmapRe = /<script\b[^>]*\btype\s*=\s*['"]importmap['"][^>]*>[\s\S]*?<\/script>/gi;
  const blocks: string[] = [];
  const stripped = html.replace(importmapRe, (m) => {
    blocks.push(m);
    return '';
  });
  if (blocks.length === 0) return html;
  const headMatch = /<head\b[^>]*>/i.exec(stripped);
  if (!headMatch) {
    return blocks.join('\n') + '\n' + stripped;
  }
  const insertPos = headMatch.index + headMatch[0].length;
  return (
    stripped.slice(0, insertPos) +
    '\n  ' +
    blocks.join('\n  ') +
    stripped.slice(insertPos)
  );
}

function stripRawModulePreloadsForBuild(html: string): string {
  return html.replace(
    /\s*<link\b[^>]*\brel\s*=\s*['"]modulepreload['"][^>]*\bhref\s*=\s*['"]\.\/[^'"]+\.js['"][^>]*\/?>/gi,
    ''
  );
}

function staticAssetsAndImportmapPlugin(): Plugin {
  return {
    name: 'chinese-architecture-mpa-plugin',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url) {
          const [pathname, search] = req.url.split('?');
          if (pathname === '/forbidden-city' || pathname === '/forbidden-city/' || pathname === '/gugong' || pathname === '/gugong/') {
            req.url = `/forbidden-city.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/temple-of-heaven' || pathname === '/temple-of-heaven/' || pathname === '/tiantan' || pathname === '/tiantan/') {
            req.url = `/temple-of-heaven.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/yingxian-pagoda' || pathname === '/yingxian-pagoda/' || pathname === '/yingxian' || pathname === '/yingxian/' || pathname === '/muta' || pathname === '/muta/') {
            req.url = `/yingxian-pagoda.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/hanging-temple' || pathname === '/hanging-temple/' || pathname === '/xuankongsi' || pathname === '/xuankongsi/' || pathname === '/xuankong' || pathname === '/xuankong/') {
            req.url = `/hanging-temple.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/potala-palace' || pathname === '/potala-palace/' || pathname === '/potala' || pathname === '/potala/' || pathname === '/budalagong' || pathname === '/budalagong/') {
            req.url = `/potala-palace.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/yellow-crane-tower' || pathname === '/yellow-crane-tower/' || pathname === '/huanghelou' || pathname === '/huanghelou/') {
            req.url = `/yellow-crane-tower.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/great-wall' || pathname === '/great-wall/' || pathname === '/changcheng' || pathname === '/changcheng/') {
            req.url = `/great-wall.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/fujian-tulou' || pathname === '/fujian-tulou/' || pathname === '/tulou' || pathname === '/tulou/' || pathname === '/chengqilou' || pathname === '/chengqilou/') {
            req.url = `/fujian-tulou.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/suzhou-garden' || pathname === '/suzhou-garden/' || pathname === '/zhuozhengyuan' || pathname === '/zhuozhengyuan/' || pathname === '/suzhou' || pathname === '/suzhou/') {
            req.url = `/suzhou-garden.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/mogao-caves' || pathname === '/mogao-caves/' || pathname === '/mogao' || pathname === '/mogao/' || pathname === '/mogaoku' || pathname === '/mogaoku/') {
            req.url = `/mogao-caves.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/chengyang-bridge' || pathname === '/chengyang-bridge/' || pathname === '/wind-rain-bridge' || pathname === '/wind-rain-bridge/' || pathname === '/fengyuqiao' || pathname === '/fengyuqiao/') {
            req.url = `/chengyang-bridge.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/jinci-temple' || pathname === '/jinci-temple/' || pathname === '/jinci' || pathname === '/jinci/' || pathname === '/shengmudian' || pathname === '/shengmudian/') {
            req.url = `/jinci-temple.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/hongcun-village' || pathname === '/hongcun-village/' || pathname === '/hongcun' || pathname === '/hongcun/' || pathname === '/yuezhai' || pathname === '/yuezhai/') {
            req.url = `/hongcun-village.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/dujiangyan' || pathname === '/dujiangyan/' || pathname === '/erwangmiao' || pathname === '/erwangmiao/' || pathname === '/anlanqiao' || pathname === '/anlanqiao/') {
            req.url = `/dujiangyan.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/chenjiaci' || pathname === '/chenjiaci/' || pathname === '/chen-clan-academy' || pathname === '/chen-clan-academy/' || pathname === '/chenshishuyuan' || pathname === '/chenshishuyuan/' || pathname === '/lingnan' || pathname === '/lingnan/') {
            req.url = `/chenjiaci.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/tengwang-pavilion' || pathname === '/tengwang-pavilion/' || pathname === '/tengwangge' || pathname === '/tengwangge/' || pathname === '/tengwang' || pathname === '/tengwang/' || pathname === '/nanchang' || pathname === '/nanchang/') {
            req.url = `/tengwang-pavilion.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/dali-pagodas' || pathname === '/dali-pagodas/' || pathname === '/chongshengsi' || pathname === '/chongshengsi/' || pathname === '/santa' || pathname === '/santa/' || pathname === '/dali' || pathname === '/dali/') {
            req.url = `/dali-pagodas.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/yueyang-tower' || pathname === '/yueyang-tower/' || pathname === '/yueyanglou' || pathname === '/yueyanglou/' || pathname === '/yueyang' || pathname === '/yueyang/' || pathname === '/baling' || pathname === '/baling/') {
            req.url = `/yueyang-tower.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/giant-wild-goose-pagoda' || pathname === '/giant-wild-goose-pagoda/' || pathname === '/dayanta' || pathname === '/dayanta/' || pathname === '/dayan-pagoda' || pathname === '/dayan-pagoda/' || pathname === '/xian' || pathname === '/xian/') {
            req.url = `/giant-wild-goose-pagoda.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/qufu-confucius-temple' || pathname === '/qufu-confucius-temple/' || pathname === '/qufu' || pathname === '/qufu/' || pathname === '/kongmiao' || pathname === '/kongmiao/' || pathname === '/dachengdian' || pathname === '/dachengdian/') {
            req.url = `/qufu-confucius-temple.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/shenyang-palace' || pathname === '/shenyang-palace/' || pathname === '/shenyang' || pathname === '/shenyang/' || pathname === '/dazhengdian' || pathname === '/dazhengdian/' || pathname === '/shengjing' || pathname === '/shengjing/') {
            req.url = `/shenyang-palace.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/shaolin-temple' || pathname === '/shaolin-temple/' || pathname === '/shaolin' || pathname === '/shaolin/' || pathname === '/shaolinsi' || pathname === '/shaolinsi/' || pathname === '/songshan' || pathname === '/songshan/') {
            req.url = `/shaolin-temple.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/leifeng-pagoda' || pathname === '/leifeng-pagoda/' || pathname === '/leifengta' || pathname === '/leifengta/' || pathname === '/leifeng' || pathname === '/leifeng/' || pathname === '/xihu' || pathname === '/xihu/' || pathname === '/hangzhou' || pathname === '/hangzhou/') {
            req.url = `/leifeng-pagoda.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/emin-minaret' || pathname === '/emin-minaret/' || pathname === '/sugongta' || pathname === '/sugongta/' || pathname === '/eminta' || pathname === '/eminta/' || pathname === '/turpan' || pathname === '/turpan/') {
            req.url = `/emin-minaret.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/taer-monastery' || pathname === '/taer-monastery/' || pathname === '/taersi' || pathname === '/taersi/' || pathname === '/kumbum' || pathname === '/kumbum/' || pathname === '/dajinwadian' || pathname === '/dajinwadian/' || pathname === '/qinghai' || pathname === '/qinghai/') {
            req.url = `/taer-monastery.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/wudangzhao-monastery' || pathname === '/wudangzhao-monastery/' || pathname === '/wudang-monastery' || pathname === '/wudang-monastery/' || pathname === '/wudangzhao' || pathname === '/wudangzhao/' || pathname === '/guangjuesi' || pathname === '/guangjuesi/' || pathname === '/baotou' || pathname === '/baotou/' || pathname === '/neimenggu' || pathname === '/neimenggu/') {
            req.url = `/wudangzhao-monastery.html${search ? `?${search}` : ''}`;
          } else if (pathname === '/zhaozhou-bridge' || pathname === '/zhaozhou-bridge/' || pathname === '/zhaozhouqiao' || pathname === '/zhaozhouqiao/' || pathname === '/zhaozhou' || pathname === '/zhaozhou/' || pathname === '/anjiqiao' || pathname === '/anjiqiao/' || pathname === '/anjibridge' || pathname === '/anjibridge/') {
            req.url = `/zhaozhou-bridge.html${search ? `?${search}` : ''}`;
          }
        }
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html: string, ctx) {
        if (!ctx.server) {
          return stripRawModulePreloadsForBuild(html);
        }
        return hoistImportmapsFirst(html);
      },
    },
    closeBundle() {
      const outDir = resolve(rootDir, 'dist');
      const staticDirs = ['data', 'references', 'thumbnails'];
      for (const dirName of staticDirs) {
        const src = join(rootDir, dirName);
        if (existsSync(src) && statSync(src).isDirectory()) {
          const dest = join(outDir, dirName);
          mkdirSync(dirname(dest), { recursive: true });
          cpSync(src, dest, { recursive: true });
        }
      }
      for (const entry of readdirSync(rootDir)) {
        if (SKIP_DIRS.has(entry) || WRAPPER_META_FILES.has(entry) || entry.startsWith('.')) {
          continue;
        }
        const full = join(rootDir, entry);
        const st = statSync(full);
        if (st.isFile() && !entry.endsWith('.html') && !entry.endsWith('.ts') && !entry.endsWith('.js')) {
          const dest = join(outDir, relative(rootDir, full));
          if (!existsSync(dest)) {
            mkdirSync(dirname(dest), { recursive: true });
            cpSync(full, dest);
          }
        }
      }
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  base: './',
  plugins: [staticAssetsAndImportmapPlugin()],
  resolve: {
    alias: [
      { find: /^three$/, replacement: resolve(rootDir, 'vendor/three/three.module.js') },
      { find: /^three\/addons\/(.*)$/, replacement: `${resolve(rootDir, 'vendor/three/addons')}/$1` },
      { find: /^museum\/(.*)$/, replacement: `${rootDir}/$1` },
    ],
  },
  worker: {
    format: 'es',
  },
  optimizeDeps: {
    noDiscovery: true,
    include: [],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        forbiddenCity: resolve(rootDir, 'forbidden-city.html'),
        templeOfHeaven: resolve(rootDir, 'temple-of-heaven.html'),
        yingxianPagoda: resolve(rootDir, 'yingxian-pagoda.html'),
        hangingTemple: resolve(rootDir, 'hanging-temple.html'),
        potalaPalace: resolve(rootDir, 'potala-palace.html'),
        yellowCraneTower: resolve(rootDir, 'yellow-crane-tower.html'),
        greatWall: resolve(rootDir, 'great-wall.html'),
        fujianTulou: resolve(rootDir, 'fujian-tulou.html'),
        suzhouGarden: resolve(rootDir, 'suzhou-garden.html'),
        mogaoCaves: resolve(rootDir, 'mogao-caves.html'),
        chengyangBridge: resolve(rootDir, 'chengyang-bridge.html'),
        jinciTemple: resolve(rootDir, 'jinci-temple.html'),
        hongcunVillage: resolve(rootDir, 'hongcun-village.html'),
        dujiangyan: resolve(rootDir, 'dujiangyan.html'),
        chenjiaci: resolve(rootDir, 'chenjiaci.html'),
        tengwangPavilion: resolve(rootDir, 'tengwang-pavilion.html'),
        daliPagodas: resolve(rootDir, 'dali-pagodas.html'),
        yueyangTower: resolve(rootDir, 'yueyang-tower.html'),
        giantWildGoosePagoda: resolve(rootDir, 'giant-wild-goose-pagoda.html'),
        qufuConfuciusTemple: resolve(rootDir, 'qufu-confucius-temple.html'),
        shenyangPalace: resolve(rootDir, 'shenyang-palace.html'),
        shaolinTemple: resolve(rootDir, 'shaolin-temple.html'),
        leifengPagoda: resolve(rootDir, 'leifeng-pagoda.html'),
        eminMinaret: resolve(rootDir, 'emin-minaret.html'),
        taerMonastery: resolve(rootDir, 'taer-monastery.html'),
        wudangzhaoMonastery: resolve(rootDir, 'wudangzhao-monastery.html'),
        zhaozhouBridge: resolve(rootDir, 'zhaozhou-bridge.html'),
      },
    },
  },
});
