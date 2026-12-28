// tetris 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=10,H=20,S=17,{cv,g}=makeCanvas(ctx,W*S+96,H*S);
  const SHAPES=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]]];
  const COL=['#38bdf8','#fbbf24','#a78bfa','#34d399','#fb7185','#60a5fa','#fb923c'];
  let grid,cur,score,lines,dead,dropMs=650,acc=0;
  const newPiece=()=>{const t=rnd(0,6);cur={m:SHAPES[t].map(r=>r.slice()),x:3,y:0,c:t};
    if(hit(cur.m,cur.x,cur.y)){dead=true;ctx.end('游戏结束','消除了 '+lines+' 行，得分 '+score+'。',score,false);}};
  const hit=(m,px,py)=>m.some((r,y)=>r.some((v,x)=>v&&(px+x<0||px+x>=W||py+y>=H||(py+y>=0&&grid[py+y][px+x]>=0))));
  const reset=()=>{grid=Array.from({length:H},()=>Array(W).fill(-1));score=0;lines=0;dead=false;dropMs=650;acc=0;newPiece();ctx.score(0);ctx.state('进行中');};
  const lock=()=>{cur.m.forEach((r,y)=>r.forEach((v,x)=>{if(v&&cur.y+y>=0)grid[cur.y+y][cur.x+x]=cur.c;}));
    let n=0;grid=grid.filter(r=>{if(r.every(v=>v>=0)){n++;return false;}return true;});
    while(grid.length<H)grid.unshift(Array(W).fill(-1));
    if(n){lines+=n;score+=[0,100,300,500,800][n];dropMs=Math.max(160,650-lines*22);ctx.score(score);vibrate(12);}
    newPiece();};
  const move=dx=>{if(!dead&&!hit(cur.m,cur.x+dx,cur.y))cur.x+=dx;};
  const rot=()=>{if(dead)return;const m=cur.m[0].map((_,i)=>cur.m.map(r=>r[i]).reverse());
    for(const k of[0,-1,1,-2,2])if(!hit(m,cur.x+k,cur.y)){cur.m=m;cur.x+=k;return;}};
  const down=()=>{if(dead)return;if(!hit(cur.m,cur.x,cur.y+1))cur.y++;else lock();};
  const hard=()=>{if(dead)return;while(!hit(cur.m,cur.x,cur.y+1))cur.y++;lock();vibrate(10);};
  reset();
  const cell=(x,y,c)=>{g.fillStyle=COL[c];g.beginPath();g.roundRect(x*S+1,y*S+1,S-2,S-2,4);g.fill();};
  ctx.raf(dt=>{if(!dead){acc+=dt;if(acc>dropMs){acc=0;down();}}
    g.clearRect(0,0,W*S+96,H*S);
    g.fillStyle='rgba(56,189,248,.10)';g.fillRect(0,0,W*S,H*S);
    grid.forEach((r,y)=>r.forEach((v,x)=>{if(v>=0)cell(x,y,v);}));
    if(cur)cur.m.forEach((r,y)=>r.forEach((v,x)=>{if(v)cell(cur.x+x,cur.y+y,cur.c);}));
    g.fillStyle=getComputedStyle(document.body).color;g.font='700 14px sans-serif';
    g.fillText('行数 '+lines,W*S+12,34);g.fillText('得分',W*S+12,62);
    g.font='800 20px sans-serif';g.fillText(score,W*S+12,88);
  });
  ctx.key(e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}else if(e.key==='ArrowRight'){e.preventDefault();move(1);}
    else if(e.key==='ArrowDown'){e.preventDefault();down();}else if(e.key==='ArrowUp'){e.preventDefault();rot();}
    else if(e.key===' '){e.preventDefault();hard();}});
  swipe(ctx,cv,d=>{if(d==='left')move(-1);else if(d==='right')move(1);else if(d==='up')rot();else hard();});
  const bs=h('div','gbtns');
  [['←',()=>move(-1)],['旋转',rot],['→',()=>move(1)],['↓',down],['直落',hard]].forEach(([t,f])=>{
    const b=h('button','btn btn-glass btn-sm',t);ctx.on(b,'pointerdown',e=>{e.preventDefault();f();});bs.appendChild(b);});
  ctx.root.appendChild(bs);
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
