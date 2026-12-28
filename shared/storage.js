const mem=new Map();const P='minigame-lab:';
export const storage={
 get(k,d=null){try{const v=localStorage.getItem(P+k);return v==null?d:JSON.parse(v);}catch(e){return mem.has(k)?mem.get(k):d;}},
 set(k,v){mem.set(k,v);try{localStorage.setItem(P+k,JSON.stringify(v));}catch(e){}},
 remove(k){mem.delete(k);try{localStorage.removeItem(P+k);}catch(e){}},
 game(slug){return{get:(k,d)=>storage.get('game:'+slug+':'+k,d),set:(k,v)=>storage.set('game:'+slug+':'+k,v),remove:k=>storage.remove('game:'+slug+':'+k)};}
};
export default storage;
