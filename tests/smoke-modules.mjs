import fs from 'node:fs';import path from 'node:path';
const root=path.join(import.meta.dirname,'..');
const games=JSON.parse(fs.readFileSync(path.join(root,'games.json'),'utf8'));
// minimal DOM stub
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.style={setProperty(){}};this.dataset={};
  this.classList={add(){},remove(){},toggle(){},contains:()=>false};
  this.clientWidth=360;this.clientHeight=420;this.offsetWidth=86;this.textContent='';this._html='';}
 set innerHTML(v){this._html=v;if(v==='')this.children=[];}get innerHTML(){return this._html;}
 appendChild(c){this.children.push(c);c.parentElement=this;return c;}
 append(...cs){cs.forEach(c=>this.appendChild(c));}
 remove(){}
 addEventListener(){}removeEventListener(){}
 setAttribute(){}getAttribute(){return null;}
 querySelector(){return new El('div');}querySelectorAll(){return[];}
 getBoundingClientRect(){return{left:0,top:0,width:360,height:420,right:360,bottom:420};}
 setPointerCapture(){}
 getContext(){return new Proxy({canvas:this},{get:(t,k)=>k in t?t[k]:(()=>({addColorStop(){}})),set:()=>true});}
 focus(){}click(){}
}
globalThis.document={createElement:t=>new El(t),querySelector:()=>new El('div'),querySelectorAll:()=>[],
 addEventListener(){},removeEventListener(){},body:new El('body'),documentElement:new El('html')};
globalThis.window=globalThis;Object.defineProperty(globalThis,'navigator',{value:{vibrate:()=>true},configurable:true});
globalThis.localStorage={_:{},getItem(k){return this._[k]??null;},setItem(k,v){this._[k]=v;},removeItem(k){delete this._[k];}};
globalThis.getComputedStyle=()=>({color:'#000'});globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),16);
globalThis.cancelAnimationFrame=id=>clearTimeout(id);
const helpers={
 h:(t,c,html)=>{const e=new El(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;return e;},
 rnd:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
 shuffle:a=>a.sort(()=>Math.random()-.5),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
 vibrate(){},icon:()=>'',toast(){},
 makeCanvas(ctx,w,hgt){const cv=new El('canvas');ctx.root.appendChild(cv);
   return{cv,g:cv.getContext(),w,h:hgt,pos:e=>({x:0,y:0})};}
 ,padBtns(ctx,defs){const p=new El('div');ctx.root.appendChild(p);return p;}
 ,swipe(){},gMsg:(ctx,t)=>helpers.h('div','bigmsg',t),gSub:(ctx,t)=>helpers.h('div','submsg',t),gBtns:()=>({}),gPad:()=>{},gKeys:()=>{},DIRS:{up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},P:new Proxy({},{get:()=>' '})
};
function makeCtx(game){
 const timers=[],listeners=[];
 const ctx={game,root:new El('div'),over:false,helpers,
  storage:{get:(k,d)=>d,set(){},remove(){}},
  feedback:{tap(){},success(){},fail(){}},
  a11y:{focus(){},announce(){}},
  motion:{eco:false},
  score(){},state(){},onScore(){},onGameOver(){},
  every(ms,fn){const t=setInterval(fn,ms);timers.push(t);return t;},
  after(ms,fn){const t=setTimeout(fn,ms);timers.push(t);return t;},
  raf(fn){let alive=true;const loop=t=>{if(alive){fn(16,t);setTimeout(()=>loop(performance.now()),16);}};setTimeout(()=>loop(performance.now()),16);return()=>alive=false;},
  on(el,ev,fn){listeners.push([el,ev,fn]);},
  key(){},cleanup(){},
  end(){ctx.over=true;},
  destroy(){timers.forEach(t=>{clearInterval(t);clearTimeout(t);});}
 };
 return ctx;
}
let fail=0;
for(const g of games){
 try{
  const mod=await import(path.join(root,g.module));
  const ctx=makeCtx(g);
  const destroy=mod.default.mount(ctx.root,ctx);
  await new Promise(r=>setTimeout(r,60));
  if(destroy)destroy();ctx.destroy();
  console.log('PASS mount',g.slug);
 }catch(e){fail++;console.log('FAIL mount',g.slug,e.message);}
}
// switch 20 times leak-ish: mount/destroy cycle
try{
 for(let i=0;i<20;i++){const g=games[i%60];const mod=await import(path.join(root,g.module));
  const ctx=makeCtx(g);const d=mod.default.mount(ctx.root,ctx);await new Promise(r=>setTimeout(r,10));d&&d();ctx.destroy();}
 console.log('PASS switch x20');
}catch(e){fail++;console.log('FAIL switch',e.message);}
// 回归：加载骨架必须在 mount 前清除，初始状态非结束（真机截图 bug）
try{
 const {GameLoader}=await import(path.join(root,'shared/game-loader.js'));
 for(const g of games){
  const ctx=makeCtx(g);ctx.root.innerHTML='<div class="skel-game">加载中…</div>';
  const loader=new GameLoader();
  await loader.load(g,ctx.root,ctx);
  if(ctx.root.innerHTML.includes('skel-game')||ctx.root.innerHTML.includes('加载中'))throw new Error(g.slug+' loading residue');
  if(loader.state!=='mounted')throw new Error(g.slug+' state '+loader.state);
  loader.destroy();ctx.destroy();
 }
 console.log('PASS loader clears loading x60');
}catch(e){fail++;console.log('FAIL loader-clear',e.message);}
console.log(fail?fail+' FAIL':'ALL 60 MOUNT PASS');
process.exit(fail?1:0);
