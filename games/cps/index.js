// cps 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const zone=h('button','cell');
  zone.style.cssText='width:100%;height:250px;border-radius:20px;font-size:20px;font-weight:800;text-align:center;padding:20px;line-height:1.6;color:#fff;background:linear-gradient(135deg,var(--accent),var(--accent2))';
  zone.innerHTML='点这里开始<br><small style="font-weight:500">10 秒狂点测手速</small>';
  ctx.root.appendChild(zone);
  let phase='idle',clicks=0,timer=null,tickT=null,left=10;
  ctx.score(0);ctx.state('待开始');
  ctx.on(zone,'pointerdown',e=>{e.preventDefault();
    if(phase==='idle'||phase==='done'){phase='run';clicks=1;left=10;
      zone.innerHTML='1';ctx.score(1);ctx.state('剩 10 秒');
      tickT=ctx.every(100,()=>{left=Math.max(0,left-.1);ctx.state('剩 '+left.toFixed(1)+' 秒');});
      timer=ctx.after(10000,()=>{phase='done';clearInterval(tickT);
        const cps=(clicks/10).toFixed(1);
        zone.innerHTML=clicks+' 次 · CPS '+cps+'<br><small style="font-weight:500">点这里再测一次</small>';
        ctx.state('完成');
        ctx.end('测试完成','10 秒点了 '+clicks+' 次，CPS '+cps+' 次/秒。',clicks,clicks>=60);});
    }else if(phase==='run'){clicks++;zone.textContent=clicks;ctx.score(clicks);}});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
