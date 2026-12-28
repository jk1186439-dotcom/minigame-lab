// 回归：history 遮蔽导致点击游戏抛错、结算 prev/better 作用域错误
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fail = 0;
const check = (name, ok) => { console.log((ok ? 'PASS' : 'FAIL') + ' | ' + name); if (!ok) fail++; };
check('无裸 history.replaceState（遮蔽 window.history）', !/(^|[^.\w])history\.replaceState/.test(html));
check('openGame/closeGame 使用 window.history.replaceState', (html.match(/window\.history\.replaceState/g) || []).length >= 2);
check('ctx.end prev/better 块外声明', /let rankNote='';let prev=null,better=false;/.test(html));
const games = JSON.parse(fs.readFileSync(new URL('../games.json', import.meta.url), 'utf8'));
check('games.json 60 款', games.length === 60);
check('module/cover/entry 均为相对路径', games.every(g => !g.module.startsWith('/') && !g.cover.startsWith('/') && !g.entry.startsWith('/')));
check('60 模块文件存在', games.every(g => fs.existsSync(new URL('../' + g.module, import.meta.url))));
check('60 SEO 入口存在', games.every(g => fs.existsSync(new URL('../' + g.entry + 'index.html', import.meta.url))));
check('60 封面存在', games.every(g => fs.existsSync(new URL('../' + g.cover, import.meta.url))));
console.log(fail ? fail + ' FAIL' : 'ALL PASS');
process.exit(fail ? 1 : 0);
