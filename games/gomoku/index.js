// gomoku 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=11,S=29,{cv,g}=makeCanvas(ctx,N*S,N*S);
  let grid,dead,moves;
  const reset=()=>{grid=Array.from({length:N},()=>Array(N).fill(0));dead=false;moves=0;
    ctx.score(0);ctx.state('你执黑先行');draw();};
  const winAt=(x,y,p)=>[[1,0],[0,1],[1,1],[1,-1]].some(([dx,dy])=>{
    let n=1;for(const s of[1,-1]){let i=1;
      while(grid[y+dy*i*s]&&grid[y+dy*i*s][x+dx*i*s]===p){n++;i++;}}
    return n>=5;});
  const lineScore=(x,y,p)=>{let best=0;
    [[1,0],[0,1],[1,1],[1,-1]].forEach(([dx,dy])=>{
      let n=1,open=0;
      for(const s of[1,-1]){let i=1;
        while(grid[y+dy*i*s]&&grid[y+dy*i*s][x+dx*i*s]===p){n++;i++;}
        if(grid[y+dy*i*s]&&grid[y+dy*i*s][x+dx*i*s]===0)open++;}
      const v=n>=5?100000:n===4?(open===2?12000:1500):n===3?(open===2?900:90):n===2?(open===2?60:8):3;
      best+=v;});
    return best;};
  const aiMove=()=>{let best=-1,pick=null;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(grid[y][x])continue;
      const near=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]
        .some(([dx,dy])=>grid[y+dy]&&grid[y+dy][x+dx]);
      if(!near&&moves>1)continue;
      const v=lineScore(x,y,2)*1.15+lineScore(x,y,1)+Math.random()*4;
      if(v>best){best=v;pick=[x,y];}}
    if(!pick)return;
    grid[pick[1]][pick[0]]=2;moves++;draw();
    if(winAt(pick[0],pick[1],2)){dead=true;ctx.end('AI 获胜','白棋先连成五子，再来一局？',moves,false);}
    else if(moves>=N*N){dead=true;ctx.end('平局','棋盘下满了。',moves,false);}
    else ctx.state('轮到你');};
  ctx.on(cv,'pointerdown',e=>{if(dead)return;
    const r=cv.getBoundingClientRect();
    const x=Math.round((e.clientX-r.left)/r.width*N-0.5),y=Math.round((e.clientY-r.top)/r.height*N-0.5);
    if(x<0||y<0||x>=N||y>=N||grid[y][x])return;
    grid[y][x]=1;moves++;ctx.score(moves);draw();vibrate(8);
    if(winAt(x,y,1)){dead=true;ctx.end('你赢了！','黑棋连成五子，共 '+moves+' 手。',moves,true);return;}
    ctx.state('AI 思考中…');ctx.after(320,()=>{if(!dead)aiMove();});});
  function draw(){g.clearRect(0,0,N*S,N*S);
    g.fillStyle='#e7c07a';g.beginPath();g.roundRect(0,0,N*S,N*S,10);g.fill();
    g.strokeStyle='rgba(120,80,30,.65)';g.lineWidth=1;
    for(let i=0;i<N;i++){g.beginPath();g.moveTo(S/2+i*S,S/2);g.lineTo(S/2+i*S,N*S-S/2);g.stroke();
      g.beginPath();g.moveTo(S/2,S/2+i*S);g.lineTo(N*S-S/2,S/2+i*S);g.stroke();}
    grid.forEach((r,y)=>r.forEach((v,x)=>{if(!v)return;
      const gr=g.createRadialGradient(x*S+S/2-4,y*S+S/2-4,2,x*S+S/2,y*S+S/2,13);
      if(v===1){gr.addColorStop(0,'#64748b');gr.addColorStop(1,'#0f172a');}
      else{gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#cbd5e1');}
      g.fillStyle=gr;g.beginPath();g.arc(x*S+S/2,y*S+S/2,12.5,0,7);g.fill();}));}
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
