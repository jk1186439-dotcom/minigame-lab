// mines 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=9,MINES=10;
  const msg=h('div','submsg','点击翻开 · 长按或开标记模式插旗（共 '+MINES+' 颗雷）');ctx.root.appendChild(msg);
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(9,34px)';bd.style.gap='4px';ctx.root.appendChild(bd);
  const tool=h('div','gbtns');ctx.root.appendChild(tool);
  const flagBtn=h('button','btn btn-glass btn-sm','标记模式：关');tool.appendChild(flagBtn);
  let mines,open,flags,dead,flagMode=false,started;
  const cells=[];
  for(let i=0;i<N*N;i++){const c=h('button','cell');c.style.cssText='width:34px;height:34px;font-size:15px';
    bd.appendChild(c);cells.push(c);}
  const idx=(x,y)=>y*N+x;
  const around=(x,y)=>{const r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<N&&ny<N)r.push([nx,ny]);}return r;};
  const numAt=(x,y)=>around(x,y).filter(([nx,ny])=>mines.has(idx(nx,ny))).length;
  const draw=()=>{cells.forEach((c,i)=>{const x=i%N,y=(i/N)|0;
    if(open.has(i)){c.style.background='var(--cell2)';
      if(mines.has(i)){c.textContent='✹';c.style.color='#e11d48';}
      else{const n=numAt(x,y);c.textContent=n||'';
        c.style.color=['','#2563eb','#059669','#e11d48','#7c3aed','#ea580c','#0891b2','#334155','#64748b'][n];}}
    else{c.style.background='linear-gradient(135deg,var(--accent),var(--accent2))';
      c.textContent=flags.has(i)?'⚑':'';c.style.color='#fff';}});
    ctx.score(open.size);};
  const reset=()=>{mines=new Set();open=new Set();flags=new Set();dead=false;started=false;
    draw();ctx.state('进行中');};
  reset();
  ctx.on(flagBtn,'click',()=>{flagMode=!flagMode;
    flagBtn.textContent='标记模式：'+(flagMode?'开':'关');
    flagBtn.className='btn btn-sm '+(flagMode?'btn-main':'btn-glass');});
  const plant=safe=>{while(mines.size<MINES){const i=rnd(0,N*N-1);
    const x=i%N,y=(i/N)|0;
    if(Math.abs(x-safe%N)<=1&&Math.abs(y-((safe/N)|0))<=1)continue;mines.add(i);}};
  const reveal=(x,y)=>{const i=idx(x,y);if(open.has(i)||flags.has(i))return;open.add(i);
    if(numAt(x,y)===0)around(x,y).forEach(([nx,ny])=>reveal(nx,ny));};
  const tap=i=>{if(dead||open.has(i))return;
    if(flagMode){flags.has(i)?flags.delete(i):flags.add(i);draw();vibrate(8);return;}
    if(flags.has(i))return;
    if(!started){started=true;plant(i);}
    if(mines.has(i)){dead=true;mines.forEach(m=>open.add(m));draw();
      ctx.end('踩到雷了','已安全翻开 '+(open.size-MINES)+' 格。',open.size-MINES,false);return;}
    reveal(i%N,(i/N)|0);draw();vibrate(6);
    if(open.size===N*N-MINES){dead=true;
      ctx.end('扫雷成功！','全部安全格翻开，插旗 '+flags.size+' 面。',open.size,true);}};
  cells.forEach((c,i)=>{let timer=null,long=false;
    ctx.on(c,'pointerdown',()=>{long=false;timer=setTimeout(()=>{long=true;
      if(!open.has(i)&&!dead){flags.has(i)?flags.delete(i):flags.add(i);draw();vibrate(15);}},420);});
    ctx.on(c,'pointerup',()=>{clearTimeout(timer);if(!long)tap(i);});
    ctx.on(c,'pointerleave',()=>clearTimeout(timer));
    ctx.on(c,'contextmenu',e=>e.preventDefault());});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
