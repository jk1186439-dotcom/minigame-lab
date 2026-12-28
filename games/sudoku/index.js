// sudoku 游戏模块（由单文件版迁移，玩法不变）
export default {
  mount(container, ctx) {
    const {makeCanvas,padBtns,swipe,h,rnd,shuffle,clamp,vibrate,icon,toast,gMsg,gSub,gBtns,gPad,gKeys,DIRS,P} = ctx.helpers;
    (ctx => {
  /* 生成完整解后挖洞，保证有解 */
  const base=[0,1,2,3,4,5,6,7,8];
  const pattern=(r,c)=>(3*(r%3)+((r/3)|0)+c)%9;
  const rows=shuffle([0,1,2]).flatMap(g=>shuffle([0,1,2]).map(r=>g*3+r));
  const cols=shuffle([0,1,2]).flatMap(g=>shuffle([0,1,2]).map(c=>g*3+c));
  const nums=shuffle(base.slice());
  const sol=rows.map(r=>cols.map(c=>nums[pattern(r,c)]+1));
  const given=sol.map(r=>r.slice());let holes=42;
  const pos=shuffle([...Array(81).keys()]);
  for(const p of pos){if(holes<=0)break;given[(p/9)|0][p%9]=0;holes--;}
  const val=given.map(r=>r.slice());
  let sel=null,dead=false;
  const bd=h('div','board');bd.style.gridTemplateColumns='repeat(9,35px)';bd.style.gap='3px';ctx.root.appendChild(bd);
  const cells=[];
  for(let i=0;i<81;i++){const c=h('button','cell');const x=i%9,y=(i/9)|0;
    c.style.cssText='width:35px;height:35px;font-size:17px;border-radius:7px'+
      ((x===2||x===5)?';margin-right:4px':'')+((y===2||y===5)?';margin-bottom:4px':'');
    bd.appendChild(c);cells.push(c);
    ctx.on(c,'click',()=>{if(!given[y][x]){sel=i;draw();}});}
  const pad=h('div','gbtns');ctx.root.appendChild(pad);
  for(let n=1;n<=9;n++){const b=h('button','btn btn-glass btn-sm',String(n));
    b.style.cssText='min-width:38px;padding:0 6px';
    ctx.on(b,'click',()=>{if(sel==null||dead){toast('先点一个空格','qmark');return;}
      val[(sel/9)|0][sel%9]=n;vibrate(6);draw();check(false);});pad.appendChild(b);}
  const tools=h('div','gbtns');ctx.root.appendChild(tools);
  const erase=h('button','btn btn-glass btn-sm','擦除');
  ctx.on(erase,'click',()=>{if(sel!=null){val[(sel/9)|0][sel%9]=0;draw();}});
  const checkBtn=h('button','btn btn-main btn-sm','检查');
  ctx.on(checkBtn,'click',()=>check(true));
  tools.append(erase,checkBtn);
  function draw(){let filled=0;cells.forEach((c,i)=>{const x=i%9,y=(i/9)|0,v=val[y][x];
      if(v)filled++;c.textContent=v||'';
      c.style.fontWeight=given[y][x]?'800':'600';
      c.style.color=given[y][x]?'var(--text)':'var(--accent)';
      c.style.background=i===sel?'linear-gradient(135deg,var(--accent),var(--accent2))':'var(--cell)';
      if(i===sel)c.style.color='#fff';});
    ctx.score(filled);}
  function check(manual){const filled=val.flat().filter(v=>v).length;
    const wrong=cells.filter((c,i)=>val[(i/9)|0][i%9]&&val[(i/9)|0][i%9]!==sol[(i/9)|0][i%9]).length;
    if(filled===81&&wrong===0){dead=true;ctx.end('数独完成！','全部填对，漂亮。',81,true);return;}
    if(manual)toast(wrong?('有 '+wrong+' 格填错了'):('目前没有错误，还剩 '+(81-filled)+' 格'),wrong?'x':'check');}
  draw();ctx.state('进行中');
    })(ctx);
    return () => ctx.destroy();
  },
  destroy() {}
};
