// klotski 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  let tiles,steps,dead;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(4,66px)';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<16;i++){const c=h('button','cell');c.style.cssText='width:66px;height:66px;font-size:22px';
    bd.appendChild(c);cells.push(c);
    ctx.on(c,'click',()=>tap(i));}
  const reset=()=>{tiles=[...Array(15).keys()].map(i=>i+1).concat(0);
    /* 随机合法滑动打乱，保证可解 */
    let blank=15,last=-1;
    for(let s=0;s<160;s++){const x=blank%4,y=(blank/4)|0;
      const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[x+dx,y+dy])
        .filter(([nx,ny])=>nx>=0&&ny>=0&&nx<4&&ny<4).map(([nx,ny])=>ny*4+nx)
        .filter(i=>i!==last);
      const pick=opts[rnd(0,opts.length-1)];last=blank;
      [tiles[blank],tiles[pick]]=[tiles[pick],tiles[blank]];blank=pick;}
    steps=0;dead=false;draw();ctx.state('进行中');};
  function draw(){tiles.forEach((v,i)=>{const c=cells[i];c.textContent=v||'';
      const ok=v===i+1;
      c.style.background=!v?'transparent':ok?'linear-gradient(135deg,#34d399,#38bdf8)':'var(--cell2)';
      c.style.color=ok?'#fff':'var(--text)';c.style.borderColor=!v?'transparent':'var(--stroke)';});
    ctx.score(steps);}
  function tap(i){if(dead)return;const blank=tiles.indexOf(0);
    const dx=Math.abs(i%4-blank%4),dy=Math.abs(((i/4)|0)-((blank/4)|0));
    if(dx+dy!==1)return;
    [tiles[blank],tiles[i]]=[tiles[i],tiles[blank]];steps++;draw();vibrate(6);
    if(tiles.every((v,j)=>v===(j+1)%16)){dead=true;
      ctx.end('排列完成！','共用了 '+steps+' 步。',steps,true);}}
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
