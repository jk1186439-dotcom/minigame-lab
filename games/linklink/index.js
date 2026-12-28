// linklink 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const R=6,C=6,ICONS=['heart','sun','moon','bolt','fruit','gem','bubble','star','target'];
  P.star=P.star||'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>';
  let grid,sel,dead;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(6,48px)';bd.style.gap='5px';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<R*C;i++){const c=h('button','cell');c.style.cssText='width:48px;height:48px';
    bd.appendChild(c);cells.push(c);ctx.on(c,'click',()=>tap(i));}
  const tools=h('div','gbtns');ctx.root.appendChild(tools);
  const hintBtn=h('button','btn btn-glass btn-sm','提示一对');
  const shuffleBtn=h('button','btn btn-glass btn-sm','重排剩余');
  tools.append(hintBtn,shuffleBtn);
  const reset=()=>{const vals=[];for(let i=0;i<R*C/2;i++){const v=i%ICONS.length;vals.push(v,v);}
    grid=shuffle(vals);sel=null;dead=false;draw();ctx.state('消除全部获胜');};
  function draw(){grid.forEach((v,i)=>{const c=cells[i];
      c.innerHTML=v<0?'':icon(ICONS[v],24);
      c.style.visibility=v<0?'hidden':'visible';
      c.style.background=i===sel?'linear-gradient(135deg,var(--accent),var(--accent2))':'var(--cell2)';
      c.style.color=i===sel?'#fff':'var(--accent)';});
    ctx.score(grid.filter(v=>v>=0).length);}
  /* 两折内连通（BFS 转弯数，允许走边框外一圈） */
  function canLink(a,b){
    const ax=a%C,ay=(a/C)|0,bx=b%C,by=(b/C)|0;
    const pass=(x,y)=>x>=-1&&y>=-1&&x<=C&&y<=R&&
      ((x===bx&&y===by)||x<0||y<0||x>=C||y>=R||grid[y*C+x]<0);
    const seen=new Map();const q=[[ax,ay,-1,0]];
    while(q.length){const[x,y,dir,turns]=q.shift();
      if(x===bx&&y===by)return true;
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],d)=>{
        const nx=x+dx,ny=y+dy,nt=turns+(dir!==-1&&dir!==d?1:0);
        if(nt>2||!pass(nx,ny))return;
        const key=nx+','+ny+','+d;
        if(seen.has(key)&&seen.get(key)<=nt)return;
        seen.set(key,nt);q.push([nx,ny,d,nt]);});}
    return false;}
  function findPair(){for(let i=0;i<grid.length;i++)if(grid[i]>=0)
    for(let j=i+1;j<grid.length;j++)if(grid[j]===grid[i]&&canLink(i,j))return[i,j];
    return null;}
  function tap(i){if(dead||grid[i]<0)return;
    if(sel===null){sel=i;draw();vibrate(5);return;}
    if(sel===i){sel=null;draw();return;}
    if(grid[sel]===grid[i]&&canLink(sel,i)){grid[sel]=grid[i]=-1;sel=null;draw();vibrate(14);
      if(grid.every(v=>v<0)){dead=true;ctx.end('全部消除！','连连看通关。',0,true);}
      else if(!findPair())toast('没有可连的了，点「重排剩余」','link');}
    else{sel=i;draw();vibrate(18);}}
  ctx.on(hintBtn,'click',()=>{const p=findPair();
    if(!p){toast('没有可连的了，点「重排剩余」','link');return;}
    p.forEach(i=>{cells[i].style.background='linear-gradient(135deg,#fbbf24,#fb923c)';cells[i].style.color='#fff';});
    setTimeout(draw,1100);});
  ctx.on(shuffleBtn,'click',()=>{const left=grid.filter(v=>v>=0);shuffle(left);
    let k=0;grid=grid.map(v=>v<0?-1:left[k++]);sel=null;draw();toast('已重排','restart');});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
