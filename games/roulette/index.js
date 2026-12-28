// roulette 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  const{cv,g}=makeCanvas(ctx,300,300);
  const msg=gMsg(ctx,'选红/黑/单/双下注，每注 10 筹码，猜中翻倍');
  const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  let chips,bet,angle,spinning,dead,ballA;
  const reset=()=>{chips=100;bet=null;angle=0;ballA=0;spinning=false;dead=false;
    ctx.score(chips);ctx.state('筹码 100');draw(null);};
  function draw(result){g.clearRect(0,0,300,300);
    g.save();g.translate(150,150);
    for(let i=0;i<37;i++){const a=angle+i/37*Math.PI*2;
      g.fillStyle=i===0?'#059669':REDS.has(i)?'#e11d48':'#1e293b';
      g.beginPath();g.moveTo(0,0);g.arc(0,0,138,a,a+Math.PI*2/37);g.fill();
      g.save();g.rotate(a+Math.PI/37);g.fillStyle='#fff';
      g.font='700 11px sans-serif';g.textAlign='center';g.fillText(i,118,4);g.restore();}
    g.fillStyle='#f8fafc';g.beginPath();g.arc(0,0,62,0,7);g.fill();
    g.strokeStyle='#cbd5e1';g.lineWidth=3;g.beginPath();g.arc(0,0,138,0,7);g.stroke();
    g.fillStyle='#0b2447';g.font='800 30px sans-serif';g.textAlign='center';
    g.fillText(result==null?'?':result,0,11);
    g.fillStyle='#f59e0b';g.beginPath();
    g.arc(Math.cos(ballA)*104,Math.sin(ballA)*104,9,0,7);g.fill();
    g.restore();}
  const pick=b=>{if(dead||spinning)return;bet=b;
    msg.textContent='已选「'+{red:'红',black:'黑',odd:'单',even:'双'}[b]+'」，点开始转动';
    vibrate(8);syncBtns();};
  const btns=gBtns(ctx,[['红',()=>pick('red')],['黑',()=>pick('black')],
    ['单',()=>pick('odd')],['双',()=>pick('even')]]);
  function syncBtns(){Object.entries(btns).forEach(([label,b])=>{
    const on={红:'red',黑:'black',单:'odd',双:'even'}[label]===bet;
    b.className='btn btn-sm '+(on?'btn-main':'btn-glass');});}
  const spin=()=>{if(dead||spinning)return;
    if(!bet){msg.textContent='先选红/黑/单/双';toast('先选一种下注','qmark');return;}
    if(chips<10){dead=true;ctx.end('筹码不够了','最终筹码 '+chips+'。',chips,false);return;}
    chips-=10;ctx.score(chips);spinning=true;vibrate(10);
    const result=rnd(0,36);let t=0;const startA=angle;
    const iv=ctx.every(30,()=>{t+=30;const p=Math.min(1,t/1900),ease=1-Math.pow(1-p,3);
      angle=startA+ease*Math.PI*7;ballA=-ease*Math.PI*11;draw(p>=1?result:null);
      if(p>=1){clearInterval(iv);spinning=false;
        const win=result!==0&&((bet==='red'&&REDS.has(result))||
          (bet==='black'&&!REDS.has(result))||
          (bet==='odd'&&result%2===1)||(bet==='even'&&result%2===0));
        if(win)chips+=20;
        ctx.score(chips);ctx.state('筹码 '+chips);
        msg.textContent='开出 '+result+'（'+(result===0?'绿':REDS.has(result)?'红':'黑')+
          '），'+(win?'猜中了 +20':'没猜中');
        vibrate(win?[14,40,14]:18);
        if(chips<10){dead=true;ctx.after(650,()=>
          ctx.end('筹码用完了','轮盘最终筹码 '+chips+'。',chips,false));}}});};
  const cash=()=>{if(dead||spinning)return;dead=true;
    ctx.end('收手离场','带走 '+chips+' 筹码。',chips,chips>100);};
  gBtns(ctx,[['开始转动',spin,true],['收手结算',cash]]);
  reset();
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
