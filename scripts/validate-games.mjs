import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';
const root=path.join(import.meta.dirname,'..');
const games=JSON.parse(fs.readFileSync(path.join(root,'games.json'),'utf8'));
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' | '+m);if(!c)fail++;};
ok(games.length===60,'games.json 60 款');
ok(new Set(games.map(g=>g.slug)).size===60,'slug 唯一');
const titles=new Set(),descs=new Set(),canons=new Set();
for(const g of games){
 for(const f of ['index.js','index.html','meta.json','style.css'])
   if(!fs.existsSync(path.join(root,'games',g.slug,f))){ok(false,g.slug+' 缺 '+f);}
 if(!fs.existsSync(path.join(root,g.cover)))ok(false,g.slug+' 缺封面');
 else if(fs.statSync(path.join(root,g.cover)).size>40960)ok(false,g.slug+' 封面>40KB');
 const mod=fs.readFileSync(path.join(root,g.module));
 if(zlib.gzipSync(mod).length>81920)ok(false,g.slug+' 模块>80KB gzip');
 const entry=fs.readFileSync(path.join(root,'games',g.slug,'index.html'),'utf8');
 titles.add((entry.match(/<title>(.*?)<\/title>/)||[])[1]);
 descs.add((entry.match(/name="description" content="(.*?)"/)||[])[1]);
 canons.add((entry.match(/rel="canonical" href="(.*?)"/)||[])[1]);
}
ok(titles.size===60,'入口 title 唯一 60');
ok(descs.size===60,'入口 description 唯一 60');
ok(canons.size===60,'入口 canonical 唯一 60');
const shell=['index.html','styles/tokens.css','styles/shell.css','styles/game-common.css','games.json','shared/storage.js','shared/feedback.js','shared/a11y.js','shared/motion.js','shared/game-loader.js'];
const gz=shell.reduce((s,f)=>s+zlib.gzipSync(fs.readFileSync(path.join(root,f))).length,0);
console.log('首屏 gzip 字节:',gz);
ok(gz<=153600,'首屏 ≤150KB gzip');
const sm=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
ok((sm.match(/<url>/g)||[]).length===61,'sitemap 61 URL');
console.log(fail?fail+' FAIL':'ALL PASS');process.exit(fail?1:0);
