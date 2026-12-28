// animals 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  /* 简化斗兽棋：6x4，各6兽，兽阶大吃小，鼠吃象、象不能吃鼠，先进对方兽穴或吃光获胜 */
  const BEASTS={8:'象',7:'狮',6:'虎',5:'豹',4:'狼',3:'狗',2:'猫',1:'鼠'};
  const W=6,H=4;let board,sel,dead,captures,busy;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(6,54px)';bd.style.gap='5px';
  ctx.root.appendChild(bd);
  const msg=gMsg(ctx,'你执蓝在下：点兽再点相邻格移动/吃子');
  const reset=()=>{board=Array.from({length:H},()=>Array(W).fill(null));
    const mine=[8,6,4,3,2,1],ais=[1,2,3,4,6,8];
    mine.forEach((r,i)=>board[3][i]={side:'me',rank:r});
    ais.forEach((r,i)=>board[0][i]={side:'ai',rank:r});
    sel=null;dead=false;captures=0;busy=false;
    ctx.score(0);ctx.state('你先行');draw();};
  function draw(){bd.innerHTML='';
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=board[y][x];
      const c=h('button','cell');c.style.cssText='width:54px;height:54px;font-size:21px;position:relative';
      const den=(y===0&&x===2)||(y===3&&x===3);
      if(den)c.style.background='rgba(245,158,11,.4)';
      if(p){c.textContent=BEASTS[p.rank];
        c.style.background=p.side==='me'?'linear-gradient(135deg,#38bdf8,#2563eb)':
          'linear-gradient(135deg,#fb7185,#e11d48)';
        c.style.color='#fff';c.style.fontWeight='800';
        if(sel&&sel[0]===x&&sel[1]===y)c.style.outline='3px solid #f59e0b';}
      else if(den){c.textContent='穴';c.style.color='#92400e';c.style.fontSize='15px';}
      ctx.on(c,'click',()=>tap(x,y));bd.appendChild(c);}}
  const canEat=(a,b)=>a.rank===1&&b.rank===8?true:a.rank===8&&b.rank===1?false:a.rank>=b.rank;
  const movesFor=(x,y)=>Object.values(DIRS).map(([dx,dy])=>[x+dx,y+dy])
    .filter(([nx,ny])=>nx>=0&&ny>=0&&nx<W&&ny<H);
  function applyMove(x,y,nx,ny){const p=board[y][x],t=board[ny][nx];
    board[ny][nx]=p;board[y][x]=null;
    if(t&&p.side==='me'){captures++;ctx.score(captures);}
    return t;}
  function checkEnd(){const mine=board.flat().filter(p=>p&&p.side==='me').length;
    const ais=board.flat().filter(p=>p&&p.side==='ai').length;
    const inDen=board[0][2]&&board[0][2].side==='me';
    const aiDen=board[3][3]&&board[3][3].side==='ai';
    if(inDen||ais===0){dead=true;draw();
      ctx.end('你赢了！',inDen?'冲进对方兽穴。':'吃光了对方的兽。',captures+ (inDen?3:0),true);return true;}
    if(aiDen||mine===0){dead=true;draw();
      ctx.end('AI 获胜',aiDen?'AI 冲进了你的兽穴。':'你的兽被吃光了。',captures,false);return true;}
    return false;}
  function aiTurn(){if(dead)return;busy=true;ctx.state('AI 思考中');
    ctx.after(480,()=>{if(dead)return;
      let best=null,bestScore=-1e9;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=board[y][x];
        if(!p||p.side!=='ai')continue;
        movesFor(x,y).forEach(([nx,ny])=>{const t=board[ny][nx];
          if(t&&(t.side==='ai'||!canEat(p,t)))return;
          let s=Math.random()*3+ny*2;
          if(t)s+=20+t.rank*4-p.rank;
          if(nx===3&&ny===3)s+=100;
          if(s>bestScore){bestScore=s;best=[x,y,nx,ny];}});}
      if(best)applyMove(...best);
      busy=false;draw();
      if(!checkEnd()){ctx.state('轮到你');msg.textContent='点兽再点相邻格移动/吃子';}});}
  function tap(x,y){if(dead||busy)return;const p=board[y][x];
    if(sel){const[sx,sy]=sel;
      if(sx===x&&sy===y){sel=null;draw();return;}
      if(Math.abs(sx-x)+Math.abs(sy-y)===1){
        const me=board[sy][sx];
        if(p&&p.side==='me'){sel=[x,y];draw();return;}
        if(p&&!canEat(me,p)){msg.textContent=me.rank===8&&p.rank===1?
          '象不能吃鼠（鼠能吃象）':'兽阶不够，吃不掉对方';vibrate(18);return;}
        applyMove(sx,sy,x,y);sel=null;vibrate(10);draw();
        if(!checkEnd())aiTurn();return;}}
    if(p&&p.side==='me'){sel=[x,y];vibrate(6);draw();}
    else msg.textContent='先点你的一只兽（蓝色）';}
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
