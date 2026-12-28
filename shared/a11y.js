export const a11y={
 focus(el){if(el){el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}},
 announce(msg){let r=document.getElementById('sr-alert');if(!r){r=document.createElement('div');r.id='sr-alert';r.setAttribute('role','alert');r.style.cssText='position:absolute;left:-9999px';document.body.appendChild(r);}r.textContent=msg;}
};export default a11y;
