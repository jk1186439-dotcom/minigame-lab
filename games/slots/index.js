// slots 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const SYMS=[['7','#e11d48',50],['★','#f59e0b',30],['◆','#0284c7',20],
    ['♥','#fb7185',15],['♣','#059669',12],['●','#7c3aed',10]];
  const wrap=h('div');wrap.style.cssText='display:flex;gap:10px;justify-content:center;margin:16px 0';
  ctx.root.appendChild(wrap);
  const reels=SYMS.slice(0,3).map(()=>{const d=h('div');
    d.style.cssText='width:88px;height:104px;border-radius:18px;background:var(--cell);'+
      'border:2px solid var(--stroke);display:grid;place-items:center;font-size:52px;font-weight:800';
    wrap.appendChild(d);return d;});
  const msg=gMsg(ctx,'每转押 10 筹码，三连大奖、两连小奖');
  let chips,spinning,dead;
  const show=(i,s)=>{reels[i].textContent=SYMS[s][0];reels[i].style.color=SYMS[s][1];};
  const reset=()=>{chips=100;spinning=false;dead=false;
    [0,1,2].forEach(i=>show(i,rnd(0,5)));
    ctx.score(chips);ctx.state('筹码 100');msg.textContent='每转押 10 筹码，三连大奖、两连小奖';};
  const spin=()=>{if(dead||spinning)return;
    if(chips<10){dead=true;ctx.end('筹码不够了','最终筹码 '+chips+'。',chips,false);return;}
    chips-=10;ctx.score(chips);spinning=true;vibrate(10);
    const final=[0,1,2].map(()=>{const r=Math.random();
      return r<.06?0:r<.18?1:r<.36?2:r<.58?3:r<.8?4:5;});
    let n=0;const iv=ctx.every(80,()=>{n++;
      reels.forEach((_,i)=>{if(n<8+i*4)show(i,rnd(0,5));else show(i,final[i]);});
      if(n>=16){clearInterval(iv);spinning=false;
        let win=0;
        if(final[0]===final[1]&&final[1]===final[2])win=SYMS[final[0]][2]*2;
        else if(final[0]===final[1]||final[1]===final[2]||final[0]===final[2])win=15;
        chips+=win;ctx.score(chips);ctx.state('筹码 '+chips);
        msg.textContent=win>=100?'三连大奖！+'+win:win?'两连中奖 +'+win:'没中，再试试';
        vibrate(win?[14,40,14]:16);
        if(chips<10){dead=true;ctx.after(600,()=>
          ctx.end('筹码用完了','老虎机最终筹码 '+chips+'。',chips,false));}}});};
  const cash=()=>{if(dead||spinning)return;dead=true;
    ctx.end('收手离场','带走 '+chips+' 筹码。',chips,chips>100);};
  gBtns(ctx,[['拉杆（押10）',spin,true],['收手结算',cash]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
