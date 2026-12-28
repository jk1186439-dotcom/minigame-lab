// maze 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=15;let walls,px,py,steps,t0,dead,tick;
  const{cv,g}=makeCanvas(ctx,360,360);
  const msg=gMsg(ctx,'从左上角走到右下角出口');
  const gen=()=>{walls=Array.from({length:N},()=>Array.from({length:N},()=>({t:1,r:1,b:1,l:1,v:0})));
    const stack=[[0,0]];walls[0][0].v=1;
    while(stack.length){const[x,y]=stack[stack.length-1];
      const opts=Object.entries(DIRS).filter(([d,[dx,dy]])=>{
        const nx=x+dx,ny=y+dy;return nx>=0&&ny>=0&&nx<N&&ny<N&&!walls[ny][nx].v;});
      if(!opts.length){stack.pop();continue;}
      const[d,[dx,dy]]=opts[rnd(0,opts.length-1)],nx=x+dx,ny=y+dy;
      walls[y][x][{up:'t',down:'b',left:'l',right:'r'}[d]]=0;
      walls[ny][nx][{up:'b',down:'t',left:'r',right:'l'}[d]]=0;
      walls[ny][nx].v=1;stack.push([nx,ny]);}};
  const reset=()=>{gen();px=0;py=0;steps=0;dead=false;t0=performance.now();
    ctx.score(0);ctx.state('计时中');draw();
    if(tick)clearInterval(tick);
    tick=ctx.every(250,()=>{if(!dead)ctx.score(Math.floor((performance.now()-t0)/1000));});};
  function draw(){const S=360/N;g.clearRect(0,0,360,360);
    g.fillStyle='rgba(56,189,248,.1)';g.fillRect(0,0,360,360);
    g.fillStyle='rgba(52,211,153,.55)';g.fillRect((N-1)*S+2,(N-1)*S+2,S-4,S-4);
    g.strokeStyle='#0369a1';g.lineWidth=3;g.lineCap='round';
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=walls[y][x];
      g.beginPath();
      if(w.t){g.moveTo(x*S,y*S);g.lineTo((x+1)*S,y*S);}
      if(w.l){g.moveTo(x*S,y*S);g.lineTo(x*S,(y+1)*S);}
      if(y===N-1&&w.b){g.moveTo(x*S,(y+1)*S);g.lineTo((x+1)*S,(y+1)*S);}
      if(x===N-1&&w.r){g.moveTo((x+1)*S,y*S);g.lineTo((x+1)*S,(y+1)*S);}
      g.stroke();}
    g.fillStyle='#f59e0b';g.beginPath();g.arc(px*S+S/2,py*S+S/2,S*.34,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(px*S+S/2-3,py*S+S/2-3,2.6,0,7);
    g.arc(px*S+S/2+4,py*S+S/2-3,2.6,0,7);g.fill();}
  const move=d=>{if(dead)return;const w=walls[py][px];
    if(w[{up:'t',down:'b',left:'l',right:'r'}[d]]){vibrate(14);return;}
    const[dx,dy]=DIRS[d];px+=dx;py+=dy;steps++;vibrate(4);draw();
    if(px===N-1&&py===N-1){dead=true;clearInterval(tick);
      const sec=Math.max(1,Math.round((performance.now()-t0)/1000));
      ctx.score(sec);ctx.end('走出迷宫！','用时 '+sec+' 秒，共走 '+steps+' 步。',sec,true);}};
  gPad(ctx,move);gKeys(ctx,move);swipe(ctx,cv,move);
  gBtns(ctx,[['换一张迷宫',()=>reset(),true]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
