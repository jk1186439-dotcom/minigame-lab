// catch 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=340,H=440,{cv,g}=makeCanvas(ctx,W,H);
  let bx,items,score,lives,dead,frame;
  const KINDS=[['#fb7185',10],['#fb923c',10],['#a78bfa',15],['#fbbf24',30],['#334155',-1]];
  const reset=()=>{bx=W/2;items=[];score=0;lives=3;dead=false;frame=0;ctx.score(0);ctx.state('拖动篮子');};
  reset();
  const moveTo=e=>{const r=cv.getBoundingClientRect();const t=e.touches?e.touches[0]:e;
    bx=clamp((t.clientX-r.left)/r.width*W,38,W-38);};
  ctx.on(cv,'pointerdown',moveTo);ctx.on(cv,'pointermove',e=>{if(e.buttons||e.pointerType==='touch')moveTo(e);});
  ctx.key(e=>{if(e.key==='ArrowLeft'){e.preventDefault();bx=clamp(bx-28,38,W-38);}
    if(e.key==='ArrowRight'){e.preventDefault();bx=clamp(bx+28,38,W-38);}});
  ctx.raf(dt=>{const k=dt/16.7;frame+=k;
    if(!dead){
      if(frame%Math.max(30,58-score/24)<k){const bomb=Math.random()<.13;
        items.push({x:rnd(24,W-24),y:-18,vy:2.1+Math.random()*1.7+score/420,kind:bomb?4:rnd(0,3)});}
      items.forEach(it=>it.y+=it.vy*k);
      items=items.filter(it=>{
        if(it.y>H-64&&it.y<H-34&&Math.abs(it.x-bx)<44){
          if(it.kind===4){hurt('接到炸弹');}else{score+=KINDS[it.kind][1];ctx.score(score);vibrate(8);}
          return false;}
        if(it.y>H+16){if(it.kind!==4)hurt('漏接水果');return false;}
        return true;});
      function hurt(why){lives--;vibrate(28);
        if(lives<=0&&!dead){dead=true;ctx.end('游戏结束',why+'，得分 '+score+'。',score,false);}
        else ctx.state(why+'，剩 '+lives+' 条命');}
    }
    g.clearRect(0,0,W,H);
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'rgba(56,189,248,.22)');sky.addColorStop(1,'rgba(52,211,153,.14)');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    items.forEach(it=>{g.fillStyle=KINDS[it.kind][0];
      if(it.kind===4){g.beginPath();g.arc(it.x,it.y,14,0,7);g.fill();
        g.strokeStyle='#fbbf24';g.lineWidth=3;g.beginPath();g.moveTo(it.x+6,it.y-12);g.quadraticCurveTo(it.x+16,it.y-22,it.x+10,it.y-27);g.stroke();}
      else if(it.kind===3){g.beginPath();
        for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?7:15;
          g[i?'lineTo':'moveTo'](it.x+Math.cos(a)*r,it.y+Math.sin(a)*r);}g.fill();}
      else{g.beginPath();g.arc(it.x,it.y,13,0,7);g.fill();
        g.strokeStyle='#059669';g.lineWidth=3;g.beginPath();g.moveTo(it.x,it.y-12);g.quadraticCurveTo(it.x+3,it.y-20,it.x+10,it.y-20);g.stroke();}});
    g.fillStyle='#b45309';g.beginPath();
    g.moveTo(bx-40,H-58);g.lineTo(bx+40,H-58);g.lineTo(bx+30,H-24);g.lineTo(bx-30,H-24);g.fill();
    g.fillStyle='#92400e';g.beginPath();g.roundRect(bx-44,H-66,88,12,6);g.fill();
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
