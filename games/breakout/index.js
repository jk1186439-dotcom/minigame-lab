// breakout 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=420,{cv,g}=makeCanvas(ctx,W,H);
  let px,ball,bricks,score,lives,dead,started;
  const reset=()=>{px=W/2;ball={x:W/2,y:H-60,vx:2.6,vy:-3.4};score=0;lives=3;dead=false;started=false;
    bricks=[];for(let r=0;r<5;r++)for(let c=0;c<7;c++)bricks.push({x:8+c*47,y:36+r*24,w:43,h:19,on:true,c:['#fb7185','#fb923c','#fbbf24','#34d399','#38bdf8'][r]});
    ctx.score(0);ctx.state('点屏幕开始');};
  reset();
  ctx.on(cv,'pointerdown',e=>{started=true;ctx.state('进行中');px=clamp(cvPos(e).x,42,W-42);});
  ctx.on(cv,'pointermove',e=>{if(e.buttons||e.pointerType==='touch')px=clamp(cvPos(e).x,42,W-42);});
  function cvPos(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
  ctx.key(e=>{if(e.key==='ArrowLeft'){e.preventDefault();px=clamp(px-26,42,W-42);started=true;}
    if(e.key==='ArrowRight'){e.preventDefault();px=clamp(px+26,42,W-42);started=true;}});
  ctx.raf(dt=>{const k=dt/16.7;
    if(started&&!dead){ball.x+=ball.vx*k;ball.y+=ball.vy*k;
      if(ball.x<8||ball.x>W-8)ball.vx*=-1;
      if(ball.y<8)ball.vy=Math.abs(ball.vy);
      if(ball.y>H-38&&ball.y<H-24&&Math.abs(ball.x-px)<48&&ball.vy>0){
        ball.vy=-Math.abs(ball.vy)*1.02;ball.vx=clamp((ball.x-px)/48*4.2,-4.5,4.5);vibrate(6);}
      for(const b of bricks){if(b.on&&ball.x>b.x-6&&ball.x<b.x+b.w+6&&ball.y>b.y-6&&ball.y<b.y+b.h+6){
        b.on=false;ball.vy*=-1;score+=10;ctx.score(score);break;}}
      if(bricks.every(b=>!b.on)){dead=true;ctx.end('全部击碎！','得分 '+score+'，剩余 '+lives+' 条命。',score,true);}
      if(ball.y>H+10){lives--;vibrate(25);
        if(lives<=0){dead=true;ctx.end('游戏结束','得分 '+score+'，还剩 '+bricks.filter(b=>b.on).length+' 块砖。',score,false);}
        else{started=false;ball={x:px,y:H-60,vx:2.6,vy:-3.4};ctx.state('剩 '+lives+' 命，点屏幕继续');}}
    }else if(!dead){ball.x=px;ball.y=H-46;}
    g.clearRect(0,0,W,H);g.fillStyle='rgba(56,189,248,.10)';g.fillRect(0,0,W,H);
    bricks.forEach(b=>{if(!b.on)return;g.fillStyle=b.c;g.beginPath();g.roundRect(b.x,b.y,b.w,b.h,5);g.fill();});
    const gr=g.createLinearGradient(px-42,0,px+42,0);gr.addColorStop(0,'#38bdf8');gr.addColorStop(1,'#818cf8');
    g.fillStyle=gr;g.beginPath();g.roundRect(px-42,H-32,84,12,6);g.fill();
    g.fillStyle='#fbbf24';g.beginPath();g.arc(ball.x,ball.y,7,0,7);g.fill();
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
