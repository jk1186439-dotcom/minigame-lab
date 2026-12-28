// ludo 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,360,360);
  const msg=gMsg(ctx,'掷骰子竞速，先跑完一圈 28 格获胜（简化版：各 1 枚棋子）');
  const N=28;let me,ai,turn,dead,rolling;
  const pos=i=>{const side=Math.floor(i/7),t=(i%7)/6;
    if(side===0)return[52+t*256,52];if(side===1)return[308,52+t*256];
    if(side===2)return[308-t*256,308];return[52,308-t*256];};
  const reset=()=>{me=0;ai=14;turn='me';dead=false;rolling=false;
    ctx.score(0);ctx.state('你先掷');draw();};
  function draw(dice){g.clearRect(0,0,360,360);
    for(let i=0;i<N;i++){const[x,y]=pos(i);
      g.fillStyle=i===0?'rgba(52,211,153,.6)':i===14?'rgba(251,113,133,.5)':
        i%7===0?'rgba(245,158,11,.45)':'var(--cell)';
      g.strokeStyle='rgba(100,116,139,.5)';g.lineWidth=1.6;
      g.beginPath();g.arc(x,y,17,0,7);g.fill();g.stroke();}
    g.fillStyle='#065f46';g.font='700 11px sans-serif';g.textAlign='center';
    g.fillText('起点',52,34);g.fillStyle='#9f1239';g.fillText('AI起点',308,34);
    const pawn=(i,color,label,off)=>{const[x,y]=pos(i);
      g.fillStyle=color;g.beginPath();g.arc(x+off,y-4,14,0,7);g.fill();
      g.fillStyle='#fff';g.font='800 12px sans-serif';g.fillText(label,x+off,y);};
    pawn(me,'#0284c7','我',me===ai?-9:0);pawn(ai,'#e11d48','AI',me===ai?9:0);
    g.fillStyle='rgba(255,255,255,.92)';g.strokeStyle='rgba(100,116,139,.6)';
    g.beginPath();g.roundRect(146,146,68,68,14);g.fill();g.stroke();
    if(dice){g.fillStyle='#0b2447';
      const dots={1:[[0,0]],2:[[-15,-15],[15,15]],3:[[-16,-16],[0,0],[16,16]],
        4:[[-15,-15],[15,-15],[-15,15],[15,15]],
        5:[[-16,-16],[16,-16],[0,0],[-16,16],[16,16]],
        6:[[-15,-17],[15,-17],[-15,0],[15,0],[-15,17],[15,17]]}[dice];
      dots.forEach(([dx,dy])=>{g.beginPath();g.arc(180+dx,180+dy,6.4,0,7);g.fill();});}
    else{g.fillStyle='#64748b';g.font='800 30px sans-serif';g.fillText('?',180,191);}}
  const progress=()=>ctx.score(me);
  function step(who,dice,done){let left=dice;
    const iv=ctx.every(210,()=>{if(dead){clearInterval(iv);return;}
      if(who==='me')me=(me+1)%N;else ai=(ai+1)%N;
      if(who==='me')progress();draw(dice);vibrate(4);
      if(--left<=0){clearInterval(iv);done();}});}
  function settle(who,dice){
    if(who==='me'&&me===0){dead=true;ctx.score(28);
      ctx.end('你赢了！','飞行棋跑完一圈回到起点。',28,true);return;}
    if(who==='ai'&&ai===14){dead=true;
      ctx.end('AI 先到终点','你跑了 '+me+' 格，再来一局。',me,false);return;}
    if(me===ai){if(who==='me'){ai=14;msg.textContent='踩中 AI，把它打回起点！';}
      else{me=0;progress();msg.textContent='被 AI 踩中，你回到起点';}
      vibrate(24);draw(dice);}
    if(dice===6){msg.textContent=(who==='me'?'你':'AI')+'掷出 6，再掷一次';
      if(who==='ai')ctx.after(650,()=>rollAI());else rolling=false;return;}
    if(who==='me'){turn='ai';ctx.after(650,()=>rollAI());}
    else{turn='me';rolling=false;ctx.state('轮到你掷');}}
  function rollAI(){if(dead)return;const dice=rnd(1,6);draw(dice);
    msg.textContent='AI 掷出 '+dice+' 点';step('ai',dice,()=>settle('ai',dice));}
  const roll=()=>{if(dead||rolling||turn!=='me')return;rolling=true;
    const dice=rnd(1,6);draw(dice);msg.textContent='你掷出 '+dice+' 点';
    vibrate(10);step('me',dice,()=>settle('me',dice));};
  gBtns(ctx,[['掷骰子',roll,true]]);
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();roll();});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
