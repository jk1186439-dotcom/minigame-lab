// blackjack 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  let chips=100,deck,player,dealer,dead,playing;
  const dArea=h('div');ctx.root.appendChild(dArea);
  const msg=h('div','bigmsg','点「发牌」开始，每局押 10 筹码');ctx.root.appendChild(msg);
  const bs=h('div','gbtns');ctx.root.appendChild(bs);
  const dealBtn=h('button','btn btn-main','发牌');
  const hitBtn=h('button','btn btn-glass','要牌');
  const standBtn=h('button','btn btn-glass','停牌');
  bs.append(dealBtn,hitBtn,standBtn);
  const SUITS=['♠','♥','♦','♣'];
  const newDeck=()=>{deck=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)deck.push({s,r});shuffle(deck);};
  const val=hand=>{let t=hand.reduce((a,c)=>a+Math.min(c.r,10)+(c.r===1?10:0),0);
    let aces=hand.filter(c=>c.r===1).length;
    while(t>21&&aces>0){t-=10;aces--;}return t;};
  const cardHtml=(c,hidden)=>'<span style="display:inline-grid;place-items:center;width:52px;height:74px;border-radius:10px;margin:3px;background:'+
    (hidden?'linear-gradient(135deg,var(--accent),var(--accent2))':'#fff')+';color:'+
    (c.s%2?'#e11d48':'#0f172a')+';font-weight:800;font-size:17px;box-shadow:0 4px 10px rgba(2,12,40,.3)">'+
    (hidden?'?':SUITS[c.s]+({1:'A',11:'J',12:'Q',13:'K'}[c.r]||c.r))+'</span>';
  function draw(hideDealer){
    dArea.innerHTML='<div class="submsg">庄家 '+(hideDealer?'':val(dealer)+' 点')+'</div>'+
      '<div style="text-align:center">'+dealer.map((c,i)=>cardHtml(c,hideDealer&&i===1)).join('')+'</div>'+
      '<div class="submsg">你 '+val(player)+' 点</div>'+
      '<div style="text-align:center">'+player.map(c=>cardHtml(c)).join('')+'</div>';
    ctx.score(chips);
    hitBtn.disabled=standBtn.disabled=!playing;
    dealBtn.disabled=playing;}
  const reset=()=>{chips=100;dead=false;playing=false;newDeck();player=[];dealer=[];
    dArea.innerHTML='';msg.textContent='点「发牌」开始，每局押 10 筹码';
    ctx.score(chips);ctx.state('筹码 100');draw(false);dArea.innerHTML='';};
  reset();
  function settle(text,delta){playing=false;chips+=delta;msg.textContent=text;draw(false);
    ctx.state('筹码 '+chips);vibrate(delta>0?16:22);
    if(chips<=0){dead=true;ctx.end('筹码输光','庄家赢走了全部筹码。',0,false);}
    else if(chips>=200){dead=true;ctx.end('大获全胜！','筹码翻倍到 '+chips+'。',chips,true);}}
  ctx.on(dealBtn,'click',()=>{if(playing||dead)return;
    if(deck.length<15)newDeck();
    player=[deck.pop(),deck.pop()];dealer=[deck.pop(),deck.pop()];
    playing=true;msg.textContent='要牌还是停牌？';draw(true);vibrate(8);
    if(val(player)===21){if(val(dealer)===21)settle('双方都是 21 点，平局退注',0);
      else settle('黑杰克！21 点，赢 15 筹码',15);}});
  ctx.on(hitBtn,'click',()=>{if(!playing)return;player.push(deck.pop());draw(true);vibrate(6);
    if(val(player)>21)settle('爆牌了（'+val(player)+' 点），输 10 筹码',-10);
    else if(val(player)===21)stand();});
  function stand(){if(!playing)return;playing=false;
    while(val(dealer)<17)dealer.push(deck.pop());
    const p=val(player),d=val(dealer);
    if(d>21)settle('庄家爆牌（'+d+' 点），你赢 10 筹码',10);
    else if(p>d)settle(p+' 点赢庄家 '+d+' 点，赢 10 筹码',10);
    else if(p<d)settle(p+' 点输给庄家 '+d+' 点，输 10 筹码',-10);
    else settle('同为 '+p+' 点，平局退注',0);}
  ctx.on(standBtn,'click',stand);
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
