// memory 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const ICONS=['heart','star','sun','moon','bolt','fruit','gem','bubble'];
  P.star=P.star||'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>';
  const deck=shuffle([...ICONS,...ICONS].map((ic,i)=>({ic,key:i%8})));
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(4,68px)';ctx.root.appendChild(bd);
  let open=[],matched=0,steps=0,lock=false;
  ctx.score(0);ctx.state('翻开配对');
  deck.forEach(card=>{const c=h('button','cell');c.style.cssText='width:68px;height:68px';
    c.innerHTML='<span style="opacity:.55">'+icon('qmark',26)+'</span>';bd.appendChild(c);
    ctx.on(c,'click',()=>{if(lock||c.dataset.done||open.includes(c))return;
      c.innerHTML=icon(card.ic,32);c.style.color='var(--accent)';
      c.style.background='var(--cell2)';open.push(c);c._key=card.key;vibrate(6);
      if(open.length===2){steps++;ctx.score(steps);lock=true;
        const[a,b]=open;
        if(a._key===b._key){a.dataset.done=b.dataset.done=1;
          a.style.background=b.style.background='linear-gradient(135deg,rgba(52,211,153,.5),rgba(56,189,248,.5))';
          matched++;open=[];lock=false;vibrate(14);
          if(matched===8)ctx.end('全部配对！','共用了 '+steps+' 步（理论最少 8 步）。',steps,true);}
        else setTimeout(()=>{[a,b].forEach(x=>{x.innerHTML='<span style="opacity:.55">'+icon('qmark',26)+'</span>';
          x.style.background='var(--cell)';x.style.color='var(--text)';});
          open=[];lock=false;},720);}});});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
