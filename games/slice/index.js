// slice 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,430);
  let items,score,lives,dead,frame,trail,last;
  const KINDS=[['#fb7185','果'],['#f59e0b','橙'],['#34d399','瓜'],['#a78bfa','葡']];
  const reset=()=>{items=[];score=0;lives=3;dead=false;frame=0;trail=[];last=null;
    ctx.score(0);ctx.state('滑动切水果 · 3 条命');};
  const spawn=()=>{const bomb=Math.random()<.17;
    items.push({x:rnd(45,315),y:455,vx:rnd(-16,16)/10,vy:-(10.6+Math.random()*2.6),
      r:bomb?21:rnd(24,32),bomb,kind:rnd(0,3),sliced:false,rot:Math.random()*7});};
  ctx.raf(dt=>{if(dead)return;const k=dt/16.7;frame+=k;
    if(frame%Math.max(34,58-score/4)<k)spawn();
    g.clearRect(0,0,360,430);
    items.forEach(it=>{it.x+=it.vx*k;it.y+=it.vy*k;it.vy+=.24*k;it.rot+=.02*k;
      g.save();g.translate(it.x,it.y);g.rotate(it.rot);
      g.fillStyle=it.bomb?'#1e293b':KINDS[it.kind][0];
      g.beginPath();g.arc(0,0,it.r,0,7);g.fill();
      g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(-it.r*.32,-it.r*.36,it.r*.22,0,7);g.fill();
      if(it.bomb){g.strokeStyle='#f59e0b';g.lineWidth=3;g.beginPath();
        g.moveTo(0,-it.r);g.quadraticCurveTo(9,-it.r-12,16,-it.r-7);g.stroke();
        g.fillStyle='#fff';g.font='800 15px sans-serif';g.textAlign='center';g.fillText('!',0,5);}
      else{g.strokeStyle='#059669';g.lineWidth=3.4;g.beginPath();
        g.moveTo(0,-it.r+2);g.quadraticCurveTo(4,-it.r-9,11,-it.r-10);g.stroke();}
      g.restore();});
    items=items.filter(it=>{if(it.sliced)return false;
      if(it.y>480&&it.vy>0){if(!it.bomb){lives--;ctx.state('漏切！剩 '+lives+' 条命');vibrate(22);
        if(lives<=0){dead=true;ctx.end('游戏结束','切了 '+score+' 分的水果。',score,false);}}
        return false;}return true;});
    if(trail.length>1){g.strokeStyle='rgba(56,189,248,.9)';g.lineWidth=3.4;g.lineCap='round';
      g.beginPath();g.moveTo(trail[0].x,trail[0].y);
      trail.forEach(p=>g.lineTo(p.x,p.y));g.stroke();}
    trail=trail.slice(-9);});
  const cut=p=>{if(dead)return;
    if(last){items.forEach(it=>{if(it.sliced)return;
      const d=Math.hypot(it.x-p.x,it.y-p.y);
      if(d<it.r+14){it.sliced=true;
        if(it.bomb){lives--;ctx.state('切到炸弹！剩 '+lives+' 条命');vibrate(34);
          if(lives<=0){dead=true;ctx.end('炸弹爆炸','切了 '+score+' 分。',score,false);}}
        else{score+=10;ctx.score(score);vibrate(7);}}});}
    last=p;trail.push(p);};
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}
    last=null;trail=[];cut(cv._pos?cv._pos(e):posOf(e));});
  function posOf(e){const r=cv.getBoundingClientRect();
    return{x:(e.clientX-r.left)/r.width*360,y:(e.clientY-r.top)/r.height*430};}
  ctx.on(cv,'pointermove',e=>{if(e.buttons||e.pointerType==='touch'){e.preventDefault();cut(posOf(e));}});
  ctx.on(cv,'pointerup',()=>{last=null;trail=[];});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
