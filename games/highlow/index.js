// highlow 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const SUITS=['♠','♥','♦','♣'];
  const cardEl=h('div');cardEl.style.cssText='width:132px;height:186px;margin:14px auto;border-radius:16px;'+
    'background:linear-gradient(160deg,#fff,#e0f2fe);border:1px solid var(--stroke);display:grid;place-items:center;'+
    'box-shadow:var(--shadow);transition:transform .35s var(--spring)';
  ctx.root.appendChild(cardEl);
  const msg=gMsg(ctx,'下一张比这张大还是小？');
  let deck,cur,streak,dead;
  const label=v=>v===1?'A':v===11?'J':v===12?'Q':v===13?'K':String(v);
  const show=(v,s)=>{cardEl.innerHTML='<div style="text-align:center;color:'+
    (s==='♥'||s==='♦'?'#e11d48':'#0b2447')+'"><div style="font-size:52px;font-weight:800;line-height:1">'+
    label(v)+'</div><div style="font-size:40px">'+s+'</div></div>';
    cardEl.style.transform='rotateY(0) scale(1)';};
  const reset=()=>{deck=shuffle(Array.from({length:52},(_,i)=>({v:i%13+1,s:SUITS[(i/13)|0]})));
    cur=deck.pop();streak=0;dead=false;show(cur.v,cur.s);
    ctx.score(0);ctx.state('连对 0 次');msg.textContent='下一张比这张大还是小？（相同不算错）';};
  const guess=dir=>{if(dead)return;const next=deck.pop();
    cardEl.style.transform='rotateY(88deg) scale(.94)';
    ctx.after(170,()=>{show(next.v,next.s);
      if(next.v===cur.v){msg.textContent='一样大，不算错，继续猜';cur=next;vibrate(8);return;}
      const right=dir==='high'?next.v>cur.v:next.v<cur.v;
      cur=next;
      if(right){streak++;ctx.score(streak);ctx.state('连对 '+streak+' 次');
        msg.textContent='猜对了！连对 '+streak+' 次';vibrate(12);
        if(streak>=12){dead=true;ctx.end('连对 12 次！','高低牌挑战完成。',streak,true);}}
      else{dead=true;vibrate(28);
        ctx.end('猜错了','连对了 '+streak+' 次，下一张是 '+label(next.v)+'。',streak,streak>=6);}});};
  gBtns(ctx,[['猜小 ↓',()=>guess('low')],['猜大 ↑',()=>guess('high'),true]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
