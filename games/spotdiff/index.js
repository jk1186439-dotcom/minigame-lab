// spotdiff 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,452);
  const msg=gMsg(ctx,'点下图里与上图不同的地方（共 5 处）');
  let items,diffs,found,wrong,t0,dead,tick;
  const SHAPES=['circle','rect','tri','star'];
  const COLORS=['#fb7185','#f59e0b','#34d399','#38bdf8','#a78bfa','#f472b6'];
  const reset=()=>{items=[];found=new Set();wrong=0;dead=false;t0=performance.now();
    const spots=shuffle([[60,58],[150,50],[248,60],[312,52],[70,142],[168,136],[262,146],[318,138],[116,196],[228,198]]);
    for(let i=0;i<9;i++)items.push({x:spots[i][0],y:spots[i][1],r:rnd(19,27),
      shape:SHAPES[rnd(0,3)],color:COLORS[rnd(0,5)]});
    diffs=shuffle([...Array(9).keys()]).slice(0,5).map(i=>{
      const type=rnd(0,2);return{i,type,
        color:COLORS[(COLORS.indexOf(items[i].color)+rnd(1,5))%6],
        shape:SHAPES[(SHAPES.indexOf(items[i].shape)+rnd(1,3))%4]};});
    ctx.score(0);ctx.state('找 5 处不同');draw();
    if(tick)clearInterval(tick);
    tick=ctx.every(500,()=>{if(!dead)ctx.state('已找 '+found.size+'/5 · '+
      Math.floor((performance.now()-t0)/1000)+' 秒');});};
  function shape(it,oy,override){const x=it.x,y=it.y+oy;
    g.fillStyle=override&&override.type===0?override.color:it.color;
    const sh=override&&override.type===1?override.shape:it.shape;
    g.beginPath();
    if(sh==='circle')g.arc(x,y,it.r,0,7);
    else if(sh==='rect')g.roundRect(x-it.r,y-it.r*.8,it.r*2,it.r*1.6,7);
    else if(sh==='tri'){g.moveTo(x,y-it.r);g.lineTo(x+it.r,y+it.r*.85);g.lineTo(x-it.r,y+it.r*.85);g.closePath();}
    else for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?it.r*.48:it.r;
      const sx=x+Math.cos(a)*rr,sy=y+Math.sin(a)*rr;i?g.lineTo(sx,sy):g.moveTo(sx,sy);}
    g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.arc(x-it.r*.3,y-it.r*.34,it.r*.2,0,7);g.fill();}
  function draw(){g.clearRect(0,0,360,452);
    [8,234].forEach((oy,idx)=>{g.fillStyle=idx?'rgba(129,140,248,.13)':'rgba(56,189,248,.13)';
      g.beginPath();g.roundRect(6,oy,348,218,16);g.fill();
      g.fillStyle='#0369a1';g.font='700 13px sans-serif';g.textAlign='left';
      g.fillText(idx?'下图（点这里）':'上图',16,oy+20);});
    items.forEach(it=>shape(it,8,null));
    items.forEach((it,i)=>{const d=diffs.find(d=>d.i===i);
      if(d&&d.type===2)return;shape(it,234,d||null);});
    found.forEach(i=>{const it=items[i];
      g.strokeStyle='#059669';g.lineWidth=3.4;g.beginPath();
      g.arc(it.x,it.y+234,it.r+9,0,7);g.stroke();});}
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();if(dead)return;
    const r=cv.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*360,y=(e.clientY-r.top)/r.height*452-234;
    if(y<0){msg.textContent='点下图找不同哦';return;}
    const hit=diffs.find(d=>{const it=items[d.i];
      return Math.hypot(it.x-x,it.y-y)<it.r+13;});
    if(hit&&!found.has(hit.i)){found.add(hit.i);ctx.score(found.size);
      msg.textContent='找到一处！还剩 '+(5-found.size)+' 处';vibrate(13);draw();
      if(found.size>=5){dead=true;clearInterval(tick);
        const sec=Math.max(1,Math.round((performance.now()-t0)/1000)+wrong*3);
        ctx.end('全部找齐！','用时计 '+sec+' 秒（点错 '+wrong+' 次，每次 +3 秒）。',sec,true);}}
    else if(!hit){wrong++;msg.textContent='这里没不同，点错 +3 秒（已错 '+wrong+' 次）';vibrate(20);}});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
