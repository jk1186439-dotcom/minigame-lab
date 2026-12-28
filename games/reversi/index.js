// reversi 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=8;let grid,dead;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(8,39px)';bd.style.gap='4px';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<N*N;i++){const c=h('button','cell');
    c.style.cssText='width:39px;height:39px;border-radius:9px;background:rgba(5,150,105,.35)';
    bd.appendChild(c);cells.push(c);ctx.on(c,'click',()=>tap(i%N,(i/N)|0));}
  const flips=(x,y,p)=>{if(grid[y][x])return[];
    const out=[];
    [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([dx,dy])=>{
      const line=[];let nx=x+dx,ny=y+dy;
      while(nx>=0&&ny>=0&&nx<N&&ny<N&&grid[ny][nx]===3-p){line.push([nx,ny]);nx+=dx;ny+=dy;}
      if(line.length&&nx>=0&&ny>=0&&nx<N&&ny<N&&grid[ny][nx]===p)out.push(...line);});
    return out;};
  const legal=p=>{const r=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)
    if(flips(x,y,p).length)r.push([x,y]);return r;};
  const counts=()=>({b:grid.flat().filter(v=>v===1).length,w:grid.flat().filter(v=>v===2).length});
  const draw=()=>{const hints=dead?[]:legal(1).map(([x,y])=>y*N+x);
    grid.flat().forEach((v,i)=>{const c=cells[i];
      c.innerHTML=v?'<span style="width:29px;height:29px;border-radius:50%;display:block;background:'+
        (v===1?'radial-gradient(circle at 35% 35%,#64748b,#0f172a)':'radial-gradient(circle at 35% 35%,#fff,#cbd5e1)')+'"></span>'
        :(hints.includes(i)?'<span style="width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.75);display:block"></span>':'');});
    const{b,w}=counts();ctx.score(b+' : '+w);};
  const reset=()=>{grid=Array.from({length:N},()=>Array(N).fill(0));
    grid[3][3]=2;grid[4][4]=2;grid[3][4]=1;grid[4][3]=1;dead=false;
    draw();ctx.state('你执黑，点提示点');};
  reset();
  function finish(){dead=true;const{b,w}=counts();draw();
    if(b>w)ctx.end('你赢了！','黑 '+b+' : 白 '+w+'。',b,true);
    else if(b<w)ctx.end('AI 获胜','黑 '+b+' : 白 '+w+'。',b,false);
    else ctx.end('平局','黑白各 '+b+' 子。',b,true);}
  function aiTurn(){if(dead)return;
    const moves=legal(2);
    if(!moves.length){if(!legal(1).length)return finish();
      toast('AI 无棋可下，跳过','check');ctx.state('轮到你');draw();return;}
    const W8=[[120,-20,20,5,5,20,-20,120],[-20,-40,-5,-5,-5,-5,-40,-20],
      [20,-5,15,3,3,15,-5,20],[5,-5,3,3,3,3,-5,5],[5,-5,3,3,3,3,-5,5],
      [20,-5,15,3,3,15,-5,20],[-20,-40,-5,-5,-5,-5,-40,-20],[120,-20,20,5,5,20,-20,120]];
    moves.sort((a,b)=>(W8[b[1]][b[0]]+flips(b[0],b[1],2).length*2)-
      (W8[a[1]][a[0]]+flips(a[0],a[1],2).length*2));
    const[x,y]=moves[0];
    flips(x,y,2).forEach(([fx,fy])=>grid[fy][fx]=2);grid[y][x]=2;draw();
    if(!legal(1).length){if(!legal(2).length)return finish();
      toast('你无棋可下，AI 继续','qmark');ctx.after(650,aiTurn);return;}
    ctx.state('轮到你');}
  function tap(x,y){if(dead)return;const f=flips(x,y,1);
    if(!f.length)return;
    f.forEach(([fx,fy])=>grid[fy][fx]=1);grid[y][x]=1;draw();vibrate(9);
    ctx.state('AI 思考中…');ctx.after(420,aiTurn);}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
