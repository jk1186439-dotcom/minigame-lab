#!/usr/bin/env node
/* 小游戏工坊 60 款完整性自动测试（jsdom + canvas 桩）
 * 运行：node tests/run-tests.js
 * 依赖 jsdom：npm i -D jsdom（或环境已装）。产出 tests/test-output.log 与 TEST-REPORT.md
 * 说明：无真机/无 Chromium 时用 jsdom 跑逻辑；canvas 用计数桩，不做像素渲染断言。
 * 结束条件：能真实触发的真实触发；需长时间/多局的用游戏自身 ctx.end 加速结算并在报告标注。 */
const fs = require('fs');
const path = require('path');
let JSDOM;
try { JSDOM = require('jsdom').JSDOM; }
catch (e) {
  try { JSDOM = require('/tmp/mgtest/node_modules/jsdom').JSDOM; }
  catch (e2) { console.error('缺少 jsdom，请先运行: npm i -D jsdom'); process.exit(2); }
}
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const lines = [];
const log = (...a) => { const s = a.join(' '); lines.push(s); console.log(s); };
let failures = [];
function assert(cond, name, extra) {
  log((cond ? 'PASS' : 'FAIL') + ' | ' + name + (extra ? ' | ' + extra : ''));
  if (!cond) failures.push(name + (extra ? ' | ' + extra : ''));
  return cond;
}

