// watersort 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const COLORS=[['#fb7185','红'],['#38bdf8','蓝'],['#34d399','绿'],['#f59e0b','黄']];
  const TEMPLATES=[
    [[0,1,2,3],[1,2,3,0],[2,3,0,1],[3,0,1,2],[],[]],
    [[0,0,1,2],[1,1,2,3],[2,2,3,0],[3,3,0,1],[],[]],
    [[0,1,1,0],[2,3,3,2],[1,2,0,3],[3,0,2,1],[],[]]];
  let tubes,sel,moves,dead,hist;
  const wrap=h('div');wrap.style.cssText='display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:8px 0';
  ctx.root.appendChild(wrap);
  const msg=gMsg(ctx,'点一支试管拿起，再点目标试管倒水');
  const reset=()=>{tubes=TEMPLATES[rnd(0,TEMPLATES.length-1)].map(t=>t.slice());
    sel=null;moves=0;dead=false;hist=[];ctx.score(0);ctx.state('同色归一');draw();};
  function draw(){wrap.innerHTML='';
    tubes.forEach((t,i)=>{const tube=h('button');
      tube.style.cssText='width:46px;height:158px;border:3px solid '+(sel===i?'#e11d48':'var(--stroke)')+
        ';border-top:none;border-radius:0 0 18px 18px;display:flex;flex-direction:column-reverse;'+
        'overflow:hidden;background:var(--cell);padding:0;transition:transform .2s var(--spring);'+
        (sel===i?'transform:translateY(-9px)':'');
      tube.setAttribute('aria-label','试管'+(i+1));
      t.forEach(c=>{const seg=h('div');
        seg.style.cssText='height:37px;flex:none;background:'+COLORS[c][0]+
          ';border-top:2px solid rgba(255,255,255,.5)';
        tube.appendChild(seg);});
      ctx.on(tube,'click',()=>tap(i));wrap.appendChild(tube);});}
  const topRun=t=>{if(!t.length)return[null,0];const c=t[t.length-1];let n=0;
    for(let i=t.length-1;i>=0&&t[i]===c;i--)n++;return[c,n];};
  const won=()=>tubes.every(t=>!t.length||(t.length===4&&t.every(c=>c===t[0])));
  function tap(i){if(dead)return;
    if(sel===null){if(!tubes[i].length){msg.textContent='这支是空的';return;}
      sel=i;draw();vibrate(6);return;}
    if(sel===i){sel=null;draw();return;}
    const from=tubes[sel],to=tubes[i],[c,run]=topRun(from);
    if(to.length>=4){msg.textContent='目标试管满了';vibrate(18);return;}
    if(to.length&&to[to.length-1]!==c){
      msg.textContent='只能倒到同色顶层或空试管上';vibrate(18);return;}
    hist.push(tubes.map(t=>t.slice()));
    const n=Math.min(run,4-to.length);
    for(let k=0;k<n;k++)to.push(from.pop());
    moves++;ctx.score(moves);sel=null;vibrate(10);draw();
    msg.textContent='倒了 '+n+' 层'+COLORS[c][1]+'水';
    if(won()){dead=true;ctx.end('水排序完成！','共倒了 '+moves+' 次。',moves,true);}}
  gBtns(ctx,[['撤销',()=>{const s=hist.pop();if(s){tubes=s;sel=null;draw();}}],
    ['换一题',()=>reset(),true]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
