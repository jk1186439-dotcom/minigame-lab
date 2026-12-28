// racer 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=320,H=440,{cv,g}=makeCanvas(ctx,W,H);
  const LANES=[62,128,194,258];
  let lane,carX,cars,score,dead,speed,frame,roadOff;
  const reset=()=>{lane=1;carX=LANES[1];cars=[];score=0;dead=false;speed=4.4;frame=0;roadOff=0;
    ctx.score(0);ctx.state('点左右变道');};
  reset();
  const shift=d=>{if(!dead){lane=clamp(lane+d,0,3);vibrate(5);}};
  ctx.on(cv,'pointerdown',e=>{const r=cv.getBoundingClientRect();
    shift((e.clientX-r.left)<r.width/2?-1:1);});
  ctx.key(e=>{if(e.key==='ArrowLeft'){e.preventDefault();shift(-1);}
    if(e.key==='ArrowRight'){e.preventDefault();shift(1);}});
  const bs=h('div','gbtns');
  [['← 左变道',()=>shift(-1)],['右变道 →',()=>shift(1)]].forEach(([t,f])=>{
    const b=h('button','btn btn-glass',t);b.style.flex='1';
    ctx.on(b,'pointerdown',e=>{e.preventDefault();f();});bs.appendChild(b);});
  ctx.root.appendChild(bs);
  const drawCar=(x,y,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x-24,y-38,48,76,13);g.fill();
    g.fillStyle='rgba(190,230,255,.9)';g.beginPath();g.roundRect(x-17,y-22,34,20,6);g.fill();
    g.beginPath();g.roundRect(x-17,y+8,34,15,6);g.fill();
    g.fillStyle='#1e293b';[[-26,-28],[19,-28],[-26,20],[19,20]].forEach(([dx,dy])=>{
      g.beginPath();g.roundRect(x+dx,y+dy,8,17,3);g.fill();});
    g.fillStyle='#fde68a';g.beginPath();g.arc(x-14,y-35,4.5,0,7);g.arc(x+14,y-35,4.5,0,7);g.fill();};
  ctx.raf(dt=>{const k=dt/16.7;frame+=k;
    if(!dead){speed=4.4+score*0.14;roadOff=(roadOff+speed*k)%56;
      carX+=(LANES[lane]-carX)*Math.min(1,.22*k);
      if(frame%Math.max(46,86-score*1.6)<k){
        const l=rnd(0,3);
        if(!cars.some(c=>c.lane===l&&c.y<90))cars.push({lane:l,x:LANES[l],y:-60,c:['#fb7185','#fb923c','#a78bfa','#34d399'][rnd(0,3)],passed:false});}
      cars.forEach(c=>{c.y+=(speed-1.6)*k;
        if(!c.passed&&c.y>H-70){c.passed=true;score++;ctx.score(score);vibrate(7);}});
      cars=cars.filter(c=>c.y<H+80);
      if(cars.some(c=>Math.abs(c.x-carX)<44&&Math.abs(c.y-(H-84))<72)){dead=true;
        ctx.end('撞车了','成功超了 '+score+' 辆车。',score,false);}
    }
    g.clearRect(0,0,W,H);g.fillStyle='#1e3a5f';g.fillRect(0,0,W,H);
    g.fillStyle='#14532d';g.fillRect(0,0,24,H);g.fillRect(W-24,0,24,H);
    g.fillStyle='rgba(255,255,255,.75)';
    [95,161,227].forEach(x=>{for(let y=-56+roadOff;y<H;y+=56)g.fillRect(x-3,y,6,32);});
    cars.forEach(c=>drawCar(c.x,c.y,c.c));
    drawCar(carX,H-84,'#38bdf8');
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