/* ---------- 静态检查 ---------- */
log('=== 静态检查 ===');
const reg = [...html.matchAll(/\{id:'(\w+)',name:'([^']+)',cat:'(\w+)'/g)];
const cats = {};
reg.forEach(([, , , c]) => cats[c] = (cats[c] || 0) + 1);
assert(reg.length === 60, '注册表 60 款', JSON.stringify(cats));
assert(cats.arcade === 15 && cats.puzzle === 15 && cats.board === 13 && cats.reflex === 17,
  '分类计数 15/15/13/17');
assert(new Set(reg.map(r => r[1])).size === 60, 'id 零重复');
assert(new Set(reg.map(r => r[2])).size === 60, '名称零重复');
const impls = [...html.matchAll(/IMPL\.(\w+)=/g)].map(m => m[1]);
assert(impls.length === 60 && reg.every(r => impls.includes(r[1])), '60 个实现一一对应');
assert((html.match(/isNew:true/g) || []).length === 20, '新增 20 款带 isNew');
assert(html.includes("g.scoreDir=g.lowerBetter?'asc':'desc'"), 'scoreDir 全款定义');
assert(html.includes('navSlider.style.left=on.offsetLeft') &&
       html.includes('chipSlider.style.left=on.offsetLeft') &&
       !html.includes('offsetLeft-14') && !html.includes('offsetLeft-5'),
  '对齐：滑块 left/width 用 offset 实测，无写死偏移');
assert(html.includes('--page-pad:14px') && html.includes('padding:0 var(--page-pad)'),
  '对齐：全页共用 --page-pad');
assert(html.includes('body.game-lock{position:fixed') &&
       html.includes('overscroll-behavior:none') &&
       /#stage\{[^}]*touch-action:none/.test(html) &&
       html.includes("addEventListener('touchmove'") && html.includes('{passive:false}'),
  '滑动锁：body fixed 锁 + overscroll none + stage touch-action none + touchmove 非 passive 阻止');
assert(!html.includes('边缘左滑返回'), '滑动锁：游戏内已关闭边缘左滑返回');
assert(html.includes('本地排行榜') && html.includes('成绩存在本机浏览器'),
  '排行榜如实标注本地性质');

/* ---------- jsdom 环境 ---------- */
let drawCalls = 0;
const errors = [];
const dom = new JSDOM(html, {
  url: 'http://localhost/minigame-lab/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  beforeParse(window) {
    window.matchMedia = q => ({ matches: false, media: q,
      addEventListener() {}, removeEventListener() {} });
    window.scrollTo = () => {};
    window.confirm = () => true;
    try { Object.defineProperty(window.navigator, 'vibrate', { value: () => true }); } catch (e) {}
    window.HTMLElement.prototype.scrollIntoView = function () {};
    Object.defineProperty(window.HTMLElement.prototype, 'clientWidth',
      { get() { return 360; }, configurable: true });
    Object.defineProperty(window.HTMLElement.prototype, 'offsetWidth',
      { get() { return 86; }, configurable: true });
    Object.defineProperty(window.HTMLElement.prototype, 'offsetLeft',
      { get() { const p = this.parentElement;
          const i = p ? [...p.children].indexOf(this) : 0;
          return 14 + Math.max(0, i) * 94; }, configurable: true });
    window.HTMLElement.prototype.getBoundingClientRect = function () {
      return { left: 0, top: 0, width: 360, height: 420, right: 360, bottom: 420, x: 0, y: 0 }; };
    const grad = { addColorStop() {} };
    window.HTMLCanvasElement.prototype.getContext = function () {
      return new Proxy({}, {
        get(t, k) {
          if (k === 'canvas') return this;
          if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
          if (k === 'measureText') return () => ({ width: 10 });
          if (typeof k === 'string') return (...a) => { drawCalls++; };
          return undefined;
        },
        set() { return true; }
      });
    };
    window.HTMLCanvasElement.prototype.setPointerCapture = function () {};
    /* 定时器/rAF 活跃计数（清理断言用） */
    const T = { intervals: new Set(), timeouts: new Set(), rafs: new Set() };
    window.__timers = T;
    const _si = window.setInterval.bind(window), _ci = window.clearInterval.bind(window);
    const _st = window.setTimeout.bind(window), _ct = window.clearTimeout.bind(window);
    const _raf = window.requestAnimationFrame.bind(window),
          _caf = window.cancelAnimationFrame.bind(window);
    window.setInterval = (fn, ms, ...a) => { const id = _si(fn, ms, ...a); T.intervals.add(id); return id; };
    window.clearInterval = id => { T.intervals.delete(id); _ci(id); };
    window.setTimeout = (fn, ms, ...a) => {
      const id = _st((...x) => { T.timeouts.delete(id); fn(...x); }, ms, ...a);
      T.timeouts.add(id); return id; };
    window.clearTimeout = id => { T.timeouts.delete(id); _ct(id); };
    window.requestAnimationFrame = fn => {
      const id = _raf(t => { T.rafs.delete(id); fn(t); }); T.rafs.add(id); return id; };
    window.cancelAnimationFrame = id => { T.rafs.delete(id); _caf(id); };
    window.addEventListener('error', e => errors.push(String(e.message || e.error)));
  }
});
const { window } = dom;
const { document } = window;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function fire(el, type, opts = {}) {
  if (!el) return false;
  const ev = new window.MouseEvent(type, { bubbles: true, cancelable: true, ...opts });
  Object.defineProperty(ev, 'pointerId', { value: 1 });
  Object.defineProperty(ev, 'pointerType', { value: 'touch' });
  el.dispatchEvent(ev); return true;
}
function key(k, code) {
  document.dispatchEvent(new window.KeyboardEvent('keydown',
    { key: k, code: code || k, bubbles: true, cancelable: true }));
  document.dispatchEvent(new window.KeyboardEvent('keyup',
    { key: k, code: code || k, bubbles: true, cancelable: true }));
}
function swipe(el, dx, dy) {
  if (!el) return;
  const mk = (type, x, y) => {
    const ev = new window.Event(type, { bubbles: true, cancelable: true });
    ev.touches = [{ clientX: x, clientY: y }];
    ev.changedTouches = [{ clientX: x, clientY: y }];
    el.dispatchEvent(ev);
  };
  mk('touchstart', 180, 210); mk('touchmove', 180 + dx, 210 + dy);
  mk('touchend', 180 + dx, 210 + dy);
}
const btnByText = (rootEl, text) =>
  [...rootEl.querySelectorAll('button')].find(b => b.textContent.includes(text));
const stageBtns = () => [...$('#stage').querySelectorAll('button')];
const snapshot = () => { const str = $('#stage').innerHTML;
  let hash = 0; for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  return [$('#gpScore').textContent, $('#gpState').textContent, hash, drawCalls].join('|'); };

