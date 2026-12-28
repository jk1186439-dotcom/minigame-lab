// pong 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=400,{cv,g}=makeCanvas(ctx,W,H);
  let py,ay,ball,ps,as,dead,started;
  const serve=dir=>{ball={x:W/2,y:H/2,vx:3.4*dir,vy:rnd(-22,22)/10};};
  const reset=()=>{py=H/2;ay=H/2;ps=0;as=0;dead=false;started=false;serve(1);ctx.score('0 : 0');ctx.state('拖动左侧球拍');};
  reset();
  const moveTo=e=>{const r=cv.getBoundingClientRect();const t=e.touches?e.touches[0]:e;
    py=clamp((t.clientY-r.top)/r.height*H,42,H-42);started=true;ctx.state('进行中');};
  ctx.on(cv,'pointerdown',moveTo);ctx.on(cv,'pointermove',e=>{if(e.buttons||e.pointerType==='touch')moveTo(e);});
  ctx.key(e=>{if(e.key==='ArrowUp'){e.preventDefault();py=clamp(py-28,42,H-42);started=true;}
    if(e.key==='ArrowDown'){e.preventDefault();py=clamp(py+28,42,H-42);started=true;}});
  ctx.raf(dt=>{const k=dt/16.7;
    if(started&&!dead){
      ay+=clamp(ball.y-ay,-3.1*k,3.1*k);ay=clamp(ay,42,H-42);
      ball.x+=ball.vx*k;ball.y+=ball.vy*k;
      if(ball.y<9||ball.y>H-9)ball.vy*=-1;
      if(ball.x<34&&ball.x>18&&Math.abs(ball.y-py)<48&&ball.vx<0){
        ball.vx=Math.abs(ball.vx)*1.05;ball.vy=(ball.y-py)/48*4.4;vibrate(6);}
      if(ball.x>W-34&&ball.x<W-18&&Math.abs(ball.y-ay)<48&&ball.vx>0){
        ball.vx=-Math.abs(ball.vx)*1.05;ball.vy=(ball.y-ay)/48*4.4;}
      if(ball.x<-12){as++;point(-1);}
      if(ball.x>W+12){ps++;point(1);}
      function point(dir){ctx.score(ps+' : '+as);vibrate(14);
        if(ps>=7){dead=true;ctx.end('你赢了！','比分 '+ps+' : '+as+'，球拍大师。',ps,true);}
        else if(as>=7){dead=true;ctx.end('电脑获胜','比分 '+ps+' : '+as+'，再接再厉。',ps,false);}
        else serve(dir);}
    }
    g.clearRect(0,0,W,H);g.fillStyle='rgba(56,189,248,.10)';g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(140,180,240,.5)';g.setLineDash([7,9]);g.lineWidth=3;
    g.beginPath();g.moveTo(W/2,8);g.lineTo(W/2,H-8);g.stroke();g.setLineDash([]);
    const gr=g.createLinearGradient(0,py-42,0,py+42);gr.addColorStop(0,'#38bdf8');gr.addColorStop(1,'#818cf8');
    g.fillStyle=gr;g.beginPath();g.roundRect(18,py-42,13,84,7);g.fill();
    g.fillStyle='#fb7185';g.beginPath();g.roundRect(W-31,ay-42,13,84,7);g.fill();
    g.fillStyle='#fbbf24';g.beginPath();g.arc(ball.x,ball.y,8,0,7);g.fill();
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
