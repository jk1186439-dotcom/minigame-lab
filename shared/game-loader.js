export class GameLoader{
 constructor(){this.state='idle';this.current=null;}
 async load(game,container,ctx){
   if(this.state==='loading')return null;
   this.destroy();this.state='loading';
   try{
     const mod=await import(new URL('../'+game.module,import.meta.url).href);
     container.innerHTML=''; // 清除加载骨架，避免「加载中」残留压住画布
     const destroy=mod.default.mount(container,ctx);
     this.current={game,destroy};this.state='mounted';return destroy;
   }catch(e){this.state='error';throw e;}
 }
 destroy(){if(this.current){try{this.current.destroy&&this.current.destroy();}catch(e){}this.current=null;}this.state='destroyed';}
}
export default GameLoader;
