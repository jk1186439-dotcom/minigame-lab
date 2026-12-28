// pacman 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const MAP=['###########','#.........#','#.##.#.##.#','#....#....#','#.##...##.#','#....#....#','#.##.#.##.#','#....o....#','###########'];
  const R=MAP.length,C=MAP[0].length,S=30,{cv,g}=makeCanvas(ctx,C*S,R*S);
  let dots,total,score,lives,dead,pac,ghosts,power;
  const wall=(x,y)=>x<0||y<0||x>=C||y>=R||MAP[y][x]==='#';
  const resetPos=()=>{pac={x:5,y:7,dx:0,dy:0,ndx:0,ndy:0};
    ghosts=[{x:1,y:1,c:'#fb7185'},{x:9,y:1,c:'#38bdf8'},{x:9,y:7,c:'#fb923c'}];power=0;};
  const reset=()=>{dots=new Set();MAP.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='.'||ch==='o')dots.add(x+','+y);}));
    total=dots.size;score=0;lives=3;dead=false;resetPos();ctx.score(0);ctx.state('滑动开始');};
  reset();
  const turn=d=>{const m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];pac.ndx=m[0];pac.ndy=m[1];};
  swipe(ctx,cv,turn);
  ctx.key(e=>{const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(m){e.preventDefault();turn(m);}});
  padBtns(ctx,[null,['↑',()=>turn('up'),'上'],null,['←',()=>turn('left'),'左'],['↓',()=>turn('down'),'下'],['→',()=>turn('right'),'右']]);
  let tick=0;
  ctx.every(190,()=>{if(dead)return;tick++;
    if(!wall(pac.x+pac.ndx,pac.y+pac.ndy)&&(pac.ndx||pac.ndy)){pac.dx=pac.ndx;pac.dy=pac.ndy;}
    if(!wall(pac.x+pac.dx,pac.y+pac.dy)){pac.x+=pac.dx;pac.y+=pac.dy;}
    const k=pac.x+','+pac.y;
    if(dots.has(k)){dots.delete(k);score+=MAP[pac.y][pac.x]==='o'?50:10;
      if(MAP[pac.y][pac.x]==='o')power=26;ctx.score(score);}
    if(dots.size===0){dead=true;ctx.end('吃光啦！','得分 '+score+'，剩余 '+lives+' 条命。',score,true);draw();return;}
    if(power>0)power--;
    if(tick%2===0)ghosts.forEach(gh=>{
      const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!wall(gh.x+dx,gh.y+dy));
      opts.sort((a,b)=>{const da=Math.abs(gh.x+a[0]-pac.x)+Math.abs(gh.y+a[1]-pac.y);
        const db=Math.abs(gh.x+b[0]-pac.x)+Math.abs(gh.y+b[1]-pac.y);
        return power>0?db-da:(Math.random()<.75?da-db:Math.random()-.5);});
      if(opts.length){gh.x+=opts[0][0];gh.y+=opts[0][1];}});
    const hitG=ghosts.find(gh=>gh.x===pac.x&&gh.y===pac.y);
    if(hitG){if(power>0){score+=200;ctx.score(score);hitG.x=5;hitG.y=1;vibrate(15);}
      else{lives--;vibrate(30);
        if(lives<=0){dead=true;ctx.end('被抓住了','得分 '+score+'，还剩 '+dots.size+' 颗豆子。',score,false);}
        else{resetPos();ctx.state('剩 '+lives+' 条命');}}}
    draw();
  });
  function draw(){g.clearRect(0,0,C*S,R*S);g.fillStyle='#0d2450';g.fillRect(0,0,C*S,R*S);
    MAP.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='#'){g.fillStyle='#2563eb';
      g.beginPath();g.roundRect(x*S+2,y*S+2,S-4,S-4,7);g.fill();}}));
    dots.forEach(k=>{const[x,y]=k.split(',').map(Number);g.fillStyle='#fde68a';
      g.beginPath();g.arc(x*S+S/2,y*S+S/2,MAP[y][x]==='o'?7:3,0,7);g.fill();});
    ghosts.forEach(gh=>{g.fillStyle=power>0?'#818cf8':gh.c;
      g.beginPath();g.arc(gh.x*S+S/2,gh.y*S+S/2-2,11,Math.PI,0);
      g.lineTo(gh.x*S+S/2+11,gh.y*S+S/2+10);g.lineTo(gh.x*S+S/2-11,gh.y*S+S/2+10);g.fill();
      g.fillStyle='#fff';g.beginPath();g.arc(gh.x*S+S/2-4,gh.y*S+S/2-4,3,0,7);g.arc(gh.x*S+S/2+4,gh.y*S+S/2-4,3,0,7);g.fill();});
    const ang=Math.atan2(pac.dy,pac.dx)||0,mouth=.32+.22*Math.sin(Date.now()/90);
    g.fillStyle='#fbbf24';g.beginPath();g.moveTo(pac.x*S+S/2,pac.y*S+S/2);
    g.arc(pac.x*S+S/2,pac.y*S+S/2,12,ang+mouth,ang+Math.PI*2-mouth);g.fill();
  }
  draw();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
