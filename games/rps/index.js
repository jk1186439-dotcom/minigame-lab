// rps 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const NAMES=['石头','剪刀','布'],IC=['target','x','cards'];
  const vs=h('div','bigmsg','选一个出拳，先赢 5 局');ctx.root.appendChild(vs);
  const stage2=h('div');stage2.style.cssText='display:flex;justify-content:center;gap:26px;margin:16px 0';
  const mk=label=>{const w=h('div');w.style.textAlign='center';
    const c=h('div','cell');c.style.cssText='width:92px;height:92px;border-radius:26px;font-size:15px;font-weight:800';
    c.textContent='?';w.appendChild(c);
    w.appendChild(h('div','submsg',label));stage2.appendChild(w);return c;};
  const mine=mk('你'),theirs=mk('电脑');ctx.root.appendChild(stage2);
  const bs=h('div','gbtns');ctx.root.appendChild(bs);
  let wins=0,losses=0,dead=false,busy=false;
  ctx.score(0);ctx.state('0 : 0');
  NAMES.forEach((n,i)=>{const b=h('button','btn btn-main',icon(IC[i],18)+n);b.style.flex='1';
    ctx.on(b,'click',()=>{if(dead||busy)return;busy=true;
      mine.textContent='…';theirs.textContent='…';
      let t=0;const spin=ctx.every(90,()=>{theirs.innerHTML=icon(IC[rnd(0,2)],40);
        if(++t>6){clearInterval(spin);settle(i);}});});
    bs.appendChild(b);});
  function settle(i){const ai=rnd(0,2);busy=false;
    mine.innerHTML=icon(IC[i],40);theirs.innerHTML=icon(IC[ai],40);
    const r=(i-ai+3)%3;
    if(r===0)vs.textContent='平局！都是'+NAMES[i];
    else if(r===2){wins++;vs.textContent=NAMES[i]+' 赢 '+NAMES[ai]+'，你得分！';vibrate(14);}
    else{losses++;vs.textContent=NAMES[ai]+' 赢 '+NAMES[i]+'，电脑得分';vibrate(22);}
    ctx.score(wins);ctx.state(wins+' : '+losses);
    if(wins>=5){dead=true;ctx.end('你赢了！','比分 '+wins+' : '+losses+'。',wins,true);}
    else if(losses>=5){dead=true;ctx.end('电脑获胜','比分 '+wins+' : '+losses+'。',wins,false);}}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
