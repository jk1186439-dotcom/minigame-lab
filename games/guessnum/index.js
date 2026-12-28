// guessnum 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  let answer,tries,lo,hi,dead;
  const msg=h('div','bigmsg','我想了一个 1-100 的数');ctx.root.appendChild(msg);
  const range=h('div','submsg','范围 1 - 100');ctx.root.appendChild(range);
  const row=h('div');row.style.cssText='display:flex;gap:10px';ctx.root.appendChild(row);
  const input=h('input','gin');input.type='number';input.inputMode='numeric';input.placeholder='输入猜测';
  const btn=h('button','btn btn-main','猜');
  row.append(input,btn);
  const hist=h('div','submsg','');ctx.root.appendChild(hist);
  const reset=()=>{answer=rnd(1,100);tries=0;lo=1;hi=100;dead=false;
    msg.textContent='我想了一个 1-100 的数';range.textContent='范围 1 - 100';
    hist.textContent='';input.value='';ctx.score(0);ctx.state('进行中');};
  reset();
  const guess=()=>{if(dead)return;const v=parseInt(input.value,10);
    if(!v||v<1||v>100){toast('请输入 1-100 的整数','qmark');return;}
    tries++;ctx.score(tries);input.value='';
    hist.textContent='已猜：'+v+(hist.textContent?' · '+hist.textContent.replace('已猜：',''):'');
    if(v===answer){dead=true;vibrate(16);
      ctx.end('猜中了！','答案就是 '+answer+'，共猜 '+tries+' 次。',tries,true);}
    else if(v<answer){lo=Math.max(lo,v+1);msg.textContent=v+' 太小了，再大一点';vibrate(8);}
    else{hi=Math.min(hi,v-1);msg.textContent=v+' 太大了，再小一点';vibrate(8);}
    range.textContent='范围 '+lo+' - '+hi;input.focus();};
  ctx.on(btn,'click',guess);
  ctx.on(input,'keydown',e=>{if(e.key==='Enter')guess();});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
