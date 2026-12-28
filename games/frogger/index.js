// frogger 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,430);
  const ROWS=8,RH=430/ROWS;
  let frog,cars,score,lives,dead,frame,level;
  const lanes=[1,2,3,5,6].map((r,i)=>({row:r,dir:i%2?1:-1,speed:1.1+i*.24}));
  const reset=()=>{frog={c:4,row:7};cars=[];score=0;lives=3;dead=false;frame=0;level=1;
    ctx.score(0);ctx.state('过河到对岸 · 3 条命');};
  const hit=()=>{lives--;vibrate(28);
    if(lives<=0){dead=true;ctx.end('游戏结束','成功过河 '+score+' 次。',score,false);}
    else{frog={c:4,row:7};ctx.state('被撞了，剩 '+lives+' 条命');}};
  const move=d=>{if(dead)return;const[dx,dy]=DIRS[d];
    frog.c=clamp(frog.c+dx,0,8);frog.row=clamp(frog.row+dy,0,7);vibrate(5);
    if(frog.row===0){score++;level++;ctx.score(score);ctx.state('过河成功！第 '+level+' 轮');
      vibrate(16);frog={c:4,row:7};}};
  ctx.raf(dt=>{if(dead)return;const k=dt/16.7;frame+=k;
    lanes.forEach((L,i)=>{if(frame%(86-i*7)<k&&Math.random()<.8)
      cars.push({x:L.dir>0?-64:424,row:L.row,dir:L.dir,
        v:L.dir*(L.speed+level*.16)*(0.85+Math.random()*.4),hue:rnd(0,360)});});
    g.clearRect(0,0,360,430);
    for(let r=0;r<ROWS;r++){g.fillStyle=r===0?'rgba(52,211,153,.4)':r===4?'rgba(245,158,11,.28)':
      r===7?'rgba(52,211,153,.3)':'rgba(15,35,75,.72)';g.fillRect(0,r*RH,360,RH);
      if(r!==0&&r!==4&&r!==7){g.fillStyle='rgba(255,255,255,.5)';
        for(let x=8;x<360;x+=44)g.fillRect(x,r*RH+RH/2-1.5,24,3);}}
    g.fillStyle='#065f46';g.font='700 14px sans-serif';g.textAlign='center';
    g.fillText('对 岸',180,RH/2+5);
    cars=cars.filter(c=>c.x>-90&&c.x<450);
    cars.forEach(c=>{c.x+=c.v*k;const y=c.row*RH+7;
      g.fillStyle='hsl('+c.hue+',78%,55%)';g.beginPath();g.roundRect(c.x,y,58,RH-14,9);g.fill();
      g.fillStyle='rgba(255,255,255,.8)';g.beginPath();
      g.roundRect(c.x+(c.dir>0?34:8),y+6,15,RH-26,4);g.fill();
      g.fillStyle='#1e293b';[10,42].forEach(o=>{g.beginPath();
        g.arc(c.x+o,y+RH-14,6,0,7);g.arc(c.x+o,y,6,0,7);g.fill();});
      if(c.row===frog.row){const fx=frog.c*40+20;
        if(fx>c.x-8&&fx<c.x+66)hit();}});
    const fx=frog.c*40+20,fy=frog.row*RH+RH/2;
    g.fillStyle='#22c55e';g.beginPath();g.ellipse(fx,fy,16,13,0,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(fx-7,fy-11,6,0,7);g.arc(fx+7,fy-11,6,0,7);g.fill();
    g.fillStyle='#14532d';g.beginPath();g.arc(fx-7,fy-11,2.6,0,7);g.arc(fx+7,fy-11,2.6,0,7);g.fill();
    g.strokeStyle='#14532d';g.lineWidth=2;g.beginPath();g.arc(fx,fy+2,7,.3,Math.PI-.3);g.stroke();});
  gPad(ctx,move);gKeys(ctx,move);swipe(ctx,cv,move);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
