// flappy 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=440,{cv,g}=makeCanvas(ctx,W,H);
  let y,vy,pipes,score,dead,started,frame;
  const reset=()=>{y=H/2;vy=0;pipes=[];score=0;dead=false;started=false;frame=0;ctx.score(0);ctx.state('点击开始');};
  reset();
  const flap=()=>{if(dead)return;started=true;ctx.state('进行中');vy=-7.6;vibrate(5);};
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();flap();});
  ctx.key(e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();flap();}});
  ctx.raf(dt=>{const k=dt/16.7;frame+=k;
    if(started&&!dead){vy+=0.42*k;y+=vy*k;
      if(frame>95){frame=0;const gapY=rnd(110,H-170);pipes.push({x:W+10,gapY,passed:false});}
      pipes.forEach(p=>{p.x-=2.5*k;
        if(!p.passed&&p.x<70){p.passed=true;score++;ctx.score(score);vibrate(8);}
        if(p.x<88&&p.x+58>58&&(y-13<p.gapY-58||y+13>p.gapY+58))die();});
      pipes=pipes.filter(p=>p.x>-70);
      if(y>H-16||y<12)die();
    }
    function die(){if(dead)return;dead=true;ctx.end('游戏结束','穿过了 '+score+' 对管道。',score,false);}
    g.clearRect(0,0,W,H);
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'rgba(56,189,248,.25)');sky.addColorStop(1,'rgba(129,140,248,.12)');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    pipes.forEach(p=>{g.fillStyle='#34d399';
      g.beginPath();g.roundRect(p.x,-4,58,p.gapY-54,8);g.fill();
      g.beginPath();g.roundRect(p.x,p.gapY+58,58,H-p.gapY-58+4,8);g.fill();});
    g.save();g.translate(72,y);g.rotate(clamp(vy*0.05,-.5,.9));
    g.fillStyle='#fbbf24';g.beginPath();g.arc(0,0,15,0,7);g.fill();
    g.fillStyle='#fb923c';g.beginPath();g.moveTo(12,-2);g.lineTo(23,2);g.lineTo(12,6);g.fill();
    g.fillStyle='#0b2447';g.beginPath();g.arc(5,-5,2.6,0,7);g.fill();
    g.fillStyle='#f59e0b';g.beginPath();g.ellipse(-5,3,9,6,-.4,0,7);g.fill();g.restore();
    g.fillStyle='rgba(52,211,153,.5)';g.fillRect(0,H-10,W,10);
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
