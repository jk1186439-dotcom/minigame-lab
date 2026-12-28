// simon 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const COLS=['#fb7185','#38bdf8','#fbbf24','#34d399'];
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(2,118px)';bd.style.gap='12px';ctx.root.appendChild(bd);
  const msg=h('div','bigmsg','点开始，看顺序');ctx.root.appendChild(msg);
  const bs=h('div','gbtns');const startBtn=h('button','btn btn-main','开始');
  bs.appendChild(startBtn);ctx.root.appendChild(bs);
  let seq=[],input=[],round=0,playing=false,dead=false;
  const pads=COLS.map((c,i)=>{const b=h('button','cell');
    b.style.cssText='width:118px;height:118px;border-radius:26px;background:'+c+';opacity:.45;border:none';
    bd.appendChild(b);
    ctx.on(b,'click',()=>{if(playing||dead||!seq.length)return;flash(i);input.push(i);vibrate(8);
      const pos=input.length-1;
      if(input[pos]!==seq[pos]){dead=true;
        ctx.end('记错了','坚持到第 '+round+' 轮。',round,false);return;}
      if(input.length===seq.length){round++;ctx.score(round);msg.textContent='答对！下一轮…';
        ctx.after(750,nextRound);}});
    return b;});
  function flash(i){pads[i].style.opacity='1';pads[i].style.transform='scale(1.05)';
    setTimeout(()=>{pads[i].style.opacity='.45';pads[i].style.transform='';},330);}
  function nextRound(){if(dead)return;seq.push(rnd(0,3));input=[];playing=true;
    msg.textContent='记住顺序（共 '+seq.length+' 步）';ctx.state('第 '+(round+1)+' 轮');
    seq.forEach((v,i)=>ctx.after(520*(i+1),()=>flash(v)));
    ctx.after(520*seq.length+420,()=>{playing=false;msg.textContent='轮到你了，按顺序点';});}
  ctx.on(startBtn,'click',()=>{seq=[];round=0;dead=false;ctx.score(0);
    startBtn.textContent='重新开始';nextRound();});
  ctx.score(0);ctx.state('待开始');
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
