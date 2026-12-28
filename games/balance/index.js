// balance 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,400);
  const msg=gMsg(ctx,'拖动左右倾斜木板，别让小球掉下去');
  let x,v,tilt,dead,started,t0,frame;
  const reset=()=>{x=180;v=0;tilt=0;dead=true;started=false;frame=0;
    ctx.score(0);ctx.state('待开始');draw();};
  function draw(){g.clearRect(0,0,360,400);
    g.save();g.translate(180,268);g.rotate(tilt);
    g.fillStyle='#b45309';g.beginPath();g.roundRect(-138,-9,276,18,9);g.fill();
    g.fillStyle='#92400e';g.fillRect(-138,-9,14,18);g.fillRect(124,-9,14,18);
    const bx=x-180,by=-9-17;
    g.fillStyle='#e11d48';g.beginPath();g.arc(bx,by,17,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(bx-6,by-6,5,0,7);g.fill();
    g.restore();
    g.fillStyle='#64748b';g.beginPath();
    g.moveTo(180,282);g.lineTo(146,340);g.lineTo(214,340);g.closePath();g.fill();
    g.fillStyle='rgba(100,116,139,.5)';g.font='600 13px sans-serif';g.textAlign='center';
    g.fillText('◀ 拖动倾斜 ▶',180,376);}
  const start=()=>{x=180;v=0;tilt=0;dead=false;started=true;t0=performance.now();frame=0;
    ctx.state('保持平衡');msg.textContent='小球会自己滚动，及时纠偏';};
  ctx.raf(dt=>{if(started&&!dead){const k=dt/16.7;frame+=k;
      const disturb=Math.sin(frame*.021)*.012+Math.sin(frame*.007)*.01;
      v+=(tilt*.34+disturb)*k;v*=.992;x+=v*k;
      const sec=Math.floor((performance.now()-t0)/1000);
      ctx.score(sec);ctx.state('坚持 '+sec+' 秒');
      if(x<48||x>312){dead=true;started=false;
        ctx.end('小球掉下去了','坚持了 '+sec+' 秒。',sec,sec>=30);}}
    draw();});
  let dragging=false,lastX=0;
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();
    try{cv.setPointerCapture(e.pointerId);}catch(_){}
    dragging=true;lastX=e.clientX;if(!started)start();});
  ctx.on(cv,'pointermove',e=>{if(!dragging)return;e.preventDefault();
    tilt=clamp(tilt+(e.clientX-lastX)*.0035,-.32,.32);lastX=e.clientX;});
  ctx.on(cv,'pointerup',()=>{dragging=false;});
  ctx.key(e=>{if(e.key==='ArrowLeft'){e.preventDefault();tilt=clamp(tilt-.05,-.32,.32);}
    if(e.key==='ArrowRight'){e.preventDefault();tilt=clamp(tilt+.05,-.32,.32);}});
  gBtns(ctx,[['开始平衡',start,true],
    ['◀ 左倾',()=>{tilt=clamp(tilt-.07,-.32,.32);}],
    ['右倾 ▶',()=>{tilt=clamp(tilt+.07,-.32,.32);}]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
