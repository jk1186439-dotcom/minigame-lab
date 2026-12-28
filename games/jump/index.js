// jump 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,400);
  let cur,next,score,dead,charge,charging,jump,shift;
  const newNext=()=>{const d=rnd(105,205);next={x:cur.x+d,y:cur.y+rnd(-46,30),w:rnd(52,74)};
    next.y=clamp(next.y,150,320);};
  const reset=()=>{cur={x:96,y:296,w:72};score=0;dead=false;charge=0;charging=false;jump=null;shift=0;
    newNext();ctx.score(0);ctx.state('按住蓄力，松手跳');draw();};
  function draw(){g.clearRect(0,0,360,400);
    const bg=g.createLinearGradient(0,0,0,400);bg.addColorStop(0,'rgba(56,189,248,.16)');bg.addColorStop(1,'rgba(129,140,248,.05)');
    g.fillStyle=bg;g.fillRect(0,0,360,400);
    [[cur,'#38bdf8'],[next,'#818cf8']].forEach(([p,c])=>{if(!p)return;
      const x=p.x-shift;g.fillStyle=c;g.beginPath();g.roundRect(x-p.w/2,p.y,p.w,20,7);g.fill();
      g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.roundRect(x-p.w/2,p.y,p.w,7,4);g.fill();
      g.fillStyle='rgba(2,12,40,.16)';g.fillRect(x-p.w/2+7,p.y+20,p.w-14,52);});
    let px=cur.x-shift,py=cur.y;
    if(jump){const t=jump.t;px=jump.x0+(jump.x1-jump.x0)*t-shift;
      py=jump.y0+(jump.y1-jump.y0)*t-Math.sin(t*Math.PI)*(46+jump.dist*.24);}
    const squash=charging?1-charge/420:1;
    g.fillStyle='#f59e0b';g.beginPath();g.roundRect(px-13,py-30*squash,26,30*squash,8);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(px-5,py-19*squash,3.4,0,7);g.arc(px+6,py-19*squash,3.4,0,7);g.fill();
    g.fillStyle='#0b2447';g.beginPath();g.arc(px-4,py-19*squash,1.6,0,7);g.arc(px+7,py-19*squash,1.6,0,7);g.fill();
    if(charging){g.fillStyle='rgba(2,12,40,.16)';g.beginPath();g.roundRect(70,356,220,13,7);g.fill();
      g.fillStyle=charge>82?'#e11d48':'#38bdf8';g.beginPath();g.roundRect(70,356,220*charge/100,13,7);g.fill();}}
  const press=()=>{if(dead||jump)return;charging=true;charge=0;ctx.state('蓄力中…');};
  const release=()=>{if(dead||!charging||jump)return;charging=false;
    const dist=34+charge*2.05;
    jump={t:0,x0:cur.x,y0:cur.y,x1:cur.x+dist,y1:cur.y,dist};vibrate(10);};
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}press();});
  ctx.on(cv,'pointerup',e=>{e.preventDefault();release();});
  ctx.key(e=>{if(e.code==='Space'){e.preventDefault();e.repeat||press();}});
  ctx.on(document,'keyup',e=>{if(e.code==='Space')release();});
  ctx.raf(dt=>{if(dead)return;
    if(charging)charge=Math.min(100,charge+dt*.085);
    if(jump){jump.t+=dt/430;
      if(jump.t>=1){const lx=jump.x1,center=Math.abs(lx-next.x)<=5;
        if(Math.abs(lx-next.x)<=next.w/2){score+=center?2:1;ctx.score(score);
          ctx.state(center?'正中靶心 +2！':'跳上去了');vibrate(center?18:10);
          cur=next;shift=cur.x-96;newNext();jump=null;}
        else{dead=true;draw();
          ctx.end('掉下去了','成功跳了 '+score+' 分，'+(lx<next.x?'力气小了':'跳过头了')+'。',score,false);return;}}}
    draw();});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
