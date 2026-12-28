// math 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  let answer,score,time,dead=true,tickT=null,buf='';
  const q=h('div','bigmsg','点开始，60 秒口算');q.style.fontSize='30px';ctx.root.appendChild(q);
  const disp=h('div','cell');disp.style.cssText='width:180px;height:52px;margin:8px auto;font-size:24px';
  disp.textContent='?';ctx.root.appendChild(disp);
  const pad=h('div','board');pad.style.gridTemplateColumns='repeat(3,76px)';pad.style.gap='9px';
  ctx.root.appendChild(pad);
  const bs=h('div','gbtns');const startBtn=h('button','btn btn-main','开始');
  bs.appendChild(startBtn);ctx.root.appendChild(bs);
  ctx.score(0);ctx.state('待开始');
  const next=()=>{const lv=score<60?1:score<140?2:3;
    const op=['+','-','×','÷'][rnd(0,lv===1?1:3)];
    let a,b;
    if(op==='+'){a=rnd(6,lv*38);b=rnd(6,lv*38);answer=a+b;}
    else if(op==='-'){a=rnd(15,lv*45);b=rnd(4,a);answer=a-b;}
    else if(op==='×'){a=rnd(3,lv*7);b=rnd(3,9);answer=a*b;}
    else{b=rnd(2,9);answer=rnd(2,12);a=b*answer;}
    q.textContent=a+' '+op+' '+b+' = ?';buf='';disp.textContent='?';};
  const press=k=>{if(dead)return;
    if(k==='⌫')buf=buf.slice(0,-1);
    else if(k==='✓'){if(buf==='')return;
      if(parseInt(buf,10)===answer){score+=10;ctx.score(score);vibrate(10);next();}
      else{time=Math.max(0,time-3);vibrate(26);q.classList.add('shake');
        setTimeout(()=>q.classList.remove('shake'),650);
        toast('答错了，-3 秒','x');buf='';}
    }
    else if(buf.length<5)buf+=k;
    disp.textContent=buf||'?';};
  ['1','2','3','4','5','6','7','8','9','⌫','0','✓'].forEach(k=>{
    const b=h('button','cell',k);b.style.cssText='width:76px;height:54px;font-size:21px';
    if(k==='✓'){b.style.background='linear-gradient(135deg,var(--accent),var(--accent2))';b.style.color='#fff';}
    pad.appendChild(b);ctx.on(b,'click',()=>press(k));});
  ctx.key(e=>{if(/^[0-9]$/.test(e.key))press(e.key);
    else if(e.key==='Backspace')press('⌫');
    else if(e.key==='Enter')press('✓');});
  ctx.on(startBtn,'click',()=>{score=0;time=60;dead=false;
    ctx.score(0);ctx.state('剩 60 秒');next();startBtn.textContent='重新开始';
    if(tickT)clearInterval(tickT);
    tickT=ctx.every(1000,()=>{if(dead)return;time--;ctx.state('剩 '+time+' 秒');
      if(time<=0){dead=true;ctx.end('时间到','口算得分 '+score+'（答对 '+(score/10)+' 题）。',score,score>=150);}});});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
