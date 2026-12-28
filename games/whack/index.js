// whack 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(3,88px)';bd.style.gap='12px';ctx.root.appendChild(bd);
  const msg=h('div','bigmsg','点开始，30 秒敲地鼠');ctx.root.appendChild(msg);
  const bs=h('div','gbtns');const startBtn=h('button','btn btn-main','开始');
  bs.appendChild(startBtn);ctx.root.appendChild(bs);
  const holes=[];
  for(let i=0;i<9;i++){const c=h('button','cell');
    c.style.cssText='width:88px;height:88px;border-radius:50%;background:radial-gradient(circle at 50% 65%,rgba(120,80,40,.55),var(--cell) 72%)';
    bd.appendChild(c);holes.push(c);
    ctx.on(c,'pointerdown',e=>{e.preventDefault();hit(i);});}
  let score,time,dead=true,active=new Map(),spawnT=null,tickT=null;
  ctx.score(0);ctx.state('待开始');
  function clearAll(){active.forEach(t=>clearTimeout(t));active.clear();
    holes.forEach(c=>c.innerHTML='');}
  function spawn(){if(dead)return;
    const free=holes.map((_,i)=>i).filter(i=>!active.has(i));
    if(free.length){const i=free[rnd(0,free.length-1)];
      const bomb=Math.random()<.16;
      holes[i].innerHTML='<span style="color:'+(bomb?'#334155':'#b45309')+'">'+icon(bomb?'mine':'whack',52)+'</span>';
      holes[i].dataset.bomb=bomb?'1':'';
      active.set(i,setTimeout(()=>{holes[i].innerHTML='';active.delete(i);},rnd(650,1050)));}
    spawnT=ctx.after(Math.max(330,620-time*7),spawn);}
  function hit(i){if(dead||!active.has(i))return;
    clearTimeout(active.get(i));active.delete(i);
    if(holes[i].dataset.bomb){score=Math.max(0,score-15);time=Math.max(0,time-2);
      msg.textContent='打到炸弹！-15 分 -2 秒';vibrate(30);}
    else{score+=10;msg.textContent='敲中！+10';vibrate(10);}
    holes[i].innerHTML='';ctx.score(score);}
  ctx.on(startBtn,'click',()=>{score=0;time=30;dead=false;clearAll();
    ctx.score(0);ctx.state('剩 30 秒');msg.textContent='敲它！别打炸弹';
    startBtn.textContent='重新开始';spawn();
    if(tickT)clearInterval(tickT);
    tickT=ctx.every(1000,()=>{if(dead)return;time--;ctx.state('剩 '+time+' 秒');
      if(time<=0){dead=true;clearAll();clearTimeout(spawnT);
        ctx.end('时间到','30 秒敲了 '+score+' 分。',score,score>=200);}});});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
