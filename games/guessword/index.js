// guessword 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const WORDS=[['apple','苹果'],['banana','香蕉'],['cat','猫'],['dog','狗'],['book','书'],
    ['water','水'],['happy','开心的'],['school','学校'],['friend','朋友'],['music','音乐'],
    ['orange','橙子'],['tiger','老虎'],['panda','熊猫'],['flower','花'],['sunny','晴朗的'],
    ['winter','冬天'],['summer','夏天'],['family','家人'],['morning','早上'],['computer','电脑']];
  let word,cn,guessed,lives,score,dead,round;
  const hint=h('div','bigmsg','');ctx.root.appendChild(hint);
  const slots=h('div');slots.style.cssText='display:flex;gap:6px;justify-content:center;margin:14px 0;flex-wrap:wrap';
  ctx.root.appendChild(slots);
  const kb=h('div');kb.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center';
  ctx.root.appendChild(kb);
  const msg=h('div','submsg','点字母猜单词，猜错扣一条命');ctx.root.appendChild(msg);
  const keys={};
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(ch=>{
    const b=h('button','btn btn-glass btn-sm',ch.toUpperCase());
    b.style.cssText='min-width:40px;padding:0 4px';
    keys[ch]=b;kb.appendChild(b);
    ctx.on(b,'click',()=>pick(ch));});
  const draw=()=>{slots.innerHTML=[...word].map(ch=>
      '<span class="cell" style="width:38px;height:46px;font-size:20px">'+
      (guessed.has(ch)?ch.toUpperCase():'')+'</span>').join('');
    ctx.score(score);ctx.state('剩 '+lives+' 条命');};
  const next=()=>{const w=WORDS[rnd(0,WORDS.length-1)];word=w[0];cn=w[1];
    guessed=new Set();lives=6;round++;
    hint.textContent='第 '+round+' 题：'+cn+'（'+word.length+' 个字母）';
    Object.values(keys).forEach(b=>{b.disabled=false;b.className='btn btn-glass btn-sm';});
    draw();};
  const reset=()=>{score=0;round=0;dead=false;next();};
  reset();
  function pick(ch){if(dead||guessed.has(ch))return;
    keys[ch].disabled=true;
    if(word.includes(ch)){guessed.add(ch);keys[ch].className='btn btn-main btn-sm';vibrate(9);draw();
      if([...word].every(c=>guessed.has(c))){score+=10+lives*2;ctx.score(score);
        msg.textContent='猜对了！'+word+' = '+cn+'，下一题';
        if(round>=5){dead=true;
          ctx.end('挑战完成','5 题全部猜完，得分 '+score+'。',score,true);}
        else ctx.after(900,next);}}
    else{keys[ch].className='btn btn-danger btn-sm';lives--;vibrate(24);draw();
      msg.textContent='没有字母 '+ch.toUpperCase()+'，剩 '+lives+' 条命';
      if(lives<=0){dead=true;
        ctx.end('游戏结束','答案是 '+word+'（'+cn+'），得分 '+score+'。',score,false);}}}
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
