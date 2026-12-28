// color 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  let level,lives,dead;
  const msg=h('div','bigmsg','找出颜色不同的那块');ctx.root.appendChild(msg);
  const bd=h('div','board');bd.style.gap='7px';ctx.root.appendChild(bd);
  const reset=()=>{level=1;lives=3;dead=false;round();ctx.state('3 条命');};
  function round(){
    const n=Math.min(7,2+Math.ceil(level/2));
    const size=Math.floor(308/n)-7;
    bd.style.gridTemplateColumns='repeat('+n+','+size+'px)';
    bd.innerHTML='';
    const hue=rnd(0,359),diff=Math.max(4,26-level*1.7);
    const odd=rnd(0,n*n-1);
    for(let i=0;i<n*n;i++){const c=h('button','cell');
      c.style.cssText='width:'+size+'px;height:'+size+'px;border-radius:12px;border:none;background:hsl('+
        hue+',72%,'+(i===odd?56+diff:56)+'%)';
      bd.appendChild(c);
      ctx.on(c,'click',()=>{if(dead)return;
        if(i===odd){level++;ctx.score(level);vibrate(10);
          msg.textContent='第 '+level+' 关';round();}
        else{lives--;vibrate(26);c.classList.add('shake');
          ctx.state('剩 '+lives+' 条命');
          if(lives<=0){dead=true;
            ctx.end('游戏结束','闯到第 '+level+' 关。',level,false);}
          else msg.textContent='点错了，剩 '+lives+' 条命';}});}
    ctx.score(level);}
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
