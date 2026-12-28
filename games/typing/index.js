// typing 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const SENT=['the quick brown fox jumps over the lazy dog','practice makes perfect every single day',
    'hello world this is a typing game','time and tide wait for no man',
    'knowledge is power guard it well','a journey of a thousand miles begins with a step',
    'better late than never but never late is better','actions speak louder than words'];
  const show=h('div');show.style.cssText='font-size:19px;font-weight:700;line-height:1.7;text-align:center;padding:14px;border-radius:16px;background:var(--cell);border:1px solid var(--stroke);letter-spacing:.4px';
  ctx.root.appendChild(show);
  const input=h('input','gin');input.placeholder='在这里照着打（英文）';input.autocomplete='off';
  input.style.marginTop='12px';ctx.root.appendChild(input);
  const msg=h('div','submsg','点开始后 60 秒计时，打完一句自动下一句');ctx.root.appendChild(msg);
  const bs=h('div','gbtns');const startBtn=h('button','btn btn-main','开始');
  bs.appendChild(startBtn);ctx.root.appendChild(bs);
  let target='',score=0,done=0,time=60,dead=true,tickT=null;
  ctx.score(0);ctx.state('待开始');
  const next=()=>{target=SENT[rnd(0,SENT.length-1)];input.value='';paint();};
  const paint=()=>{const v=input.value;
    show.innerHTML=[...target].map((ch,i)=>{
      const col=i>=v.length?'var(--muted)':v[i]===ch?'#059669':'#e11d48';
      return '<span style="color:'+col+'">'+(ch===' '?'&nbsp;':ch)+'</span>';}).join('');};
  ctx.on(input,'input',()=>{if(dead)return;paint();
    if(input.value===target){score+=target.length;done++;ctx.score(score);
      msg.textContent='打完第 '+done+' 句 +'+target.length+' 分';vibrate(12);next();}});
  ctx.on(startBtn,'click',()=>{score=0;done=0;time=60;dead=false;
    ctx.score(0);ctx.state('剩 60 秒');next();input.focus();
    startBtn.textContent='重新开始';
    if(tickT)clearInterval(tickT);
    tickT=ctx.every(1000,()=>{if(dead)return;time--;ctx.state('剩 '+time+' 秒');
      if(time<=0){dead=true;
        const partial=[...input.value].filter((ch,i)=>ch===target[i]).length;
        score+=partial;ctx.score(score);
        ctx.end('时间到','打对 '+score+' 个字符（完整 '+done+' 句）。',score,score>=150);}});});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
