// onestroke 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const LEVELS=[
    {pts:[[90,70],[270,70],[270,250],[90,250],[180,160]],
     edges:[[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]]},
    {pts:[[180,45],[300,150],[255,300],[105,300],[60,150],[180,175]],
     edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[1,5],[2,5],[3,5],[4,5]]},
    {pts:[[70,60],[180,60],[290,60],[70,180],[180,180],[290,180],[180,300]],
     edges:[[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[5,6],[4,6]]}];
  const{cv,g}=makeCanvas(ctx,360,360);
  const msg=gMsg(ctx,'点一个点开始，沿线连通所有边不重复');
  let lv,path,used,dead,total;
  const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;
  const load=n=>{lv=n;path=[];used=new Set();
    msg.textContent='第 '+(n+1)+' / 3 关 · 共 '+LEVELS[n].edges.length+' 条边';draw();};
  const reset=()=>{dead=false;total=0;ctx.score(0);ctx.state('一笔画');load(0);};
  function draw(){const L=LEVELS[lv];g.clearRect(0,0,360,360);
    L.edges.forEach(([a,b])=>{const on=used.has(key(a,b));
      g.strokeStyle=on?'#059669':'rgba(100,116,139,.55)';g.lineWidth=on?6:4;g.lineCap='round';
      g.beginPath();g.moveTo(L.pts[a][0],L.pts[a][1]);g.lineTo(L.pts[b][0],L.pts[b][1]);g.stroke();});
    L.pts.forEach((p,i)=>{const cur=path[path.length-1]===i;
      g.fillStyle=cur?'#e11d48':path.includes(i)?'#0284c7':'#f59e0b';
      g.beginPath();g.arc(p[0],p[1],cur?17:14,0,7);g.fill();
      g.fillStyle='#fff';g.beginPath();g.arc(p[0]-4,p[1]-4,4,0,7);g.fill();});
    ctx.state('已连 '+used.size+' / '+L.edges.length+' 边');}
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();if(dead)return;
    const r=cv.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*360,y=(e.clientY-r.top)/r.height*360;
    const L=LEVELS[lv];
    let best=-1,bd=1e9;L.pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);
      if(d<bd){bd=d;best=i;}});
    if(bd>42)return;
    if(!path.length){path=[best];vibrate(8);draw();return;}
    const cur=path[path.length-1];
    if(best===cur)return;
    const isEdge=L.edges.some(([a,b])=>key(a,b)===key(cur,best));
    if(!isEdge){msg.textContent='这两个点之间没有线';vibrate(18);return;}
    if(used.has(key(cur,best))){msg.textContent='这条边已经走过了，不能重复';vibrate(18);return;}
    used.add(key(cur,best));path.push(best);total++;ctx.score(total);vibrate(9);draw();
    if(used.size===L.edges.length){vibrate([14,40,14]);
      if(lv>=2){dead=true;ctx.end('一笔画全部完成！','3 关共连了 '+total+' 条边。',total,true);}
      else{msg.textContent='过关！下一关';ctx.after(700,()=>load(lv+1));}}
    else{const stuck=!L.edges.some(([a,b])=>(a===best||b===best)&&!used.has(key(a,b)));
      if(stuck)msg.textContent='走进死胡同了，点撤销退一步';}});
  gBtns(ctx,[['撤销',()=>{if(path.length<2){path=[];used.clear();}
      else{const b=path.pop();used.delete(key(path[path.length-1],b));}draw();}],
    ['重开本关',()=>load(lv)]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
