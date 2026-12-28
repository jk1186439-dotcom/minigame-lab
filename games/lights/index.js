// lights 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=5;let grid,steps,dead;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(5,56px)';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<N*N;i++){const c=h('button','cell');c.style.cssText='width:56px;height:56px;border-radius:14px';
    bd.appendChild(c);cells.push(c);ctx.on(c,'click',()=>tap(i));}
  const toggle=i=>{const x=i%N,y=(i/N)|0;
    [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy;
      if(nx>=0&&ny>=0&&nx<N&&ny<N)grid[ny*N+nx]=!grid[ny*N+nx];});};
  const reset=()=>{grid=Array(N*N).fill(false);
    /* 从全灭随机点按生成，保证可解 */
    for(let s=0;s<9;s++)toggle(rnd(0,N*N-1));
    if(grid.every(v=>!v))toggle(12);
    steps=0;dead=false;draw();ctx.state('全部熄灭获胜');};
  function draw(){grid.forEach((on,i)=>{const c=cells[i];
      c.style.background=on?'linear-gradient(135deg,#fbbf24,#fb923c)':'var(--cell)';
      c.style.boxShadow=on?'0 0 18px rgba(251,191,36,.65)':'none';
      c.innerHTML=icon('bulb',24);c.style.color=on?'#fff':'var(--muted)';});
    ctx.score(steps);}
  function tap(i){if(dead)return;toggle(i);steps++;draw();vibrate(8);
    if(grid.every(v=>!v)){dead=true;ctx.end('全部熄灭！','共用了 '+steps+' 步。',steps,true);}}
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
