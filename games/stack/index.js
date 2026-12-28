// stack 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const W=320,H=440,{cv,g}=makeCanvas(ctx,W,H);
  let layers,cur,dir,speed,dead,camY;
  const reset=()=>{layers=[{x:60,w:200}];cur={x:0,w:200};dir=1;speed=2.6;dead=false;camY=0;
    ctx.score(0);ctx.state('点击放下方块');};
  reset();
  const drop=()=>{if(dead)return;const top=layers[layers.length-1];
    const left=Math.max(cur.x,top.x),right=Math.min(cur.x+cur.w,top.x+top.w);
    if(right-left<=2){dead=true;
      ctx.end('塔倒了','叠了 '+(layers.length-1)+' 层。',layers.length-1,false);return;}
    const perfect=Math.abs(cur.x-top.x)<5;
    layers.push({x:left,w:perfect?top.w:right-left});
    ctx.score(layers.length-1);vibrate(perfect?16:9);
    if(perfect)toast('完美对齐！','check');
    cur={x:dir>0?0:W-layers[layers.length-1].w,w:layers[layers.length-1].w};
    speed=Math.min(6.5,2.6+layers.length*0.16);};
  ctx.on(cv,'pointerdown',e=>{e.preventDefault();drop();});
  ctx.key(e=>{if(e.key===' '){e.preventDefault();drop();}});
  ctx.raf(dt=>{const k=dt/16.7;
    if(!dead){cur.x+=dir*speed*k;
      if(cur.x+cur.w>W){cur.x=W-cur.w;dir=-1;}
      if(cur.x<0){cur.x=0;dir=1;}}
    const targetCam=Math.max(0,layers.length*26-(H-170));
    camY+=(targetCam-camY)*Math.min(1,.12*k);
    g.clearRect(0,0,W,H);
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'rgba(56,189,248,.25)');sky.addColorStop(1,'rgba(129,140,248,.10)');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    const drawBlock=(b,i,alpha)=>{g.globalAlpha=alpha;
      g.fillStyle='hsl('+((200+i*14)%360)+',80%,'+(58-(i%3)*5)+'%)';
      g.beginPath();g.roundRect(b.x,H-46-(i+1)*26+camY,b.w,24,6);g.fill();g.globalAlpha=1;};
    layers.forEach((b,i)=>drawBlock(b,i,1));
    if(!dead)drawBlock(cur,layers.length,.92);
    g.fillStyle='rgba(120,90,40,.6)';g.fillRect(0,H-46+camY,W,5);
  });
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
