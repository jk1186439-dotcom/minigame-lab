// nummemory 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const showEl=h('div');showEl.style.cssText='min-height:104px;display:grid;place-items:center;'+
    'font-size:44px;font-weight:800;letter-spacing:8px;border-radius:18px;background:var(--cell);'+
    'border:1px solid var(--stroke);margin:10px 0';
  ctx.root.appendChild(showEl);
  const msg=gMsg(ctx,'记住闪现的数字串，然后用键盘复现');
  const input=h('div');input.style.cssText='text-align:center;font-size:30px;font-weight:800;'+
    'letter-spacing:8px;min-height:42px';ctx.root.appendChild(input);
  let seq,buf,level,dead,phase;
  const reset=()=>{level=3;dead=false;ctx.score(0);ctx.state('待开始');
    showEl.textContent='? ? ?';input.textContent='';buf='';phase='idle';};
  const round=()=>{seq=Array.from({length:level},()=>rnd(0,9)).join('');
    buf='';input.textContent='';phase='show';
    showEl.textContent=seq;msg.textContent='记住这 '+level+' 位数字…';
    ctx.state(level+' 位');vibrate(9);
    ctx.after(900+level*420,()=>{if(dead)return;phase='input';
      showEl.textContent='• '.repeat(level).trim();
      msg.textContent='请复现刚才的数字串';});};
  const start=()=>{level=3;dead=false;ctx.score(0);round();};
  const press=d=>{if(dead||phase!=='input')return;
    if(d==='del'){buf=buf.slice(0,-1);}
    else if(buf.length<level)buf+=d;
    input.textContent=buf;vibrate(5);
    if(buf.length===level){
      if(buf===seq){ctx.score(level);vibrate(14);
        msg.textContent='记对了！加一位';level++;
        if(level>12){dead=true;ctx.end('记忆大师！','记住了 12 位数字串。',12,true);return;}
        phase='wait';ctx.after(750,round);}
      else{dead=true;vibrate(28);
        ctx.end('记错了','正确答案是 '+seq+'，你记住了 '+(level-1)+' 位。',
          level-1,level-1>=7);}}};
  const pad=h('div','pad');pad.style.gridTemplateColumns='repeat(3,72px)';
  [1,2,3,4,5,6,7,8,9,'del',0].forEach(d=>{
    const b=h('button',null,d==='del'?'⌫':String(d));
    ctx.on(b,'pointerdown',e=>{e.preventDefault();press(d);});pad.appendChild(b);});
  ctx.root.appendChild(pad);
  gBtns(ctx,[['开始记忆',start,true]]);
  ctx.key(e=>{if(/^[0-9]$/.test(e.key))press(e.key);
    if(e.key==='Backspace')press('del');});
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
