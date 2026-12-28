// tank 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,400);
  const walls=[[70,90],[250,90],[70,270],[250,270],[160,180],[160,60],[160,300]];
  let me,enemies,bullets,ebullets,score,lives,dead,frame,cool;
  const reset=()=>{me={x:180,y:352,dir:'up'};enemies=[];bullets=[];ebullets=[];
    score=0;lives=3;dead=false;frame=0;cool=0;ctx.score(0);ctx.state('移动坦克 · 3 条命');};
  const blocked=(x,y)=>x<20||x>340||y<20||y>380||
    walls.some(([wx,wy])=>Math.abs(x-wx)<34&&Math.abs(y-wy)<34);
  const move=d=>{if(dead)return;me.dir=d;const[dx,dy]=DIRS[d];
    const nx=me.x+dx*15,ny=me.y+dy*15;if(!blocked(nx,ny)){me.x=nx;me.y=ny;}vibrate(4);};
  const fire=()=>{if(dead||cool>0)return;cool=14;const[dx,dy]=DIRS[me.dir];
    bullets.push({x:me.x+dx*20,y:me.y+dy*20,vx:dx*6,vy:dy*6});vibrate(8);};
  const drawTank=(t,color)=>{const[dx,dy]=DIRS[t.dir];
    g.save();g.translate(t.x,t.y);
    g.fillStyle='rgba(2,12,40,.3)';g.beginPath();g.roundRect(-17,-15,34,30,7);g.fill();
    g.fillStyle=color;g.beginPath();g.roundRect(-15,-17,30,34,8);g.fill();
    g.rotate(Math.atan2(dy,dx)+Math.PI/2);
    g.fillStyle=color;g.fillRect(-3.4,-30,6.8,20);
    g.beginPath();g.arc(0,0,10.5,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(-3,-3,3.6,0,7);g.fill();
    g.restore();};
  ctx.raf(dt=>{if(dead)return;const k=dt/16.7;frame+=k;cool-=k;
    if(enemies.length<Math.min(4,2+(score/60|0))&&frame%70<k){
      const x=[50,180,310][rnd(0,2)];
      if(!enemies.some(e=>Math.hypot(e.x-x,e.y-42)<46))
        enemies.push({x,y:42,dir:'down',hp:score>240?2:1,turn:rnd(40,110)});}
    g.clearRect(0,0,360,400);
    g.fillStyle='rgba(100,116,139,.14)';g.fillRect(0,0,360,400);
    walls.forEach(([x,y])=>{g.fillStyle='#b45309';g.beginPath();g.roundRect(x-24,y-24,48,48,6);g.fill();
      g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;
      g.beginPath();g.moveTo(x-24,y-8);g.lineTo(x+24,y-8);g.moveTo(x-24,y+8);g.lineTo(x+24,y+8);
      g.moveTo(x,y-24);g.lineTo(x,y-8);g.moveTo(x-12,y-8);g.lineTo(x-12,y+8);g.moveTo(x+12,y+8);g.lineTo(x+12,y+24);g.stroke();});
    enemies.forEach(e=>{e.turn-=k;
      if(e.turn<=0){e.turn=rnd(45,120);
        const opts=['down','left','right','up'].filter(d=>{
          const[dx,dy]=DIRS[d];return!blocked(e.x+dx*16,e.y+dy*16);});
        e.dir=Math.random()<.55&&opts.includes(me.x<e.x?'left':'right')?(me.x<e.x?'left':'right'):
          opts[rnd(0,opts.length-1)]||'down';
        if(Math.random()<.6){const[dx,dy]=DIRS[e.dir];
          ebullets.push({x:e.x+dx*20,y:e.y+dy*20,vx:dx*3.6,vy:dy*3.6});}}
      const[dx,dy]=DIRS[e.dir],nx=e.x+dx*1.05*k,ny=e.y+dy*1.05*k;
      if(!blocked(nx,ny)){e.x=nx;e.y=ny;}else e.turn=0;
      drawTank(e,'#e11d48');});
    bullets=bullets.filter(b=>{b.x+=b.vx*k;b.y+=b.vy*k;
      if(b.x<4||b.x>356||b.y<4||b.y>396)return false;
      if(walls.some(([wx,wy])=>Math.abs(b.x-wx)<25&&Math.abs(b.y-wy)<25))return false;
      const hitE=enemies.find(e=>Math.hypot(e.x-b.x,e.y-b.y)<21);
      if(hitE){hitE.hp--;if(hitE.hp<=0){enemies=enemies.filter(e=>e!==hitE);
        score+=20;ctx.score(score);vibrate(13);}return false;}
      g.fillStyle='#f59e0b';g.beginPath();g.arc(b.x,b.y,4.4,0,7);g.fill();return true;});
    ebullets=ebullets.filter(b=>{b.x+=b.vx*k;b.y+=b.vy*k;
      if(b.x<4||b.x>356||b.y<4||b.y>396)return false;
      if(walls.some(([wx,wy])=>Math.abs(b.x-wx)<25&&Math.abs(b.y-wy)<25))return false;
      if(Math.hypot(me.x-b.x,me.y-b.y)<20){lives--;vibrate(30);
        if(lives<=0){dead=true;ctx.end('坦克被击毁','击毁敌坦克得分 '+score+'。',score,false);}
        else{me={x:180,y:352,dir:'up'};ctx.state('被击中，剩 '+lives+' 条命');}
        return false;}
      g.fillStyle='#fb7185';g.beginPath();g.arc(b.x,b.y,4.2,0,7);g.fill();return true;});
    if(enemies.some(e=>Math.hypot(e.x-me.x,e.y-me.y)<34)){lives--;vibrate(30);
      enemies=enemies.filter(e=>Math.hypot(e.x-me.x,e.y-me.y)>=34);
      if(lives<=0){dead=true;ctx.end('坦克被撞毁','得分 '+score+'。',score,false);}
      else{me={x:180,y:352,dir:'up'};ctx.state('相撞，剩 '+lives+' 条命');}}
    drawTank(me,'#0284c7');});
  gPad(ctx,move);gKeys(ctx,move);swipe(ctx,cv,move);
  gBtns(ctx,[['开火',fire,true]]);
  ctx.key(e=>{if(e.code==='Space'){e.preventDefault();fire();}});
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();fire();});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
