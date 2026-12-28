// match3 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=7,KINDS=5,COL=['#fb7185','#38bdf8','#fbbf24','#34d399','#a78bfa'];
  const IC=['heart','bubble','sun','fruit','gem'];
  let grid,score,moves,sel,dead,busy;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(7,42px)';bd.style.gap='4px';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<N*N;i++){const c=h('button','cell');c.style.cssText='width:42px;height:42px;border-radius:11px';
    bd.appendChild(c);cells.push(c);ctx.on(c,'click',()=>tap(i));}
  const at=(x,y)=>grid[y*N+x];
  const findMatches=()=>{const hit=new Set();
    for(let y=0;y<N;y++){let run=1;for(let x=1;x<=N;x++){
      if(x<N&&at(x,y)===at(x-1,y)&&at(x,y)>=0)run++;
      else{if(run>=3)for(let k=1;k<=run;k++)hit.add(y*N+x-k);run=1;}}}
    for(let x=0;x<N;x++){let run=1;for(let y=1;y<=N;y++){
      if(y<N&&at(x,y)===at(x,y-1)&&at(x,y)>=0)run++;
      else{if(run>=3)for(let k=1;k<=run;k++)hit.add((y-k)*N+x);run=1;}}}
    return hit;};
  const draw=()=>{grid.forEach((v,i)=>{const c=cells[i];
      c.innerHTML=v<0?'':icon(IC[v],22);
      c.style.background=v<0?'transparent':COL[v]+'33';
      c.style.color=v<0?'transparent':COL[v];
      c.style.outline=i===sel?'2.5px solid var(--accent)':'none';
      c.style.transform=i===sel?'scale(1.1)':'';});
    ctx.score(moves);};
  const reset=()=>{do{grid=Array.from({length:N*N},()=>rnd(0,KINDS-1));}while(findMatches().size);
    score=0;moves=30;sel=null;dead=false;busy=false;draw();ctx.state('得分 0');};
  reset();
  function resolve(chain){
    const hit=findMatches();
    if(!hit.size){busy=false;draw();
      if(moves<=0&&!dead){dead=true;ctx.end('步数用完','最终得分 '+score+'。',score,score>=600);}
      return;}
    score+=hit.size*20*chain;ctx.state('得分 '+score+(chain>1?' · 连锁 x'+chain:''));vibrate(12);
    hit.forEach(i=>grid[i]=-1);draw();
    ctx.after(240,()=>{
      for(let x=0;x<N;x++){const col=[];
        for(let y=N-1;y>=0;y--)if(at(x,y)>=0)col.push(at(x,y));
        while(col.length<N)col.push(rnd(0,KINDS-1));
        for(let y=N-1;y>=0;y--)grid[y*N+x]=col[N-1-y];}
      draw();ctx.after(200,()=>resolve(chain+1));});}
  function tap(i){if(dead||busy)return;
    if(sel===null){sel=i;draw();vibrate(5);return;}
    if(sel===i){sel=null;draw();return;}
    const dx=Math.abs(i%N-sel%N),dy=Math.abs(((i/N)|0)-((sel/N)|0));
    if(dx+dy!==1){sel=i;draw();return;}
    [grid[sel],grid[i]]=[grid[i],grid[sel]];const a=sel;sel=null;draw();
    if(!findMatches().size){busy=true;
      ctx.after(220,()=>{[grid[a],grid[i]]=[grid[i],grid[a]];busy=false;draw();
        toast('这样交换消不掉','x');});}
    else{moves--;busy=true;ctx.after(160,()=>resolve(1));}}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
