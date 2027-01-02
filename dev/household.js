// A párosítás külön adatbázisban él, játékmentésbe és exportba nem kerül.
function phoneStore(value){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('kapi-pilot-phone',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('device');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('device',value===undefined?'readonly':'readwrite');
   const store=tx.objectStore('device');
   const op=value===undefined?store.get('current'):value===null?store.delete('current'):store.put(value,'current');
   tx.oncomplete=()=>{db.close();resolve(op.result)};
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function makeHousehold(api,storage){
 let phone,screen='',game=null,hiddenAt=null,epoch=0,timeout,checkTimer,adult=false;
 const button=(key,title,picture,color)=>step('family-'+key,title,picture,color);
 const leave=()=>button('leave','Vissza','back');
 const login=()=>button('login','Szülői belépés','lock','gold');
 const codeBox='<label>Egyszeri kód<input name="code" autocomplete="off" required maxlength="32" spellcheck="false"></label>';
 const pinBox=(name,label)=>'<label>'+label+'<input name="'+name+'" type="password" inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="off" required></label>';
 function clear(){
  epoch++;clearTimeout(timeout);clearTimeout(checkTimer);clearTimeout(cloudTimer);
  window.speechSynthesis?.cancel();cancelAnimationFrame(animId);welcome.replaceChildren();game=null;
  if(modal.open)exitModal()
 }
 function lock(){
  hiddenAt=null;clear();adult=false;endCloud();screen='';
  if(phone)request('resume');else intro()
 }
 function tick(){
  clearTimeout(timeout);if(adult||screen==='form')timeout=setTimeout(lock,120000)
 }
 function show(kind,title,html){
  clear();screen=kind;page(title,html);tick()
 }
 function error(text){
  show('error','Próbáljuk újra','<p role="alert">'+text+'</p>'+leave()+(phone?button('local','Helyi mód','home'):''))
 }
 function form(action,title,fields='',extra={},newPin=false){
  const needsPin=action!=='redeem';
  show('form',title,'<form id="cloudForm">'+fields+
   (needsPin?pinBox('pin',newPin?'Új közös PIN · 4–6 számjegy':'Közös szülői PIN'):'')+
   (newPin?pinBox('confirm','Új PIN még egyszer'):'')+
   '<p role="alert"></p><button class="action green" type="submit">'+icon('check',24)+'Megerősítem</button></form>'+
   (needsPin&&!newPin&&action!=='join'?button('forgot','Elfelejtettem a PIN-t','lock'):'')+leave());
  const f=$('#cloudForm');
  f.onsubmit=e=>{
   e.preventDefault();
   const payload=Object.fromEntries(new FormData(f));
   if(newPin&&payload.pin!==payload.confirm){f.querySelector('[role=alert]').textContent='Írd be kétszer ugyanazt a kódot.';return}
   delete payload.confirm;
   if(payload.code)payload.code=payload.code.toLowerCase().replace(/[-\s]/g,'');
   request(action,{...payload,...extra})
  }
 }
 function menu(result){
  let html='<p>🏡 Gondviselők száma · '+result.parents+' / 2</p><p>🔐 Közös PIN · '+result.version+'. változat'+(result.version>1?' · A PIN megváltozott.':'')+'</p>'+
   button('add','Új Kapi','berry','green');
  for(const child of result.children)html+=button('pair:'+child.id,esc(child.name)+' · saját telefon párosítása',child.icon);
  if(result.children.length){
   html+=button('share','Közös telefon beállítása','home','green');
   if(result.parents===1)html+=button('invite:'+result.children[0].id,'Második gondviselő meghívása','lock','gold')
  }
  show('menu','Háztartás',html+button('recover','Közös PIN cseréje','lock')+
   button('unlink','Összes telefon leválasztása','cross','pink')+button('leave','Bezárás','back'))
 }
 function choose(result){
  show('choose','Ki játszik?',(result.version>1?'<p>🔐 A közös PIN megváltozott. A legújabbat használd.</p>':'')+
   '<div class="players">'+result.children.map(c=>button('select:'+c.id,esc(c.name),c.icon,'green')).join('')+'</div>'+
   '<p>🔒 Minden választásnál a szülő írja be a PIN-t. Átadáskor koppints a „Más játszik” gombra.</p>'+login()+button('local','Helyi mód','home'))
 }
 function play(result){
  const own=result.status==='own',c=result.child;
  show('play',c.name,'<div class="stage familyScene"><canvas width="192" height="144" aria-label="Kapi a tóparton"></canvas></div>'+
   '<p>🌱 Profilpróba · Simogasd meg Kapit! A közös játékmentés később érkezik.</p>'+
   button('pet','Simogatás','berry','green')+(own?button('help','Szülői segítség','lock'):button('switch','Más játszik','home','gold')));
  game=result;pet(false);
  const marker=epoch;
  checkTimer=setTimeout(()=>verify(marker),30000)
 }
 function pet(touch){
  const c=game.child;
  animate(welcome.querySelector('canvas'),profile(c.name,c.name,c.icon),true,'',touch)
 }
 async function verify(marker){
  try{
   const r=await api.family('resume',{token:phone.token});
   if(marker!==epoch||!game)return;
   if(game.status==='own'?r.status!=='own':r.status!=='shared'||r.version!==game.version)return lock();
   play(game)
  }catch{if(marker===epoch)error('Az ellenőrzéshez internet kell. A helyi játék elérhető.')}
 }
 async function request(action,payload={}){
  show('loading','Kapi-liget','<p role="status">Egy pillanat…</p>'+leave());
  const marker=epoch;
  try{
   if(action==='resume'||action==='select')payload.token=phone.token;
   const r=await api.family(action,payload);
   if(marker!==epoch)return;
   switch(r.status){
    case 'created':case 'known':return form('manage','Háztartás megnyitása');
    case 'new':return show('new','Első lépések',button('create','Új háztartás','home','green')+
     button('join','Gondviselői meghívóm van','lock')+leave());
    case 'menu':return menu(r);
    case 'code':return show('code',action==='pair'?'Saját telefon':'Gondviselő meghívása',
     '<p>'+(action==='pair'?'A gyerek telefonján válaszd a „Saját telefon párosítása” gombot, majd írd be ezt a kódot.':'Csak a másik szülőnek add át. Saját Google-fiókkal, ezzel a kóddal és a közös PIN-nel csatlakozhat.')+
     '</p><output class="pairCode">'+esc(r.code.match(/.{1,4}/g).join(' '))+'</output><p>⏱ Egyszer használható, 10 percig. Bizalmasan kezeld.</p>'+button('manage','Háztartás','home')+leave());
    case 'paired':
     await storage({token:r.token});if(marker!==epoch)return;
     phone={token:r.token};return lock();
    case 'shared':return choose(r);
    case 'own':case 'playing':return play(r);
    case 'challenge':
     sessionStorage.setItem('kapi-recovery',r.challenge);
     clear();screen='';adult=false;endCloud();return cloudAction('login');
    case 'changed':return show('changed','Új PIN','<p>✅ Az új kód mindkét szülőnél érvényes. A régi feloldások lejártak.</p>'+leave());
    case 'locked':return error('Tartsunk egy rövid szünetet. 30 másodperc múlva próbáld újra.');
    case 'wrong':return error('A PIN nem egyezik. Kérd egy szülő segítségét.');
    default:
     if(action==='resume'){await storage(null);if(marker!==epoch)return;phone=null}
     return error('A jogosultság vagy a kód nem érvényes. Kérd egy szülő segítségét.')
   }
  }catch{if(marker===epoch)error('Ellenőrizd a kapcsolatot és a böngésző tárhelyét.')}
 }
 async function enter(){
  adult=true;
  const marker=epoch;
  try{phone=await storage()}catch{}
  if(epoch!==marker)return;
  if(document.hidden)return lock();
  const challenge=sessionStorage.getItem('kapi-recovery');sessionStorage.removeItem('kapi-recovery');
  if(challenge)return form('reset','Új közös PIN','',{challenge},true);
  if(sessionStorage.getItem('kapi-forgot')){
   sessionStorage.removeItem('kapi-forgot');return request('recover')
  }
  show('parent','Szülői próba','<p>✅ A tájékoztatót elfogadtad. A családi megosztás ki van kapcsolva.</p>'+
   button('status','Háztartás és telefonok','home','green')+step('revoke','Döntés visszavonása','lock')+leave())
 }
 function click(key){
  const [op,id]=key.split(':');
  switch(op){
   case 'leave':case 'switch':return lock();
   case 'local':clear();screen='';adult=false;endCloud();return deviceChoice()?startLocal():intro();
   case 'login':clear();screen='';return cloudAction('login');
   case 'forgot':if(adult)return request('recover');clear();screen='';sessionStorage.setItem('kapi-forgot','1');return cloudAction('login');
   case 'recover':case 'status':return request(op);
   case 'manage':return form(op,'Háztartás');
   case 'create':return form(op,'Új háztartás','<p>Mindkét szülő ezt a PIN-t használja majd. A helyi PIN külön marad.</p>',{},true);
   case 'join':return form(op,'Második gondviselő',codeBox);
   case 'add':return form(op,'Új Kapi','<label>Kitalált Kapi-név<input name="name" maxlength="14" required></label><div class="signs">'+
    ['berry','flower','sun','cloud'].map((v,i)=>'<label><input type="radio" name="icon" value="'+v+'" '+(!i?'checked':'')+' aria-label="'+['Eper','Virág','Nap','Felhő'][i]+'">'+icon(v,31)+'</label>').join('')+'</div>');
   case 'invite':return form('guardian','Második gondviselő','<p>A másik szülő az összes mostani és későbbi Kapihoz hozzáfér.</p>',{id});
   case 'pair':return form('pair','Párosítás jóváhagyása','<p>Csak a kiválasztott Kapit engedélyezed ezen a gyerektelefonon.</p>',{id});
   case 'share':return form(op,'Közös telefon','<p>Új indításkor és két perc szünet után a szülő PIN-je kell.</p>');
   case 'unlink':return form(op,'Minden telefon leválasztása','<p>A kiadott kódok is lejárnak. A profilok megmaradnak.</p>');
   case 'select':return form(op,'Kérj segítséget egy szülőtől!','',{id});
   case 'redeem':return form(op,'Saját telefon párosítása','<p>A szülő a saját telefonján választja ki Kapit. Az ott kapott kódot írd ide.</p>'+codeBox);
   case 'pet':return pet(true);
   case 'help':return show('help','Szülői segítség','<p>A PIN-t a szülő a saját telefonján állíthatja vissza. Ott tudja leválasztani ezt a készüléket is.</p>'+leave())
  }
 }
 async function boot(){
  if(!api?.enabled)return false;
  try{phone=await storage()}catch{return false}
  if(!phone)return false;
  await request('resume');return true
 }
 function visibility(hidden,now=Date.now()){
  if(!screen){if(hidden&&adult)lock();return}
  if(hidden){
   if(screen!=='play'){hiddenAt=null;clear();endCloud();adult=false;screen='locked';return}
   if(hiddenAt===null)hiddenAt=now;
   epoch++;clearTimeout(checkTimer);welcome.replaceChildren();window.speechSynthesis?.cancel()
  }else if(screen==='locked')lock();
  else if(game&&hiddenAt!==null){
   const elapsed=now-hiddenAt;hiddenAt=null;
   if(game.status==='playing'&&(elapsed<0||elapsed>=120000))lock();
   else verify(epoch)
  }
 }
 return {boot,enter,click,visibility,tick,stop:()=>{clear();screen='';adult=false}}
}
const household=makeHousehold(pilot,phoneStore);
welcome.addEventListener('input',household.tick);
welcome.addEventListener('pointerdown',household.tick);