/* 各游戏核心操作驱动（真实交互方式） */
async function drive(id) {
  const stage = $('#stage'), cv = stage.querySelector('canvas');
  const clickText = async (t, wait = 120) => {
    const b = btnByText(stage, t);
    if (b) { fire(b, 'pointerdown', {}); b.click(); await sleep(wait); return true; } return false; };
  switch (id) {
    case 'snake': key('ArrowUp'); swipe(cv, 0, -80); await sleep(420); break;
    case 'tetris': key('ArrowLeft'); key('ArrowUp'); key(' ', 'Space'); await sleep(300); break;
    case 'breakout': case 'shooter': case 'pong': case 'catch': case 'dodge':
      fire(cv, 'pointerdown', { clientX: 180, clientY: 300 });
      fire(cv, 'pointermove', { clientX: 90, clientY: 260, buttons: 1 });
      fire(cv, 'pointermove', { clientX: 270, clientY: 320, buttons: 1 });
      await sleep(500); break;
    case 'flappy': case 'dino': case 'stack':
      fire(cv, 'pointerdown', { clientX: 180, clientY: 200 }); await sleep(260);
      fire(cv, 'pointerdown', { clientX: 180, clientY: 200 }); await sleep(500); break;
    case 'pacman': key('ArrowLeft'); await sleep(400); key('ArrowUp'); await sleep(400); break;
    case 'racer': fire(cv, 'pointerdown', { clientX: 60, clientY: 300 }); await sleep(500);
      fire(cv, 'pointerdown', { clientX: 300, clientY: 300 }); await sleep(500); break;
    case 'jump': fire(cv, 'pointerdown', { clientX: 180, clientY: 200 }); await sleep(320);
      fire(cv, 'pointerup', { clientX: 180, clientY: 200 }); await sleep(750); break;
    case 'slice': fire(cv, 'pointerdown', { clientX: 40, clientY: 360 });
      for (let x = 60; x <= 330; x += 30) {
        fire(cv, 'pointermove', { clientX: x, clientY: 360 - (x - 40) * .7, buttons: 1 });
        await sleep(90); }
      fire(cv, 'pointerup', {}); await sleep(500); break;
    case 'frogger': await clickText('↑'); await clickText('←'); await clickText('↑', 400); break;
    case 'tank': await clickText('↑'); await clickText('开火', 450); break;
    case 'fishing': await clickText('抛竿', 350); break;
    case 'g2048': key('ArrowLeft'); key('ArrowDown'); key('ArrowRight'); key('ArrowUp');
      swipe(stage.querySelector('.board') || stage, -90, 0); await sleep(250); break;
    case 'mines': { const cells = stageBtns(); cells[40] && cells[40].dispatchEvent(
      new window.MouseEvent('pointerup', { bubbles: true })); await sleep(250); break; }
    case 'sudoku': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      const empty = cells.find(b => !b.textContent); empty && empty.click();
      const num = stageBtns().find(b => b.textContent === '5'); num && num.click();
      await sleep(200); break; }
    case 'memory': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      cells[0] && cells[0].click(); cells[1] && cells[1].click(); await sleep(800); break; }
    case 'klotski': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      for (const c of cells) { c.click(); await sleep(40);
        if ($('#gpScore').textContent !== '0') break; } break; }
    case 'lights': case 'color': {
      const cells = stageBtns().filter(b => b.className.includes('cell'));
      for (const c of cells.slice(0, 6)) { c.click(); await sleep(60); } break; }
    case 'simon': await clickText('开始', 1600);
      { const cells = stageBtns().filter(b => b.className.includes('cell'));
        cells[0] && cells[0].click(); await sleep(300); } break;
    case 'hanoi': { const pegs = stage.querySelectorAll('.board > *, [class*=peg], button');
      [...pegs].slice(0, 3).forEach(p => p.click && p.click()); await sleep(250); break; }
    case 'linklink': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      for (const c of cells.slice(0, 10)) { c.click(); await sleep(50); } break; }
    case 'match3': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      for (let i = 0; i < 42 && $('#gpScore').textContent === '30'; i++) {
        cells[i] && cells[i].click(); await sleep(60);
        cells[i + 1] && cells[i + 1].click(); await sleep(420); } break; }
    case 'gomoku': fire(cv, 'pointerdown', { clientX: 180, clientY: 210 });
      await sleep(750); break;
    case 'tictactoe': { for (let r = 0; r < 9 && !$('#scrim').classList.contains('on'); r++) {
        const cells = stageBtns().filter(b => b.className.includes('cell') && !b.textContent);
        if (!cells.length) break; cells[0].click(); await sleep(520); } break; }
    case 'connect4': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      (cells[3] || cells[0]) && (cells[3] || cells[0]).click(); await sleep(700); break; }
    case 'reversi': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      for (const c of cells) { const before = $('#gpScore').textContent; c.click();
        await sleep(80); if ($('#gpScore').textContent !== before) break; }
      await sleep(600); break; }
    case 'checkers': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      for (const c of cells) { c.click(); await sleep(40); }
      await sleep(650); break; }
    case 'rps': for (let i = 0; i < 24 && !$('#scrim').classList.contains('on'); i++)
      await clickText('石头', 140); break;
    case 'blackjack': await clickText('发牌', 250) || await clickText('开始', 250);
      await clickText('停牌', 400); break;
    case 'dice': for (let i = 0; i < 24 && !$('#scrim').classList.contains('on'); i++)
      await clickText('掷骰子', 260); break;
    case 'whack': await clickText('开始', 900);
      stageBtns().filter(b => b.className.includes('cell'))
        .forEach(c => fire(c, 'pointerdown', {})); await sleep(400); break;
    case 'reaction': { const z = stageBtns()[0]; z && fire(z, 'pointerdown', {});
      await sleep(300); break; }
    case 'aim': await clickText('开始', 500);
      { const t = stage.querySelector('[style*=border-radius] button, button.cell');
        stage.querySelectorAll('button').forEach(b => fire(b, 'pointerdown', {}));
        await sleep(300); } break;
    case 'cps': { const z = stageBtns()[0];
      for (let i = 0; i < 6; i++) { z && fire(z, 'pointerdown', {}); await sleep(60); } break; }
    case 'typing': await clickText('开始', 300);
      { const inp = stage.querySelector('input');
        if (inp) { inp.value = 'the'; inp.dispatchEvent(
          new window.Event('input', { bubbles: true })); } await sleep(200); } break;
    case 'guessnum': { const inp = stage.querySelector('input');
      if (inp) inp.value = '50';
      await clickText('猜', 250) || await clickText('确定', 250); break; }
    case 'guessword': { const keys = stageBtns().filter(b => /^[A-Z]$/.test(b.textContent));
      for (const k of keys.slice(0, 5)) { k.click(); await sleep(70); } break; }
    case 'math': await clickText('开始', 300);
      for (const t of ['1', '2', '确认']) await clickText(t, 130); break;
    case 'bubble': fire(cv, 'pointerdown', { clientX: 180, clientY: 120 });
      fire(cv, 'pointermove', { clientX: 200, clientY: 100, buttons: 1 });
      fire(cv, 'pointerup', { clientX: 200, clientY: 100 }); await sleep(900); break;
    case 'sokoban': await clickText('→', 200); await clickText('↓', 200);
      await clickText('←', 200); break;
    case 'maze': for (const t of ['→', '↓', '←', '↑', '→', '↓']) await clickText(t, 110); break;
    case 'spotdiff': for (const [x, y] of [[60, 292], [150, 284], [248, 294], [70, 376], [262, 380]]) {
        fire(cv, 'pointerdown', { clientX: x, clientY: y * 420 / 452 }); await sleep(90); } break;
    case 'watersort': { const tubes = stageBtns().filter(b => b.getAttribute('aria-label'));
      tubes[0] && tubes[0].click(); await sleep(120);
      tubes[4] && tubes[4].click(); await sleep(250); break; }
    case 'onestroke':
      fire(cv, 'pointerdown', { clientX: 90, clientY: 70 * 420 / 360 }); await sleep(120);
      fire(cv, 'pointerdown', { clientX: 270, clientY: 70 * 420 / 360 }); await sleep(200); break;
    case 'ludo': await clickText('掷骰子', 2600); break;
    case 'highlow': await clickText('猜大', 450); break;
    case 'slots': await clickText('拉杆', 1750); break;
    case 'roulette': await clickText('红', 150); await clickText('开始转动', 2400); break;
    case 'animals': { const cells = stageBtns().filter(b => b.className.includes('cell'));
      cells[18] && cells[18].click(); await sleep(150);
      cells[12] && cells[12].click(); await sleep(750); break; }
    case 'schulte': { const one = stageBtns().find(b => b.textContent === '1');
      one && fire(one, 'pointerdown', {}); await sleep(150);
      const two = stageBtns().find(b => b.textContent === '2');
      two && fire(two, 'pointerdown', {}); await sleep(200); break; }
    case 'rhythm': await clickText('开始演奏', 400);
      for (let i = 0; i < 14; i++) { key('dfjk'[i % 4]); await sleep(240); } break;
    case 'balance': await clickText('开始平衡', 500);
      await clickText('左倾', 400); await clickText('右倾', 400); break;
    case 'nummemory': await clickText('开始记忆', 2600);
      for (const t of ['0', '0', '0']) {
        const b = stageBtns().find(x => x.textContent === t);
        b && fire(b, 'pointerdown', {}); await sleep(130); } break;
    case 'classify': await clickText('开始分类', 300);
      for (const t of ['食物', '动物', '交通', '颜色']) {
        const b = btnByText(stage, t); b && fire(b, 'pointerdown', {}); await sleep(130); } break;
    default: stageBtns().slice(0, 3).forEach(b => b.click()); await sleep(300);
  }
}

