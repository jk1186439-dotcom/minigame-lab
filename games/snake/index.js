// snake 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=18,S=20,{cv,g}=makeCanvas(ctx,N*S,N*S);
  let snake,dir,nd,food,score,dead;
  const place=()=>{do{food={x:rnd(0,N-1),y:rnd(0,N-1)};}while(snake.some(s=>s.x===food.x&&s.y===food.y));};
  const reset=()=>{snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];dir={x:1,y:0};nd=dir;score=0;dead=false;place();ctx.score(3);ctx.state('进行中');};
  const turn=d=>{const m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];
    if(m&&!(m[0]===-dir.x&&m[1]===-dir.y))nd={x:m[0],y:m[1]};};
  reset();
  ctx.every(150,()=>{if(dead)return;dir=nd;const hd={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(hd.x<0||hd.y<0||hd.x>=N||hd.y>=N||snake.some(s=>s.x===hd.x&&s.y===hd.y)){
      dead=true;ctx.end('游戏结束','小蛇长到了 '+snake.length+' 节，吃掉 '+score+' 个食物。',snake.length,false);return;}
    snake.unshift(hd);
    if(hd.x===food.x&&hd.y===food.y){score++;ctx.score(snake.length);vibrate(10);place();}else snake.pop();
    g.clearRect(0,0,N*S,N*S);
    g.fillStyle='rgba(56,189,248,.10)';g.fillRect(0,0,N*S,N*S);
    g.fillStyle='#fb7185';g.beginPath();g.arc(food.x*S+S/2,food.y*S+S/2,7,0,7);g.fill();
    snake.forEach((s,i)=>{g.fillStyle=i?'#34d399':'#059669';
      g.beginPath();g.roundRect(s.x*S+1.5,s.y*S+1.5,S-3,S-3,6);g.fill();});
  });
  swipe(ctx,cv,turn);
  ctx.key(e=>{const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];
    if(m){e.preventDefault();turn(m);}});
  padBtns(ctx,[null,['↑',()=>turn('up'),'上'],null,['←',()=>turn('left'),'左'],['↓',()=>turn('down'),'下'],['→',()=>turn('right'),'右']]);
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
