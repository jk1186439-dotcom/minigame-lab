// dice 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const face=n=>{const dots={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
    return '<span style="display:grid;grid-template-columns:repeat(3,1fr);width:64px;height:64px;padding:9px;border-radius:15px;background:#fff;box-shadow:0 5px 12px rgba(2,12,40,.3);margin:4px">'+
      Array.from({length:9},(_,i)=>'<span style="display:grid;place-items:center">'+
        (dots.includes(i)?'<span style="width:11px;height:11px;border-radius:50%;background:'+(n===1?'#e11d48':'#0f172a')+'"></span>':'')+'</span>').join('')+'</span>';};
  const area=h('div');ctx.root.appendChild(area);
  const msg=h('div','bigmsg','点掷骰子，先赢 5 局');ctx.root.appendChild(msg);
  const bs=h('div','gbtns');const rollBtn=h('button','btn btn-main',icon('dice',18)+'掷骰子');
  bs.appendChild(rollBtn);ctx.root.appendChild(bs);
  let wins=0,losses=0,dead=false,busy=false;
  const show=(a,b,c,d)=>{area.innerHTML=
    '<div class="submsg">你 '+(a+b)+' 点</div><div style="display:flex;justify-content:center">'+face(a)+face(b)+'</div>'+
    '<div class="submsg">电脑 '+(c+d)+' 点</div><div style="display:flex;justify-content:center">'+face(c)+face(d)+'</div>';};
  show(6,6,1,1);ctx.score(0);ctx.state('0 : 0');
  ctx.on(rollBtn,'click',()=>{if(dead||busy)return;busy=true;vibrate(10);
    let t=0;const spin=ctx.every(80,()=>{show(rnd(1,6),rnd(1,6),rnd(1,6),rnd(1,6));
      if(++t>8){clearInterval(spin);busy=false;
        const a=rnd(1,6),b=rnd(1,6),c=rnd(1,6),d=rnd(1,6);show(a,b,c,d);
        if(a+b>c+d){wins++;msg.textContent='你赢这一局！';vibrate(14);}
        else if(a+b<c+d){losses++;msg.textContent='电脑赢这一局';vibrate(20);}
        else msg.textContent='平局，再掷';
        ctx.score(wins);ctx.state(wins+' : '+losses);
        if(wins>=5){dead=true;ctx.end('你赢了！','比分 '+wins+' : '+losses+'。',wins,true);}
        else if(losses>=5){dead=true;ctx.end('电脑获胜','比分 '+wins+' : '+losses+'。',wins,false);}}});});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
