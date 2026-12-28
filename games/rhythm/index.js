// rhythm 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,430);
  const msg=gMsg(ctx,'音符落到判定线时点对应轨道（或 D F J K）');
  let notes,score,combo,dead,started,frame,judged;
  const LANES=[45,135,225,315],COLORS=['#fb7185','#f59e0b','#34d399','#38bdf8'];
  const reset=()=>{notes=[];score=0;combo=0;dead=true;started=false;frame=0;judged=0;
    ctx.score(0);ctx.state('待开始');draw();};
  function draw(){g.clearRect(0,0,360,430);
    LANES.forEach((x,i)=>{g.fillStyle='rgba(100,116,139,.13)';
      g.fillRect(x-42,0,84,430);
      g.strokeStyle=COLORS[i];g.lineWidth=3;
      g.beginPath();g.arc(x,372,30,0,7);g.stroke();
      g.fillStyle=COLORS[i];g.font='800 17px sans-serif';g.textAlign='center';
      g.fillText('DFJK'[i],x,378);});
    g.strokeStyle='rgba(225,29,72,.65)';g.lineWidth=3;
    g.beginPath();g.moveTo(0,372);g.lineTo(360,372);g.stroke();
    notes.forEach(n=>{if(n.done)return;
      g.fillStyle=COLORS[n.lane];g.beginPath();
      g.roundRect(LANES[n.lane]-34,n.y-13,68,26,13);g.fill();
      g.fillStyle='rgba(255,255,255,.8)';g.beginPath();
      g.arc(LANES[n.lane],n.y,7,0,7);g.fill();});}
  const start=()=>{notes=[];score=0;combo=0;judged=0;dead=false;started=true;frame=0;
    let t=50;for(let i=0;i<44;i++){notes.push({lane:rnd(0,3),y:-t,done:false,hit:false});
      t+=rnd(52,86);}
    ctx.score(0);ctx.state('演奏中');msg.textContent='跟着节奏点！';};
  ctx.raf(dt=>{if(!started){draw();return;}const k=dt/16.7;
    if(!dead){notes.forEach(n=>{if(n.done)return;n.y+=3.1*k;
      if(n.y>412){n.done=true;judged++;combo=0;
        msg.textContent='漏了一个';checkDone();}});}
    draw();});
  function checkDone(){if(judged>=notes.length&&!dead){dead=true;started=false;
    ctx.end('演奏结束','节奏得分 '+score+'。',score,score>=2600);}}
  const hit=lane=>{if(dead||!started)return;
    const cand=notes.filter(n=>!n.done&&n.lane===lane)
      .sort((a,b)=>Math.abs(a.y-372)-Math.abs(b.y-372))[0];
    if(!cand||Math.abs(cand.y-372)>58){msg.textContent='太早/太晚了';combo=0;vibrate(16);return;}
    cand.done=true;cand.hit=true;judged++;combo++;
    const d=Math.abs(cand.y-372),gain=d<18?100:d<36?70:40;
    score+=gain+Math.min(50,combo*2);ctx.score(score);
    msg.textContent=(d<18?'完美！':d<36?'不错':'勉强')+' 连击 x'+combo;
    vibrate(9);checkDone();};
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();
    const r=cv.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*360;
    hit(clamp(Math.floor(x/90),0,3));});
  ctx.key(e=>{const i='dfjk'.indexOf(e.key.toLowerCase());if(i>=0)hit(i);});
  gBtns(ctx,[['开始演奏',start,true]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
