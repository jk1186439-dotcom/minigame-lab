// fishing 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,380);
  const msg=gMsg(ctx,'点「抛竿」开始钓鱼');
  let phase,score,casts,fish,biteAt,dead,frame;
  const reset=()=>{phase='idle';score=0;casts=10;fish=null;dead=false;frame=0;
    ctx.score(0);ctx.state('剩 10 竿');msg.textContent='点「抛竿」开始钓鱼';};
  const cast=()=>{if(dead||phase==='wait'||phase==='bite')return;
    if(casts<=0)return;casts--;phase='wait';fish=null;
    biteAt=performance.now()+rnd(1400,4200);
    ctx.state('剩 '+casts+' 竿');msg.textContent='浮漂入水，等鱼咬钩…';vibrate(8);};
  const reel=()=>{if(dead)return;
    if(phase==='idle'){msg.textContent='先抛竿再收线';return;}
    if(phase==='wait'){phase='idle';msg.textContent='太早了，鱼还没咬钩，这一竿浪费了';
      vibrate(20);afterCast();return;}
    if(phase==='bite'){const w=rnd(3,28);score+=w;ctx.score(score);
      msg.textContent='钓到了！'+w+' 斤大鱼';vibrate([14,40,14]);
      phase='idle';afterCast();}};
  const afterCast=()=>{if(casts<=0&&phase==='idle'){dead=true;
    ctx.after(650,()=>ctx.end('钓鱼结束','10 竿共钓了 '+score+' 斤鱼。',score,score>=60));}
    else ctx.state('剩 '+casts+' 竿');};
  ctx.raf(dt=>{frame+=dt/16.7;
    if(phase==='wait'&&performance.now()>=biteAt){phase='bite';
      msg.textContent='鱼咬钩了！快收线！';vibrate(24);
      ctx.after(780,()=>{if(phase==='bite'){phase='idle';
        msg.textContent='慢了一步，鱼跑了';vibrate(20);afterCast();}});}
    g.clearRect(0,0,360,380);
    const sky=g.createLinearGradient(0,0,0,380);
    sky.addColorStop(0,'rgba(125,211,252,.5)');sky.addColorStop(.42,'rgba(56,189,248,.35)');
    sky.addColorStop(.43,'rgba(2,132,199,.55)');sky.addColorStop(1,'rgba(12,74,110,.75)');
    g.fillStyle=sky;g.fillRect(0,0,360,380);
    g.fillStyle='#fbbf24';g.beginPath();g.arc(312,52,24,0,7);g.fill();
    g.fillStyle='#92400e';g.fillRect(0,158,150,13);g.fillRect(22,171,11,58);g.fillRect(116,171,11,58);
    g.strokeStyle='#78350f';g.lineWidth=5;g.lineCap='round';g.beginPath();
    g.moveTo(56,158);g.quadraticCurveTo(150,86,238,92);g.stroke();
    const bobY=196+Math.sin(frame*.09)*3+(phase==='bite'?13:0);
    if(phase!=='idle'){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.6;
      g.beginPath();g.moveTo(238,92);g.quadraticCurveTo(248,150,246,bobY);g.stroke();
      g.fillStyle='#e11d48';g.beginPath();g.arc(246,bobY,8,0,7);g.fill();
      g.fillStyle='#fff';g.beginPath();g.arc(246,bobY-3,8,Math.PI,0);g.fill();
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;
      g.beginPath();g.ellipse(246,bobY+9,22+Math.sin(frame*.14)*5,5,0,0,7);g.stroke();
      const fx=246+Math.sin(frame*.045)*62,fy=268+Math.sin(frame*.07)*16;
      g.fillStyle='rgba(8,47,73,.55)';g.beginPath();g.ellipse(fx,fy,30,12,0,0,7);g.fill();
      g.beginPath();g.moveTo(fx-28,fy);g.lineTo(fx-46,fy-13);g.lineTo(fx-46,fy+13);g.closePath();g.fill();
      if(phase==='bite'){g.fillStyle='#e11d48';g.font='800 34px sans-serif';
        g.textAlign='center';g.fillText('!',246,bobY-26);}}});
  gBtns(ctx,[['抛竿',cast,true],['收线',reel]]);
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();phase==='idle'?cast():reel();});
  ctx.key(e=>{if(e.code==='Space'){e.preventDefault();phase==='idle'?cast():reel();}});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
