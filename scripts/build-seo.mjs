import fs from 'node:fs';import path from 'node:path';
const root=path.join(import.meta.dirname,'..');
const games=JSON.parse(fs.readFileSync(path.join(root,'games.json'),'utf8'));
const req=['id','slug','title','shortTitle','description','seoDescription','tags','category','difficulty','controls','cover','module','entry','isNew','addedAt','estimatedPlaySeconds'];
const seen=new Set();
for(const g of games){for(const k of req)if(g[k]===undefined||g[k]==='')throw new Error(`games.json ${g.slug||'?'} 缺字段 ${k}`);
 if(seen.has(g.slug))throw new Error('slug 重复 '+g.slug);seen.add(g.slug);
 if(!/^[a-z0-9-]+$/.test(g.slug))throw new Error('slug 不合法 '+g.slug);}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const SITE='https://jk1186439-dotcom.github.io/minigame-lab/';
for(const g of games){
 const dir=path.join(root,'games',g.slug);fs.mkdirSync(dir,{recursive:true});
 const url=SITE+'games/'+g.slug+'/';
 const ld={"@context":"https://schema.org","@type":"SoftwareApplication","name":g.title,"applicationCategory":"GameApplication","operatingSystem":"Web","url":url,"description":g.seoDescription,"offers":{"@type":"Offer","price":"0","priceCurrency":"CNY"}};
 fs.writeFileSync(path.join(dir,'index.html'),`<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(g.title)} - 在线免费玩 | Minigame Lab</title>
<meta name="description" content="${esc(g.seoDescription)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(g.title)} - 在线免费玩 | Minigame Lab">
<meta property="og:description" content="${esc(g.seoDescription)}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${g.cover}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:linear-gradient(160deg,#eef6ff,#dbeafe,#c7e0ff);color:#0b2447;margin:0;padding:32px 18px}main{max-width:560px;margin:auto;background:rgba(255,255,255,.65);border:1px solid rgba(30,80,160,.18);border-radius:20px;padding:28px}img{width:100%;border-radius:14px}a.btn{display:inline-block;min-height:48px;line-height:48px;padding:0 26px;border-radius:999px;background:#0284c7;color:#fff;text-decoration:none;font-weight:700}a:focus-visible{outline:3px solid #0284c7;outline-offset:2px}</style>
</head><body><main>
<img src="../../${g.cover}" alt="${esc(g.title)}封面" width="320" height="200">
<h1>${esc(g.title)}</h1><p>${esc(g.description)}</p>
<p><b>操作方式：</b>${esc(g.how||g.controls.join(' / '))}</p>
<p><a class="btn" href="../../?game=${g.slug}">开始游戏</a></p>
<p><a href="../../">返回小游戏工坊全部 60 款</a></p>
</main></body></html>\n`);
}
const urls=[SITE,...games.map(g=>SITE+'games/'+g.slug+'/')];
fs.writeFileSync(path.join(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
console.log('SEO built:',games.length,'entries + sitemap + robots');
