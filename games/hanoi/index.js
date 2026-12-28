// hanoi 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const N=5;let pegs,steps,sel,dead;
  const wrap=h('div');wrap.style.cssText='display:flex;gap:10px;justify-content:center';ctx.root.appendChild(wrap);
  const pegEls=[0,1,2].map(i=>{const p=h('button');
    p.style.cssText='flex:1;max-width:104px;height:196px;border-radius:16px;background:var(--cell);border:1px solid var(--stroke);position:relative;padding:0';
    wrap.appendChild(p);ctx.on(p,'click',()=>tap(i));return p;});
  const msg=h('div','submsg','点柱子拿起最上面的圆盘，再点目标柱子放下');ctx.root.appendChild(msg);
  const COL=['#fb7185','#fb923c','#fbbf24','#34d399','#38bdf8'];
  const reset=()=>{pegs=[[5,4,3,2,1],[],[]];steps=0;sel=null;dead=false;draw();ctx.state('目标：移到最右');};
  function draw(){pegEls.forEach((p,i)=>{p.innerHTML='<span style="position:absolute;left:50%;top:16px;bottom:14px;width:6px;margin-left:-3px;border-radius:3px;background:var(--muted);opacity:.6"></span>';
      p.style.outline=sel===i?'2px solid var(--accent)':'none';
      pegs[i].forEach((d,j)=>{const disk=h('span');
        const w=34+d*13;
        disk.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:'+(14+j*27)+'px;width:'+w+'px;height:23px;border-radius:12px;background:'+COL[d-1]+';box-shadow:inset 0 1px 0 rgba(255,255,255,.5)'+(sel===i&&j===pegs[i].length-1?';bottom:'+(14+j*27+16)+'px':'');
        p.appendChild(disk);});});
    ctx.score(steps);}
  function tap(i){if(dead)return;
    if(sel===null){if(pegs[i].length){sel=i;draw();vibrate(6);}return;}
    if(sel===i){sel=null;draw();return;}
    const disk=pegs[sel][pegs[sel].length-1],top=pegs[i][pegs[i].length-1];
    if(top&&top<disk){msg.textContent='大盘不能压在小盘上';pegEls[i].classList.add('shake');
      setTimeout(()=>pegEls[i].classList.remove('shake'),650);vibrate(20);return;}
    pegs[i].push(pegs[sel].pop());sel=null;steps++;draw();vibrate(8);
    msg.textContent='点柱子拿起最上面的圆盘，再点目标柱子放下';
    if(pegs[2].length===N){dead=true;
      ctx.end('搬运完成！','共 '+steps+' 步（最少 31 步）。',steps,true);}}
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
