// classify 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const ITEMS=[['苹果','食物'],['香蕉','食物'],['面包','食物'],['鸡蛋','食物'],['米饭','食物'],
    ['小狗','动物'],['老虎','动物'],['熊猫','动物'],['金鱼','动物'],['老鹰','动物'],
    ['汽车','交通'],['飞机','交通'],['轮船','交通'],['火车','交通'],['单车','交通'],
    ['红色','颜色'],['蓝色','颜色'],['绿色','颜色'],['黄色','颜色'],['紫色','颜色']];
  const CATS3=['食物','动物','交通','颜色'];
  const itemEl=h('div');itemEl.style.cssText='min-height:118px;display:grid;place-items:center;'+
    'font-size:46px;font-weight:800;border-radius:20px;background:linear-gradient(135deg,rgba(56,189,248,.2),rgba(129,140,248,.2));'+
    'border:1px solid var(--stroke);margin:10px 0';
  ctx.root.appendChild(itemEl);
  const msg=gMsg(ctx,'60 秒内把词语分到正确类别');
  let queue,cur,score,correct,time,dead,tick;
  const reset=()=>{queue=shuffle(ITEMS.slice());cur=null;score=0;correct=0;
    time=60;dead=true;itemEl.textContent='准备好了吗';
    ctx.score(0);ctx.state('待开始');if(tick)clearInterval(tick);};
  const next=()=>{if(!queue.length)queue=shuffle(ITEMS.slice());
    cur=queue.pop();itemEl.textContent=cur[0];};
  const start=()=>{reset();dead=false;next();ctx.state('剩 60 秒');
    msg.textContent='点下面的类别按钮分类';
    tick=ctx.every(1000,()=>{if(dead)return;time--;ctx.state('剩 '+time+' 秒');
      if(time<=0){dead=true;ctx.end('时间到','分对 '+correct+' 个，得分 '+score+'。',
        score,score>=300);}});};
  const choose=cat=>{if(dead||!cur)return;
    if(cat===cur[1]){correct++;score+=20;ctx.score(score);
      msg.textContent='分对了！+20';vibrate(9);}
    else{score=Math.max(0,score-10);ctx.score(score);
      msg.textContent='错了，「'+cur[0]+'」是'+cur[1]+'类 -10';vibrate(20);}
    next();};
  const bs=h('div','gbtns');
  CATS3.forEach(c=>{const b=h('button','btn btn-glass',c);
    b.style.cssText='flex:1;min-width:70px';
    ctx.on(b,'pointerdown',e=>{e.preventDefault();choose(c);});bs.appendChild(b);});
  ctx.root.appendChild(bs);
  gBtns(ctx,[['开始分类',start,true]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
