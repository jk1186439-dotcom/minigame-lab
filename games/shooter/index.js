// shooter 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=440,{cv,g}=makeCanvas(ctx,W,H);
  let ship,bullets,enemies,ebullets,score,lives,dead,frame,inv;
  const reset=()=>{ship={x:W/2,y:H-56};bullets=[];enemies=[];ebullets=[];score=0;lives=3;dead=false;frame=0;inv=0;
    ctx.score(0);ctx.state('拖动战机');};
  reset();
  const moveTo=e=>{const r=cv.getBoundingClientRect();const t=e.touches?e.touches[0]:e;
    ship.x=clamp((t.clientX-r.left)/r.width*W,20,W-20);
    ship.y=clamp((t.clientY-r.top)/r.height*H-30,60,H-30);};
  ctx.on(cv,'pointerdown',moveTo);ctx.on(cv,'pointermove',e=>{if(e.buttons||e.pointerType==='touch')moveTo(e);});
  ctx.key(e=>{const s=22;if(e.key==='ArrowLeft'){e.preventDefault();ship.x=clamp(ship.x-s,20,W-20);}
    if(e.key==='ArrowRight'){e.preventDefault();ship.x=clamp(ship.x+s,20,W-20);}
    if(e.key==='ArrowUp'){e.preventDefault();ship.y=clamp(ship.y-s,60,H-30);}
    if(e.key==='ArrowDown'){e.preventDefault();ship.y=clamp(ship.y+s,60,H-30);}});
  ctx.raf(dt=>{const k=dt/16.7;frame+=k;
    if(!dead){
      if(frame%9<k)bullets.push({x:ship.x,y:ship.y-20});
      if(frame%Math.max(26,52-score/60)<k)enemies.push({x:rnd(26,W-26),y:-24,vy:1.6+Math.random()*1.4+score/900,hp:score>600?2:1});
      bullets.forEach(b=>b.y-=8*k);bullets=bullets.filter(b=>b.y>-12);
      enemies.forEach(en=>{en.y+=en.vy*k;if(Math.random()<.006*k)ebullets.push({x:en.x,y:en.y+16,vy:3.4});});
      ebullets.forEach(b=>b.y+=b.vy*k);ebullets=ebullets.filter(b=>b.y<H+12);
      bullets.forEach(b=>enemies.forEach(en=>{if(Math.abs(b.x-en.x)<20&&Math.abs(b.y-en.y)<18){b.y=-99;en.hp--;
        if(en.hp<=0){en.y=H+99;score+=20;ctx.score(score);vibrate(6);}}}));
      enemies=enemies.filter(en=>en.y<H+40);
      if(inv>0)inv-=k;
      const hurt=inv<=0&&(enemies.some(en=>Math.abs(en.x-ship.x)<30&&Math.abs(en.y-ship.y)<30)||
        ebullets.some(b=>Math.abs(b.x-ship.x)<15&&Math.abs(b.y-ship.y)<17));
      if(hurt){lives--;inv=110;vibrate(30);ebullets=[];
        if(lives<=0){dead=true;ctx.end('战机坠毁','击落得分 '+score+'。',score,false);}
        else ctx.state('剩 '+lives+' 条命');}
    }
    g.clearRect(0,0,W,H);g.fillStyle='#07142e';g.fillRect(0,0,W,H);
    g.fillStyle='rgba(255,255,255,.75)';
    for(let i=0;i<36;i++){const sx=(i*97)%W,sy=((i*61)+frame*(1+i%3))%H;g.fillRect(sx,sy,2,2);}
    g.fillStyle='#fde68a';bullets.forEach(b=>{g.beginPath();g.roundRect(b.x-2,b.y-8,4,11,2);g.fill();});
    g.fillStyle='#fb7185';ebullets.forEach(b=>{g.beginPath();g.arc(b.x,b.y,4,0,7);g.fill();});
    enemies.forEach(en=>{g.fillStyle='#fb7185';g.beginPath();
      g.moveTo(en.x,en.y+16);g.lineTo(en.x-17,en.y-10);g.lineTo(en.x,en.y-3);g.lineTo(en.x+17,en.y-10);g.fill();
      g.fillStyle='#fda4af';g.beginPath();g.arc(en.x,en.y,5,0,7);g.fill();});
    if(!(inv>0&&Math.floor(frame/5)%2)){const gr=g.createLinearGradient(ship.x,ship.y-24,ship.x,ship.y+20);
      gr.addColorStop(0,'#38bdf8');gr.addColorStop(1,'#818cf8');g.fillStyle=gr;g.beginPath();
      g.moveTo(ship.x,ship.y-24);g.lineTo(ship.x-19,ship.y+16);g.lineTo(ship.x,ship.y+7);g.lineTo(ship.x+19,ship.y+16);g.fill();
      g.fillStyle='#fbbf24';g.beginPath();g.ellipse(ship.x,ship.y+18,5,7+Math.sin(frame)*2.5,0,0,7);g.fill();}
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
