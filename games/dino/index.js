// dino 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=300,{cv,g}=makeCanvas(ctx,W,H);
  let y,vy,jumps,obs,score,dead,speed,frame;
  const GY=H-52;
  const reset=()=>{y=GY;vy=0;jumps=0;obs=[];score=0;dead=false;speed=4.2;frame=0;ctx.score(0);ctx.state('点击跳跃');};
  reset();
  const jump=()=>{if(dead)return;if(jumps<2){vy=jumps?-10.5:-12.5;jumps++;vibrate(5);}};
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();jump();});
  ctx.key(e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();jump();}});
  ctx.raf(dt=>{const k=dt/16.7;frame+=k;
    if(!dead){vy+=0.62*k;y+=vy*k;if(y>=GY){y=GY;vy=0;jumps=0;}
      speed=4.2+score/260;score+=k*0.55;ctx.score(Math.floor(score));
      if(frame%Math.max(52,92-score/14)<k&&Math.random()<.85)obs.push({x:W+16,w:rnd(15,26),hh:rnd(28,46)});
      obs.forEach(o=>o.x-=speed*k);obs=obs.filter(o=>o.x>-40);
      if(obs.some(o=>o.x<66&&o.x+o.w>38&&y>GY-o.hh+8)){dead=true;
        ctx.end('撞上仙人掌','跑了 '+Math.floor(score)+' 分。',Math.floor(score),false);}
    }
    g.clearRect(0,0,W,H);
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'rgba(56,189,248,.28)');sky.addColorStop(1,'rgba(251,191,36,.16)');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle='#fbbf24';g.beginPath();g.arc(W-52,48,21,0,7);g.fill();
    g.strokeStyle='rgba(120,90,40,.55)';g.lineWidth=3;g.beginPath();g.moveTo(0,GY+34);g.lineTo(W,GY+34);g.stroke();
    obs.forEach(o=>{g.fillStyle='#059669';g.beginPath();g.roundRect(o.x,GY+34-o.hh,o.w,o.hh,7);g.fill();
      g.beginPath();g.roundRect(o.x-7,GY+34-o.hh+10,7,15,3);g.fill();
      g.beginPath();g.roundRect(o.x+o.w,GY+34-o.hh+16,7,13,3);g.fill();});
    const run=Math.sin(frame*0.55)*6;
    g.fillStyle='#34d399';
    g.beginPath();g.roundRect(34,y-6,34,26,9);g.fill();
    g.beginPath();g.roundRect(56,y-26,22,20,7);g.fill();
    g.beginPath();g.moveTo(34,y+2);g.lineTo(16,y-8);g.lineTo(36,y+14);g.fill();
    g.fillRect(40,y+18,7,15+(y<GY?0:run));g.fillRect(56,y+18,7,15+(y<GY?0:-run));
    g.fillStyle='#0b2447';g.beginPath();g.arc(70,y-18,2.8,0,7);g.fill();
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