(async () => {
  await sleep(700); /* 骨架屏 -> 内容 */
  const MG = window.__MG;
  assert(!!MG, '测试钩子 __MG 就绪');
  log('=== 外壳流程 ===');
  assert($$('#page-home .gcard').length === 60, '首页渲染 60 张卡片',
    '实际 ' + $$('#page-home .gcard').length);
  assert(!!$('#heroRandom'), '首页 hero + 随机来一局按钮');
  assert($$('#page-home .new-badge').length === 20, '新游戏角标 20 个');
  /* 搜索 */
  const si = $('#searchInput');
  si.value = '跳一跳'; si.dispatchEvent(new window.Event('input', { bubbles: true }));
  await sleep(320);
  assert($$('#page-home .gcard').length === 1, '搜索「跳一跳」过滤到 1 款');
  si.value = '不存在的游戏xyz'; si.dispatchEvent(new window.Event('input', { bubbles: true }));
  await sleep(320);
  assert($$('#page-home .gcard').length === 0 && !!$('#page-home .empty'),
    '搜索无结果空状态');
  $('#clearSearch').click(); await sleep(200);
  /* 分类 chip 计数与滑块对齐 */
  const chipLabels = $$('#chips .chip').map(c => c.textContent);
  assert(chipLabels.join(',').includes('全部 60') && chipLabels.join(',').includes('街机 15') &&
    chipLabels.join(',').includes('棋牌 13') && chipLabels.join(',').includes('反应 17'),
    '分类 chip 计数', chipLabels.join(' '));
  const onChip = $('#chips .chip.on'), chipSlider = $('#chipSlider');
  assert(chipSlider.style.left === onChip.offsetLeft + 'px' &&
         chipSlider.style.width === onChip.offsetWidth + 'px',
    '对齐：chip 滑块 left/width 与选中 chip offset 实测一致',
    chipSlider.style.left + '/' + chipSlider.style.width);
  $$('#chips .chip').find(c => c.dataset.chip === 'board').click(); await sleep(250);
  assert($$('#page-home .gcard').length === 13, '棋牌分类 13 款');
  $$('#chips .chip').find(c => c.dataset.chip === 'all').click(); await sleep(250);
  /* 收藏 */
  const favBtn = $('#page-home .gcard .fav-btn');
  favBtn.click(); await sleep(150);
  assert(MG.favs.length === 1, '收藏写入');
  /* 五 tab + 导航滑块对齐 */
  assert($$('.nav-item').length === 5, '底部导航 5 入口');
  for (const t of ['cats', 'rank', 'favs', 'me', 'home']) {
    MG.switchTab(t); await sleep(220);
    assert($('#page-' + t).classList.contains('on'), '切换 tab: ' + t);
  }
  const onNav = $('.nav-item.on'), navSlider = $('#navSlider');
  assert(navSlider.style.left === onNav.offsetLeft + 'px' &&
         navSlider.style.width === onNav.offsetWidth + 'px',
    '对齐：导航滑块 left/width 与选中入口 offset 实测一致',
    navSlider.style.left + '/' + navSlider.style.width);
  /* 排行页空状态 */
  MG.switchTab('rank'); await sleep(250);
  assert($('#page-rank').textContent.includes('本地排行榜') &&
         $('#page-rank').textContent.includes('成就分公式'),
    '排行页：本地标注 + 成就分公式透明');
  assert($('#page-rank').textContent.includes('还没有成绩') ||
         $('#page-rank').textContent.includes('还没有任何成绩'),
    '排行页空状态（无假数据）');
  /* 主题 */
  $('#themeBtn').click(); await sleep(150);
  assert(document.documentElement.dataset.theme === 'dark', '主题切深色');
  $('#themeBtn').click(); await sleep(150);
  assert(document.documentElement.dataset.theme === 'light', '主题切回浅色（默认浅色）');
  /* 随机来一局 + 滑动锁 */
  $('#randomBtn').click(); await sleep(350);
  assert(!!MG.current && $('#gamePage').classList.contains('on'), '随机来一局进入游戏');
  assert(document.body.classList.contains('game-lock') &&
         document.documentElement.classList.contains('game-lock'),
    '滑动锁：游戏打开 body/html 加 game-lock');
  $('#gpBack').click(); await sleep(300);
  assert(!MG.current && !document.body.classList.contains('game-lock'),
    '滑动锁：退出游戏解除锁定并恢复滚动');

  log('=== 60 款逐款完整流程 ===');
  const results = [];
  for (const g of MG.GAMES) {
    const errBefore = errors.length;
    const histBefore = MG.history.length;
    let row = { name: g.name, id: g.id, op: '核心操作驱动', change: '', end: '',
      restart: '', exit: '', pass: false, note: '' };
    try {
      MG.openGame(g.id); await sleep(280);
      const before = snapshot();
      await drive(g.id);
      const after = snapshot();
      const changed = before !== after;
      row.change = changed ? '状态变化(' + before.split('|').slice(0, 2).join('/') +
        ' → ' + after.split('|').slice(0, 2).join('/') + ')' : '无可观测变化';
      /* 结束：真实触发优先，否则 ctx.end 加速结算（标注） */
      if ($('#scrim').classList.contains('on')) row.end = '真实触发结束弹窗';
      else {
        const sc = parseFloat($('#gpScore').textContent);
        MG.current.ctx.end('测试结算', '自动测试加速结算', isFinite(sc) ? sc : 1, false);
        row.end = '加速结算(ctx.end)';
        await sleep(120);
      }
      const dialogOn = $('#scrim').classList.contains('on');
      const histOk = MG.history.length >= histBefore + 1;
      /* 再来一局 */
      const again = $('#dlgAgain');
      if (again) again.click(); else $('#gpRestart').click();
      await sleep(320);
      const restarted = !!MG.current && MG.current.game.id === g.id &&
        !MG.current.ctx.over && !$('#scrim').classList.contains('on') &&
        $('#stage').innerHTML.length > 0;
      row.restart = restarted ? '重开重置OK' : '重开异常';
      /* 退出 + 清理 */
      $('#gpBack').click(); await sleep(420);
      const exited = !MG.current && !document.body.classList.contains('game-lock') &&
        !$('#gamePage').classList.contains('on');
      const intervalsLeft = window.__timers.intervals.size;
      row.exit = exited ? '退出OK/锁解除/残留interval=' + intervalsLeft : '退出异常';
      const noErr = errors.length === errBefore;
      row.pass = changed && dialogOn && histOk && restarted && exited &&
        intervalsLeft === 0 && noErr;
      row.note = [dialogOn ? '' : '无结束弹窗', histOk ? '' : '排行榜未落账',
        noErr ? '' : 'JS报错:' + errors.slice(errBefore).join(';'),
        intervalsLeft ? 'interval残留' : ''].filter(Boolean).join(' ');
    } catch (e) {
      row.note = '异常: ' + (e && e.message);
      try { MG.closeGame(); } catch (_) {}
      await sleep(200);
    }
    results.push(row);
    log((row.pass ? 'PASS' : 'FAIL') + ' | ' + row.name + ' | ' + row.change +
      ' | ' + row.end + ' | ' + row.restart + ' | ' + row.exit +
      (row.note ? ' | ' + row.note : ''));
    if (!row.pass) failures.push('游戏 ' + row.name + ' ' + row.note);
  }
  const passed = results.filter(r => r.pass).length;
  log('=== 排行榜落账复核 ===');
  MG.switchTab('rank'); await sleep(350);
  const rankText = $('#page-rank').textContent;
  assert(MG.history.length >= 60, '60 局成绩全部落账', 'history=' + MG.history.length);
  assert(rankText.includes('单项榜') && rankText.includes('最近成绩') &&
         rankText.includes('成就分'), '排行页三榜渲染（综合/单项/最近）');
  assert(!!$('#page-rank .podium') && $$('#page-rank .rank-row').length >= 5,
    '单项榜奖台 + 前5列表');
  assert(MG.achievement() > 0, '综合成就分计算', 'achievement=' + MG.achievement());
  const ascGame = MG.GAMES.find(g => g.scoreDir === 'asc');
  const recs = MG.gameRecords(ascGame.id);
  assert(recs.every((r, i) => i === 0 || recs[i - 1].score <= r.score),
    '低分优游戏升序排行', ascGame.name);
  log('=== 汇总 ===');
  log('游戏通过 ' + passed + '/60');
  log('JS 运行时错误总数: ' + errors.length + (errors.length ? ' | ' + errors.join(' ; ') : ''));
  log('失败项: ' + (failures.length ? failures.join(' ; ') : '无'));

  /* ---------- 产出实证文件 ---------- */
  const now = new Date().toISOString();
  fs.writeFileSync(path.join(__dirname, 'test-output.log'), lines.join('\n') + '\n');
  const md = [];
  md.push('# 小游戏工坊 MiniGameLab 测试报告');
  md.push('');
  md.push('- 时间：' + now);
  md.push('- 环境：Node ' + process.version + ' + jsdom（canvas 计数桩）' +
    '；本环境无 Chromium，未做像素渲染/真机触摸/帧率实测，需手机实测滑动手感。');
  md.push('- 命令：`node tests/run-tests.js`（依赖 jsdom：`npm i -D jsdom`）');
  md.push('- 结果：游戏 **' + passed + '/60** 通过；失败项：' +
    (failures.length ? failures.join('；') : '无'));
  md.push('- 结束方式说明：能真实触发的真实触发；需长时间/多局的用游戏自身 ' +
    '`ctx.end` 加速结算，表中逐款标注，不冒充真机全程游玩。');
  md.push('');
  md.push('## 外壳与专项断言');
  md.push('');
  lines.filter(l => /^(PASS|FAIL) \|/.test(l) && !results.some(r => l.includes('| ' + r.name + ' |')))
    .forEach(l => md.push('- ' + l));
  md.push('');
  md.push('## 60 款逐款结果');
  md.push('');
  md.push('| 游戏 | 核心操作 | 状态变化证据 | 结束方式 | 重开 | 退出清理 | 结果 |');
  md.push('|---|---|---|---|---|---|---|');
  results.forEach(r => md.push('| ' + r.name + ' | ' + r.op + ' | ' + r.change +
    ' | ' + r.end + ' | ' + r.restart + ' | ' + r.exit + ' | ' +
    (r.pass ? '通过' : '失败 ' + r.note) + ' |'));
  md.push('');
  md.push('## 无法自动化的部分（如实标注）');
  md.push('');
  md.push('- 真机触摸手感、滑动锁的实际体感、毛玻璃渲染、60/120 帧帧率：未真机验证，请手机打开线上网址实测。');
  md.push('- canvas 像素画面：jsdom 用计数桩验证绘制调用与逻辑，未做截图比对。');
  md.push('- 对齐：已断言滑块定位用 offset 实测且运行时 left/width 与选中元素一致；' +
    '真实像素对齐请刷新后截图复核。');
  fs.writeFileSync(path.join(root, 'TEST-REPORT.md'), md.join('\n') + '\n');
  log('报告已生成: TEST-REPORT.md, tests/test-output.log');
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error('测试脚本异常', e); process.exit(2); });
