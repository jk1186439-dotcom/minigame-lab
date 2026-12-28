// schulte 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(5,62px)';bd.style.gap='6px';
  ctx.root.appendChild(bd);
  const msg=gMsg(ctx,'按 1→25 顺序点，越快越好');
  let next,t0,dead,started,tick;
  const reset=()=>{next=1;dead=false;started=false;
    ctx.score(0);ctx.state('待开始');msg.textContent='点 1 开始计时，按顺序点到 25';
    bd.innerHTML='';
    shuffle([...Array(25).keys()].map(i=>i+1)).forEach(n=>{
      const c=h('button','cell',String(n));
      c.style.cssText='width:62px;height:62px;font-size:22px';
      ctx.on(c,'pointerdown',e=>{e.preventDefault();tap(n,c);});
      bd.appendChild(c);});
    if(tick)clearInterval(tick);};
  function tap(n,c){if(dead)return;
    if(!started&&n===1){started=true;t0=performance.now();
      tick=ctx.every(100,()=>{if(!dead)ctx.score(
        Math.round((performance.now()-t0)/100)/10);});}
    if(n===next){c.style.background='linear-gradient(135deg,#34d399,#059669)';
      c.style.color='#fff';next++;vibrate(6);
      ctx.state('下一个 '+(next>25?'完成':next));
      if(next>25){dead=true;clearInterval(tick);
        const sec=Math.round((performance.now()-t0)/100)/10;
        ctx.score(sec);ctx.end('舒尔特完成！','25 格用时 '+sec+' 秒。',sec,sec<35);}}
    else{c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');
      msg.textContent='现在该点 '+next;vibrate(18);}}
  gBtns(ctx,[['重新洗牌',()=>reset(),true]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
