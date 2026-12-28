// aim 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const zone=h('div');zone.style.cssText='position:relative;height:340px;border-radius:18px;background:var(--cell);border:1px solid var(--stroke);overflow:hidden';
  ctx.root.appendChild(zone);
  const msg=h('div','bigmsg','点开始，30 秒点靶心');ctx.root.appendChild(msg);
  const bs=h('div','gbtns');const startBtn=h('button','btn btn-main','开始');
  bs.appendChild(startBtn);ctx.root.appendChild(bs);
  let score,hits,time,dead=true,target=null,tickT=null;
  ctx.score(0);ctx.state('待开始');
  function place(){if(target)target.remove();
    const size=rnd(44,62);
    target=h('button');target.setAttribute('aria-label','靶子');
    target.style.cssText='position:absolute;width:'+size+'px;height:'+size+'px;border-radius:50%;color:#e11d48;'+
      'left:'+rnd(4,Math.max(8,zone.clientWidth-size-8))+'px;top:'+rnd(4,340-size-8)+'px';
    target.innerHTML=icon('target',size);
    target.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();
      if(dead)return;
      const r=target.getBoundingClientRect();
      const d=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))/(r.width/2);
      const gain=d<.34?30:d<.67?20:10;
      score+=gain;hits++;ctx.score(score);msg.textContent='命中 +'+gain+'（共 '+hits+' 发）';
      vibrate(9);place();});
    zone.appendChild(target);}
  ctx.on(startBtn,'click',()=>{score=0;hits=0;time=30;dead=false;
    ctx.score(0);ctx.state('剩 30 秒');msg.textContent='点靶心！越准分越高';
    startBtn.textContent='重新开始';place();
    if(tickT)clearInterval(tickT);
    tickT=ctx.every(1000,()=>{if(dead)return;time--;ctx.state('剩 '+time+' 秒');
      if(time<=0){dead=true;if(target)target.remove();
        ctx.end('时间到','命中 '+hits+' 发，得分 '+score+'。',score,score>=400);}});});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
