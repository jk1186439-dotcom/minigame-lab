// connect4 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const C=7,R=6;let grid,dead,moves;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(7,43px)';bd.style.gap='5px';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<C*R;i++){const c=h('button','cell');
    c.style.cssText='width:43px;height:43px;border-radius:50%';bd.appendChild(c);cells.push(c);
    ctx.on(c,'click',()=>drop(i%C));}
  const winAt=(x,y,p)=>[[1,0],[0,1],[1,1],[1,-1]].some(([dx,dy])=>{
    let n=1;for(const s of[1,-1]){let i=1;
      while(grid[y+dy*i*s]&&grid[y+dy*i*s][x+dx*i*s]===p){n++;i++;}}
    return n>=4;});
  const landY=(b,x)=>{for(let y=R-1;y>=0;y--)if(!b[y][x])return y;return -1;};
  const draw=()=>{grid.flat().forEach((v,i)=>{cells[i].style.background=
      v===1?'radial-gradient(circle at 35% 35%,#fda4af,#e11d48)':
      v===2?'radial-gradient(circle at 35% 35%,#fde68a,#f59e0b)':'var(--cell)';});
    ctx.score(moves);};
  const reset=()=>{grid=Array.from({length:R},()=>Array(C).fill(0));dead=false;moves=0;
    draw();ctx.state('你执红先行，点列落子');};
  reset();
  function tryWin(p){for(let x=0;x<C;x++){const y=landY(grid,x);if(y<0)continue;
      grid[y][x]=p;const w=winAt(x,y,p);grid[y][x]=0;if(w)return x;}return -1;}
  function ai(){if(dead)return;
    let x=tryWin(2);if(x<0)x=tryWin(1);
    if(x<0){const order=[3,2,4,1,5,0,6].filter(c=>landY(grid,c)>=0);
      x=order[rnd(0,Math.min(2,order.length-1))];}
    const y=landY(grid,x);grid[y][x]=2;moves++;draw();
    if(winAt(x,y,2)){dead=true;ctx.end('AI 获胜','黄棋先连成四子。',moves,false);}
    else if(moves>=C*R){dead=true;ctx.end('平局','棋盘下满了。',moves,false);}
    else ctx.state('轮到你');}
  function drop(x){if(dead)return;const y=landY(grid,x);
    if(y<0){toast('这一列满了','x');return;}
    grid[y][x]=1;moves++;draw();vibrate(8);
    if(winAt(x,y,1)){dead=true;ctx.end('你赢了！','红棋连成四子，共 '+moves+' 手。',moves,true);return;}
    if(moves>=C*R){dead=true;ctx.end('平局','棋盘下满了。',moves,false);return;}
    ctx.state('AI 思考中…');ctx.after(340,ai);}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
