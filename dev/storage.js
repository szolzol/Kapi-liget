// Csak a helyi játék. A tárhely elérése is dobhat hibát, ezért csak műveletkor kérjük el.
const KEY=FAMILY_KEY,V2='kapiliget.family.v2',PREV='kapiliget.prototype.v1',ONBOARD='kapiliget.guide.v4';
function localGameStore(getStorage){
 return {
  load(){
   const storage=getStorage(),token=storage.getItem(KEY);
   let state;
   if(token!==null)state=JSON.parse(token);
   else{
    const old=storage.getItem(V2);
    if(old)state=upgrade(JSON.parse(old));
    else{
     const first=storage.getItem(PREV);
     state=first?migrate(JSON.parse(first)):startState()
    }
   }
   const repaired=validateLocalFamily(state);
   return {state,token,repaired}
  },
  // A token a beolvasott eredeti szöveg. A null még üres, az undefined olvashatatlan tárat jelez.
  update(state,token,change){
   if(token===undefined)throw Error('Olvashatatlan mentés');
   const storage=getStorage();
   if(storage.getItem(KEY)!==token)return {status:'conflict'};
   const next=JSON.parse(JSON.stringify(state));
   if(change(next.profiles[next.who],next)===false)return {status:'cancelled'};
   if(!validFamily(next))throw Error('Érvénytelen adat');
   next.rev++;
   const encoded=JSON.stringify(next);
   if(storage.getItem(KEY)!==token)return {status:'conflict'};
   storage.setItem(KEY,encoded);
   return {status:'saved',state:next,token:encoded}
  },
  affectsGame(key){return key===KEY||key===null},
  guideSeen(){return Boolean(getStorage().getItem(ONBOARD))},
  finishGuide(){getStorage().setItem(ONBOARD,'seen')},
  reset(){
   const storage=getStorage();
   for(const key of [KEY,V2,PREV,ONBOARD])storage.removeItem(key)
  },
  exportBackup(){return exportLocalStorage(getStorage())},
  async prepareRestore(bytes,code,state){
   return isLegacyBackup(bytes)?legacyStorage(await importLegacyFamily(bytes,code),getStorage(),state):importLocalStorage(bytes)
  },
  restore(entries){restoreLocalStorage(getStorage(),entries)}
 }
}
const gameStore=localGameStore(()=>localStorage);
