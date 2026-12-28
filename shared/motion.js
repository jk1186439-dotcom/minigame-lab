export const motion={
 get eco(){return document.documentElement.dataset.motion==='eco'||document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;},
 watchLowFps(onEco){let frames=0,slow=0,last=performance.now();const probe=t=>{frames++;if(t-last>=3000){const fps=frames/((t-last)/1000);frames=0;last=t;if(fps<30){if(++slow>=1){onEco&&onEco();return;}}else slow=0;}requestAnimationFrame(probe);};requestAnimationFrame(probe);}
};export default motion;
