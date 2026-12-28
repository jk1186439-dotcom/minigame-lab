// g2048 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const COL={2:'#dbeafe',4:'#bfdbfe',8:'#93c5fd',16:'#60a5fa',32:'#38bdf8',64:'#818cf8',128:'#a78bfa',256:'#c084fc',512:'#e879f9',1024:'#fb7185',2048:'#fbbf24'};
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(4,66px)';ctx.root.appendChild(bd);
  const cells=[];for(let i=0;i<16;i++){const c=h('div','cell');c.style.cssText='width:66px;height:66px;font-size:22px';bd.appendChild(c);cells.push(c);}
  let grid,score,dead,won;
  const empty=()=>{const e=[];grid.forEach((r,y)=>r.forEach((v,x)=>{if(!v)e.push([x,y]);}));return e;};
  const spawn=()=>{const e=empty();if(!e.length)return;const[x,y]=e[rnd(0,e.length-1)];grid[y][x]=Math.random()<.9?2:4;};
  const draw=()=>{grid.flat().forEach((v,i)=>{const c=cells[i];c.textContent=v||'';
    c.style.background=v?COL[Math.min(v,2048)]:'var(--cell)';
    c.style.color=v>=32?'#fff':'#0b2447';c.style.fontSize=v>=1000?'19px':'22px';});
    ctx.score(score);};
  const reset=()=>{grid=Array.from({length:4},()=>Array(4).fill(0));score=0;dead=false;won=false;
    spawn();spawn();draw();ctx.state('滑动合并');};
  reset();
  const slide=row=>{let a=row.filter(v=>v),gain=0;
    for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;gain+=a[i];a.splice(i+1,1);}
    while(a.length<4)a.push(0);return{a,gain};};
  const move=d=>{if(dead)return;const before=JSON.stringify(grid);let gain=0;
    for(let i=0;i<4;i++){
      let line=d==='left'||d==='right'?grid[i].slice():grid.map(r=>r[i]);
      if(d==='right'||d==='down')line.reverse();
      const r=slide(line);gain+=r.gain;let a=r.a;
      if(d==='right'||d==='down')a.reverse();
      for(let j=0;j<4;j++){if(d==='left'||d==='right')grid[i][j]=a[j];else grid[j][i]=a[j];}}
    if(JSON.stringify(grid)===before)return;
    score+=gain;spawn();draw();vibrate(8);
    if(!won&&grid.flat().includes(2048)){won=true;ctx.end('凑出 2048！','得分 '+score+'，可以继续冲更高。',score,true);return;}
    const canMove=empty().length>0||grid.some((r,y)=>r.some((v,x)=>(x<3&&v===grid[y][x+1])||(y<3&&v===grid[y+1][x])));
    if(!canMove){dead=true;ctx.end('无路可走','最终得分 '+score+'，最大数字 '+Math.max(...grid.flat())+'。',score,false);}
  };
  swipe(ctx,bd,move);
  ctx.key(e=>{const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];
    if(m){e.preventDefault();move(m);}});
  padBtns(ctx,[null,['↑',()=>move('up'),'上'],null,['←',()=>move('left'),'左'],['↓',()=>move('down'),'下'],['→',()=>move('right'),'右']]);
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
