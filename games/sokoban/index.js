// sokoban 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const LEVELS=[
    ['######','#    #','# @$ #','#  . #','#    #','######'],
    ['#######','#     #','# $ . #','#  @  #','# $ . #','#     #','#######'],
    ['########','#      #','# $  . #','#  ##  #','#  $ . #','#  @   #','########']];
  let lv,grid,px,py,steps,total,dead,hist;
  const bd=h('div','board');ctx.root.appendChild(bd);
  const msg=gMsg(ctx,'');
  const load=n=>{lv=n;grid=LEVELS[n].map(r=>[...r]);hist=[];
    grid.forEach((r,y)=>r.forEach((c,x)=>{if(c==='@'){px=x;py=y;grid[y][x]=' ';}}));
    msg.textContent='第 '+(n+1)+' / 3 关 · 把箱子推到圆点';draw();};
  const reset=()=>{steps=0;total=0;dead=false;ctx.score(0);ctx.state('推箱子');load(0);};
  function draw(){const W=grid[0].length,cell=Math.min(46,Math.floor(320/W));
    bd.style.gridTemplateColumns='repeat('+W+','+cell+'px)';bd.style.gap='3px';bd.innerHTML='';
    grid.forEach((r,y)=>r.forEach((c,x)=>{const d=h('div','cell');
      d.style.cssText='width:'+cell+'px;height:'+cell+'px;font-size:'+(cell*.58)+'px;border-radius:8px';
      if(c==='#'){d.style.background='#64748b';d.textContent='';}
      else if(c==='$'){d.style.background='#d97706';d.style.color='#fff';d.textContent='▣';}
      else if(c==='*'){d.style.background='#059669';d.style.color='#fff';d.textContent='▣';}
      else if(c==='.'){d.textContent='◎';d.style.color='#e11d48';}
      if(x===px&&y===py){d.style.background='linear-gradient(135deg,var(--accent),var(--accent2))';
        d.style.color='#fff';d.textContent='☺';}
      bd.appendChild(d);}));}
  const won=()=>!grid.flat().includes('$');
  const move=d=>{if(dead)return;const[dx,dy]=DIRS[d];
    const nx=px+dx,ny=py+dy,bx=nx+dx,by=ny+dy;
    const cell=grid[ny]&&grid[ny][nx];if(cell==='#')return;
    hist.push({grid:grid.map(r=>r.join('')),px,py,steps});
    if(cell==='$'||cell==='*'){const beyond=grid[by]&&grid[by][bx];
      if(beyond==='#'||beyond==='$'||beyond==='*'){hist.pop();vibrate(18);return;}
      grid[by][bx]=beyond==='.'?'*':'$';
      grid[ny][nx]=cell==='*' ? '.' : ' ';}
    px=nx;py=ny;steps++;ctx.score(total+steps);vibrate(5);draw();
    if(won()){total+=steps;steps=0;vibrate([14,40,14]);
      if(lv>=2){dead=true;ctx.end('全部通关！','3 关共用 '+total+' 步。',total,true);}
      else{msg.textContent='过关！进入下一关';ctx.after(700,()=>load(lv+1));}}};
  gPad(ctx,move);gKeys(ctx,move);swipe(ctx,bd,move);
  gBtns(ctx,[['撤销',()=>{const s=hist.pop();if(!s)return;
      grid=s.grid.map(r=>[...r]);px=s.px;py=s.py;steps=s.steps;draw();}],
    ['重开本关',()=>{load(lv);}]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
