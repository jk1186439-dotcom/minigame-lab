// checkers 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=8;let grid,sel,dead,mustJump;
  /* 1=红(你,向上) 2=黑(AI,向下) 3/4=王 */
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(8,39px)';bd.style.gap='3px';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<N*N;i++){const c=h('button','cell');
    c.style.cssText='width:39px;height:39px;border-radius:8px';
    bd.appendChild(c);cells.push(c);ctx.on(c,'click',()=>tap(i%N,(i/N)|0));}
  const owner=v=>v===1||v===3?1:v?2:0;
  const isKing=v=>v>=3;
  const dirs=v=>isKing(v)?[[1,1],[1,-1],[-1,1],[-1,-1]]:(owner(v)===1?[[1,-1],[-1,-1]]:[[1,1],[-1,1]]);
  const movesOf=(x,y,jumpOnly)=>{const v=grid[y][x];if(!v)return[];const out=[];
    dirs(v).forEach(([dx,dy])=>{
      const nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=N||ny>=N)return;
      if(!grid[ny][nx]&&!jumpOnly)out.push({x:nx,y:ny});
      else if(owner(grid[ny][nx])===3-owner(v)){
        const jx=x+2*dx,jy=y+2*dy;
        if(jx>=0&&jy>=0&&jx<N&&jy<N&&!grid[jy][jx])out.push({x:jx,y:jy,cx:nx,cy:ny});}});
    return out;};
  const allMoves=p=>{const jumps=[],norm=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(owner(grid[y][x])===p)
      movesOf(x,y,false).forEach(m=>(m.cx!=null?jumps:norm).push({fx:x,fy:y,...m}));
    return jumps.length?jumps:norm;};
  const counts=()=>({r:grid.flat().filter(v=>owner(v)===1).length,
    b:grid.flat().filter(v=>owner(v)===2).length});
  const draw=()=>{const targets=sel?movesOf(sel[0],sel[1],mustJump).map(m=>m.y*N+m.x):[];
    grid.flat().forEach((v,i)=>{const x=i%N,y=(i/N)|0,c=cells[i];
      c.style.background=(x+y)%2?'rgba(120,80,40,.45)':'var(--cell)';
      c.style.outline=sel&&sel[0]===x&&sel[1]===y?'2.5px solid var(--accent)':
        targets.includes(i)?'2.5px solid #34d399':'none';
      c.innerHTML=v?'<span style="width:29px;height:29px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:14px;font-weight:800;background:'+
        (owner(v)===1?'radial-gradient(circle at 35% 35%,#fda4af,#e11d48)':'radial-gradient(circle at 35% 35%,#64748b,#0f172a)')+'">'+(isKing(v)?'王':'')+'</span>':'';});
    const{r,b}=counts();ctx.score(r+' : '+b);};
  const reset=()=>{grid=Array.from({length:N},()=>Array(N).fill(0));
    for(let y=0;y<3;y++)for(let x=0;x<N;x++)if((x+y)%2)grid[y][x]=2;
    for(let y=5;y<8;y++)for(let x=0;x<N;x++)if((x+y)%2)grid[y][x]=1;
    sel=null;dead=false;mustJump=false;draw();ctx.state('你执红在下');};
  reset();
  function applyMove(m){let v=grid[m.fy][m.fx];grid[m.fy][m.fx]=0;
    if(m.cx!=null)grid[m.cy][m.cx]=0;
    if(owner(v)===1&&m.y===0)v=3;if(owner(v)===2&&m.y===N-1)v=4;
    grid[m.y][m.x]=v;return v;}
  function checkEnd(){const{r,b}=counts();
    if(!b){dead=true;ctx.end('你赢了！','黑棋被吃光，剩余红棋 '+r+' 枚。',r,true);return true;}
    if(!r){dead=true;ctx.end('AI 获胜','红棋被吃光。',0,false);return true;}
    return false;}
  function aiTurn(){if(dead||checkEnd())return;
    const moves=allMoves(2);
    if(!moves.length){dead=true;ctx.end('你赢了！','AI 无路可走。',counts().r,true);return;}
    let m=moves[rnd(0,moves.length-1)];
    applyMove(m);draw();vibrate(8);
    /* AI 连跳 */
    let guard=0;
    const chain=()=>{if(dead)return;
      const more=m.cx!=null?movesOf(m.x,m.y,true):[];
      if(more.length&&guard++<6){m={fx:m.x,fy:m.y,...more[rnd(0,more.length-1)]};
        applyMove(m);draw();ctx.after(380,chain);return;}
      if(checkEnd())return;
      if(!allMoves(1).length){dead=true;ctx.end('AI 获胜','你无路可走。',counts().r,false);return;}
      ctx.state('轮到你');};
    ctx.after(380,chain);}
  function tap(x,y){if(dead)return;
    if(sel){const m=movesOf(sel[0],sel[1],mustJump).find(m=>m.x===x&&m.y===y);
      if(m){const full={fx:sel[0],fy:sel[1],...m};applyMove(full);vibrate(9);
        if(checkEnd()){draw();return;}
        if(m.cx!=null&&movesOf(x,y,true).length){sel=[x,y];mustJump=true;draw();
          ctx.state('可以连跳，继续吃！');return;}
        sel=null;mustJump=false;draw();ctx.state('AI 思考中…');
        ctx.after(420,aiTurn);return;}}
    if(owner(grid[y][x])===1&&!mustJump){sel=[x,y];draw();vibrate(5);}}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
