// bubble 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=330,H=470,R=16,COLS=10,ROWS=11;
  const {cv,g}=makeCanvas(ctx,W,H);
  const COL=['#fb7185','#38bdf8','#fbbf24','#34d399','#a78bfa'];
  let grid,shot,aim,cur,next,score,dead,shots;
  const cx=(c,r)=>R+4+c*(R*2+1)+(r%2?R:0);
  const cy=r=>R+6+r*(R*2-4);
  const reset=()=>{grid=Array.from({length:ROWS},(_,r)=>
      Array.from({length:COLS},()=>r<5?rnd(0,4):-1));
    shot=null;aim=-Math.PI/2;cur=rnd(0,4);next=rnd(0,4);score=0;dead=false;shots=0;
    ctx.score(0);ctx.state('拖动瞄准，松手发射');};
  reset();
  const neighbors=(c,r)=>{const d=r%2?[[1,0],[-1,0],[0,-1],[1,-1],[0,1],[1,1]]
      :[[1,0],[-1,0],[-1,-1],[0,-1],[-1,1],[0,1]];
    return d.map(([dc,dr])=>[c+dc,r+dr])
      .filter(([nc,nr])=>nc>=0&&nr>=0&&nc<COLS&&nr<ROWS);};
  function settle(c,r,color){
    grid[r][c]=color;
    /* 同色连通消除 */
    const seen=new Set([r*COLS+c]),stack=[[c,r]],group=[];
    while(stack.length){const[cc,rr]=stack.pop();group.push([cc,rr]);
      neighbors(cc,rr).forEach(([nc,nr])=>{const k=nr*COLS+nc;
        if(!seen.has(k)&&grid[nr][nc]===color){seen.add(k);stack.push([nc,nr]);}});}
    if(group.length>=3){group.forEach(([cc,rr])=>grid[rr][cc]=-1);
      score+=group.length*20;vibrate(14);
      /* 悬空掉落 */
      const anchored=new Set(),q=[];
      for(let cc=0;cc<COLS;cc++)if(grid[0][cc]>=0){anchored.add(cc);q.push([cc,0]);}
      while(q.length){const[cc,rr]=q.pop();
        neighbors(cc,rr).forEach(([nc,nr])=>{const k=nr*COLS+nc;
          if(!anchored.has(k)&&grid[nr][nc]>=0){anchored.add(k);q.push([nc,nr]);}});}
      let fell=0;
      for(let rr=0;rr<ROWS;rr++)for(let cc=0;cc<COLS;cc++)
        if(grid[rr][cc]>=0&&!anchored.has(rr*COLS+cc)){grid[rr][cc]=-1;fell++;}
      score+=fell*30;}
    ctx.score(score);
    if(grid.every(row=>row.every(v=>v<0))){dead=true;
      ctx.end('全部消除！','得分 '+score+'，用了 '+shots+' 发。',score,true);return;}
    if(grid[ROWS-2].some(v=>v>=0)||grid[ROWS-1].some(v=>v>=0)){dead=true;
      ctx.end('泡泡压线了','得分 '+score+'。',score,false);return;}
    /* 每 8 发顶上一行 */
    if(shots%8===0){grid.pop();grid.unshift(Array.from({length:COLS},()=>rnd(0,4)));
      if(grid[ROWS-2].some(v=>v>=0)){dead=true;
        ctx.end('泡泡压线了','得分 '+score+'。',score,false);}}
  }
  const fire=()=>{if(dead||shot)return;shots++;
    shot={x:W/2,y:H-42,vx:Math.cos(aim)*7.4,vy:Math.sin(aim)*7.4,color:cur};
    cur=next;next=rnd(0,4);vibrate(7);};
  let aiming=false;
  const setAim=e=>{const r=cv.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
    aim=clamp(Math.atan2(y-(H-42),x-W/2),-Math.PI+0.32,-0.32);};
  ctx.on(cv,'pointerdown',e=>{aiming=true;setAim(e);});
  ctx.on(cv,'pointermove',e=>{if(aiming)setAim(e);});
  ctx.on(cv,'pointerup',()=>{if(aiming){aiming=false;fire();}});
  ctx.key(e=>{if(e.key==='ArrowLeft'){e.preventDefault();aim=clamp(aim-0.07,-Math.PI+0.32,-0.32);}
    if(e.key==='ArrowRight'){e.preventDefault();aim=clamp(aim+0.07,-Math.PI+0.32,-0.32);}
    if(e.key===' '){e.preventDefault();fire();}});
  const ball=(x,y,c)=>{const gr=g.createRadialGradient(x-5,y-6,2,x,y,R);
    gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,COL[c]);gr.addColorStop(1,COL[c]);
    g.fillStyle=gr;g.beginPath();g.arc(x,y,R-1,0,7);g.fill();};
  ctx.raf(dt=>{const k=dt/16.7;
    if(shot&&!dead){shot.x+=shot.vx*k;shot.y+=shot.vy*k;
      if(shot.x<R+2||shot.x>W-R-2)shot.vx*=-1;
      let landed=null;
      if(shot.y<=cy(0))landed=[clamp(Math.round((shot.x-R-4)/(R*2+1)),0,COLS-1),0];
      else{outer:for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)
        if(grid[r][c]>=0&&Math.hypot(shot.x-cx(c,r),shot.y-cy(r))<R*2-3){
          /* 找最近的空格 */
          let best=null,bd=1e9;
          for(let rr=0;rr<ROWS;rr++)for(let cc=0;cc<COLS;cc++)
            if(grid[rr][cc]<0){const d=Math.hypot(shot.x-cx(cc,rr),shot.y-cy(rr));
              if(d<bd){bd=d;best=[cc,rr];}}
          landed=best;break outer;}}
      if(landed){const color=shot.color;shot=null;settle(landed[0],landed[1],color);}}
    g.clearRect(0,0,W,H);g.fillStyle='rgba(56,189,248,.10)';g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(251,113,133,.75)';g.setLineDash([7,7]);g.lineWidth=2;
    g.beginPath();g.moveTo(0,cy(ROWS-2)-R-4);g.lineTo(W,cy(ROWS-2)-R-4);g.stroke();g.setLineDash([]);
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)
      if(grid[r][c]>=0)ball(cx(c,r),cy(r),grid[r][c]);
    if(!shot&&!dead){g.strokeStyle='rgba(56,189,248,.65)';g.setLineDash([4,7]);g.lineWidth=3;
      g.beginPath();g.moveTo(W/2,H-42);
      g.lineTo(W/2+Math.cos(aim)*86,H-42+Math.sin(aim)*86);g.stroke();g.setLineDash([]);}
    ball(W/2,H-42,cur);ball(W/2+52,H-36,next);
    g.fillStyle=getComputedStyle(document.body).color;g.font='600 11px sans-serif';
    g.fillText('下一个',W/2+34,H-8);
    if(shot)ball(shot.x,shot.y,shot.color);
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
