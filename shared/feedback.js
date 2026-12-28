export const feedback={
 tap(el){if(el){el.classList.remove('score-pop');void el.offsetWidth;el.classList.add('score-pop');} if(navigator.vibrate)try{navigator.vibrate(8);}catch(e){}},
 success(){if(navigator.vibrate)try{navigator.vibrate([15,40,15]);}catch(e){}},
 fail(){if(navigator.vibrate)try{navigator.vibrate(30);}catch(e){}}
};export default feedback;
