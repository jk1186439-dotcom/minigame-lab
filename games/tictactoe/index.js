// tictactoe 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  let grid,dead,round=0,wins=0;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(3,88px)';ctx.root.appendChild(bd);
  const msg=h('div','bigmsg','你执 X 先行');ctx.root.appendChild(msg);
  const cells=[];
  for(let i=0;i<9;i++){const c=h('button','cell');c.style.cssText='width:88px;height:88px;font-size:40px;border-radius:18px';
    bd.appendChild(c);cells.push(c);ctx.on(c,'click',()=>tap(i));}
  const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner=b=>{for(const[a,c,d]of LINES)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];
    return b.every(v=>v)?'draw':null;};
  const minimax=(b,turn)=>{const w=winner(b);
    if(w==='O')return{score:10};if(w==='X')return{score:-10};if(w==='draw')return{score:0};
    let best=turn==='O'?{score:-99}:{score:99};
    b.forEach((v,i)=>{if(v)return;b[i]=turn;
      const r=minimax(b,turn==='O'?'X':'O');b[i]='';
      if(turn==='O'?r.score>best.score:r.score<best.score)best={score:r.score,move:i};});
    return best;};
  const draw=()=>{grid.forEach((v,i)=>{cells[i].textContent=v;
    cells[i].style.color=v==='X'?'var(--accent)':'#fb7185';});
    ctx.score(wins);};
  const reset=()=>{grid=Array(9).fill('');dead=false;draw();
    msg.textContent='第 '+(round+1)+' 局 · 你执 X 先行';ctx.state('进行中');};
  reset();
  function finish(w){dead=true;round++;
    if(w==='X'){wins++;ctx.end('你赢了！','居然赢了最优 AI，太强了。累计胜 '+wins+' 局。',wins,true);}
    else if(w==='O')ctx.end('AI 获胜','累计胜 '+wins+' 局，再试一次。',wins,false);
    else ctx.end('平局','逼平最优 AI 已经很厉害。累计胜 '+wins+' 局。',wins,true);}
  function tap(i){if(dead||grid[i])return;grid[i]='X';draw();vibrate(8);
    let w=winner(grid);if(w){finish(w);return;}
    msg.textContent='AI 思考中…';
    ctx.after(300,()=>{if(dead)return;const m=minimax(grid.slice(),'O').move;
      if(m!=null)grid[m]='O';draw();w=winner(grid);
      if(w)finish(w);else msg.textContent='轮到你';});}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
