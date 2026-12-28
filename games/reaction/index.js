// reaction 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const zone=h('button','cell');
  zone.style.cssText='width:100%;height:250px;border-radius:20px;font-size:19px;font-weight:800;text-align:center;padding:20px;line-height:1.6';
  ctx.root.appendChild(zone);
  const msg=h('div','submsg','共测 5 次取平均，越小越快（普通人约 250ms）');ctx.root.appendChild(msg);
  let phase='idle',t0=0,results=[],timer=null;
  const setZone=(bg,text)=>{zone.style.background=bg;zone.style.color='#fff';zone.innerHTML=text;};
  setZone('linear-gradient(135deg,var(--accent),var(--accent2))','点这里开始<br><small style="font-weight:500">等变绿立刻点</small>');
  ctx.score('—');ctx.state('0 / 5 次');
  ctx.on(zone,'pointerdown',e=>{e.preventDefault();
    if(phase==='idle'||phase==='done'){
      if(phase==='done')results=[];
      phase='waiting';setZone('linear-gradient(135deg,#fb7185,#e11d48)','等变绿…<br><small style="font-weight:500">别提前点</small>');
      timer=ctx.after(rnd(1200,3800),()=>{phase='ready';t0=performance.now();
        setZone('linear-gradient(135deg,#34d399,#059669)','点！');vibrate(8);});
    }else if(phase==='waiting'){
      clearTimeout(timer);phase='idle';
      setZone('linear-gradient(135deg,#fb923c,#ea580c)','太早了，犯规！<br><small style="font-weight:500">点这里重来</small>');
      vibrate(25);
    }else if(phase==='ready'){
      const ms=Math.round(performance.now()-t0);results.push(ms);vibrate(12);
      ctx.score(ms);ctx.state(results.length+' / 5 次');
      if(results.length>=5){phase='done';
        const avg=Math.round(results.reduce((a,b)=>a+b,0)/5);
        setZone('linear-gradient(135deg,var(--accent),var(--accent2))','平均 '+avg+' ms<br><small style="font-weight:500">点这里再测一轮</small>');
        ctx.end('测试完成','5 次成绩 '+results.join(' / ')+' ms，平均 '+avg+' ms。',avg,avg<300);}
      else{phase='idle';
        setZone('linear-gradient(135deg,var(--accent),var(--accent2))',ms+' ms<br><small style="font-weight:500">点这里测下一次（'+results.length+'/5）</small>');}
    }});
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
