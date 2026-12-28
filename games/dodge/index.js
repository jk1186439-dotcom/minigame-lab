// dodge 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=440,{cv,g}=makeCanvas(ctx,W,H);
  let ship,rocks,stars,score,lives,dead,frame,inv;
  const reset=()=>{ship={x:W/2,y:H-70};rocks=[];stars=[];score=0;lives=3;dead=false;frame=0;inv=0;
    ctx.score(0);ctx.state('拖动飞船躲陨石');};
  reset();
  const moveTo=e=>{const r=cv.getBoundingClientRect();const t=e.touches?e.touches[0]:e;
    ship.x=clamp((t.clientX-r.left)/r.width*W,20,W-20);
    ship.y=clamp((t.clientY-r.top)/r.height*H-26,70,H-26);};
  ctx.on(cv,'pointerdown',moveTo);
  ctx.on(cv,'pointermove',e=>{if(e.buttons||e.pointerType==='touch')moveTo(e);});
  ctx.key(e=>{const s=24;
    if(e.key==='ArrowLeft'){e.preventDefault();ship.x=clamp(ship.x-s,20,W-20);}
    if(e.key==='ArrowRight'){e.preventDefault();ship.x=clamp(ship.x+s,20,W-20);}
    if(e.key==='ArrowUp'){e.preventDefault();ship.y=clamp(ship.y-s,70,H-26);}
    if(e.key==='ArrowDown'){e.preventDefault();ship.y=clamp(ship.y+s,70,H-26);}});
  ctx.raf(dt=>{const k=dt/16.7;frame+=k;
    if(!dead){score+=k*0.4;ctx.score(Math.floor(score));
      if(frame%Math.max(20,44-score/36)<k)
        rocks.push({x:rnd(18,W-18),y:-24,r:rnd(12,24),vy:2.3+Math.random()*2+score/650,rot:Math.random()*7});
      if(frame%210<k)stars.push({x:rnd(24,W-24),y:-18,vy:2.6});
      rocks.forEach(r=>{r.y+=r.vy*k;r.rot+=.02*k;});
      stars.forEach(s=>s.y+=s.vy*k);
      rocks=rocks.filter(r=>r.y<H+34);stars=stars.filter(s=>s.y<H+24);
      stars=stars.filter(s=>{if(Math.hypot(s.x-ship.x,s.y-ship.y)<30){
        score+=50;ctx.score(Math.floor(score));vibrate(10);return false;}return true;});
      if(inv>0)inv-=k;
      if(inv<=0&&rocks.some(r=>Math.hypot(r.x-ship.x,r.y-ship.y)<r.r+15)){
        lives--;inv=110;vibrate(30);rocks=[];
        if(lives<=0){dead=true;ctx.end('飞船被击毁','存活得分 '+Math.floor(score)+'。',Math.floor(score),false);}
        else ctx.state('被击中，剩 '+lives+' 条命');}
    }
    g.clearRect(0,0,W,H);g.fillStyle='#07142e';g.fillRect(0,0,W,H);
    g.fillStyle='rgba(255,255,255,.8)';
    for(let i=0;i<40;i++)g.fillRect((i*83)%W,((i*57)+frame*(1+i%3))%H,2,2);
    rocks.forEach(r=>{g.save();g.translate(r.x,r.y);g.rotate(r.rot);
      g.fillStyle='#78716c';g.beginPath();
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2,rr=r.r*(0.78+((i*37)%10)/38);
        g[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr);}
      g.closePath();g.fill();
      g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(-r.r/3,-r.r/4,r.r/3.4,0,7);g.fill();g.restore();});
    g.fillStyle='#fbbf24';stars.forEach(s=>{g.beginPath();
      for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?6:14;
        g[i?'lineTo':'moveTo'](s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr);}g.fill();});
    if(!(inv>0&&Math.floor(frame/5)%2)){
      const gr=g.createLinearGradient(ship.x,ship.y-22,ship.x,ship.y+18);
      gr.addColorStop(0,'#38bdf8');gr.addColorStop(1,'#818cf8');g.fillStyle=gr;g.beginPath();
      g.moveTo(ship.x,ship.y-23);g.lineTo(ship.x-18,ship.y+15);g.lineTo(ship.x,ship.y+7);
      g.lineTo(ship.x+18,ship.y+15);g.fill();
      g.fillStyle='#fbbf24';g.beginPath();g.ellipse(ship.x,ship.y+17,5,7+Math.sin(frame)*2.5,0,0,7);g.fill();}
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
