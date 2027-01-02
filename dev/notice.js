// A készülék döntése nem része a hordozható játékmentésnek.
const noticeKey='kapiliget-device.notice',noticeVersion='pilot-2';
const welcome=$('#welcome'),pilot=window.kapiPilot;
function deviceChoice(){
 try{
  const c=JSON.parse(localStorage.getItem(noticeKey));
  if(c?.version===noticeVersion&&['shared','own'].includes(c.device)&&Number.isFinite(c.at)&&c.at>0)return c
 }catch{}
}
const privacyTitle='Adatkezelés és biztonság',familyTitle='Hogyan működik a családi liget?';
function privacyCopy(){
 return '<p>Ez egy zárt próba. Csak kitalált neveket és játékadatokat használjatok.</p>'+
 '<p>📱 Helyi módban a becenév, a játékállás, az étkezési napló, a beállítások és a PIN ellenőrző adata ebben a böngészőben marad. A gyereknek nem kell fiók.</p>'+
 '<p>🔒 A PIN gyerekzár. A helyi mentés és a letöltött másolat nincs titkosítva. Telefoncsere előtt készíts másolatot a szülői sarokban. A webhely adatainak törlése a helyi állást is törli.</p>'+
 '<p>🌐 A webhely betöltésekor a tárhelyszolgáltató technikai adatokat, például IP-címet és böngészőadatokat kaphat. A privát próbahelyet az OpenAI Sites szolgálja ki.</p>'+
 '<p>☁️ A külön Google-próbában a Google és a Supabase azonosítja a szülőt. A tesztadatbázis Frankfurtban tárolja az engedélyezett címet, a fiókazonosítót, a döntés verzióját és idejét. Visszavonáskor annak ideje is megmarad. A felhős próbában a kitalált Kapi-nevet, jelet, a gondviselőket, a PIN ellenőrző adatát és a párosításokat is mentjük. A napló helyben marad. A közös telefonon a választó minden Kapi nevét és jelét mutatja. A böngésző 30 napig használhatja a párosítást. A jogosultság korábban is visszavonható.</p>'+
 '<p>🗝️ A helyi döntés itt, a felhős döntés új Google-belépés után vonható vissza. A megosztás ki van kapcsolva. A próba megőrzési ideje még nincs véglegesítve.</p>'+
 '<p>✉️ '+(pilot?'Üzemeltető, kérdések és törlési kérelmek: '+esc(pilot.contact):'Helyi fejlesztői példány. A Google-belépés zárva.')+'</p><p>Tájékoztató · '+noticeVersion+'</p>'
}
function familyCopy(){
 return '<p>🌱 A próba már kezeli a közös és a saját telefont. A napló szinkronja és a látogatás később érkezik.</p>'+
 '<p>🏠 Két gondviselő a saját Google-fiókjával kezelheti ugyanazt a gyereket. A szülő telefonján képpel választotok profilt. A szülői rész két perc tétlenség után visszazár.</p>'+
 '<p>📱 Saját gyerektelefonon a szülő egy Kapit párosít. A szülő a saját telefonján adja ki a párosító kódot. Közös telefonon átadás előtt koppints a Más játszik gombra. Két perc szünet után újra PIN kell.</p>'+
 '<p>🌳 Az unokatestvérek külön háztartásban maradnak. A családkód látogatásra szól. A szülő külön hagyja jóvá a csatlakozást és a megosztott Kapikat. Nincs nyilvános keresés.</p>'+
 '<details><summary>👀 Mit lát egy látogató?</summary><div class="visitor"><b>🦫 Málna · minta</b><p>⭐ 8 csillag · 🌞 3 egészséges nap</p>🍎 Reggeli kész · Ebéd következik<p>🎨 Rajzolni tanul · 1 jóváhagyásra vár</p></div>A teljes főképernyőt látja. A napló, a beállítások és a módosítás csak a saját családnak érhetők el.</details>'
}
function parentInfo(family){
 pop(heading(family?familyTitle:privacyTitle)+(family?familyCopy():privacyCopy()+
 sub('Helyi döntés · '+new Date(deviceChoice()?.at).toLocaleDateString('hu-HU')+' · '+(deviceChoice()?.device==='own'?'Saját telefon':'Közös telefon'))+
 btn('cloudReview',icon('lock',22)+'Google-próba kezelése','action gold')+btn('withdraw',icon('lock',22)+'Visszavonom a helyi döntést','action pink'))+back('adminBack','Vissza'))
}
function startLocal(){
 welcome.hidden=true;welcome.replaceChildren();$('main').hidden=false;
 read();const at=currentClock();day=at.day;meal=at.meal;entryMeal=meal;viewDay=day;
 draw();window.speechSynthesis?.getVoices();firstVisit()
}
function step(id,title,picture='book',color='lav'){
 return '<button class="action '+color+'" data-step="'+id+'">'+icon(picture,24)+title+'</button>'
}
function page(title,body){
 welcome.hidden=false;
 welcome.innerHTML='<h1 tabindex="-1">'+icon('lock',26)+esc(title)+'</h1><div class="welcomeBody">'+body+'</div>';
 welcome.scrollTop=0;welcome.firstChild.focus({preventScroll:true})
}
const again=step('intro','Vissza','back'),stopStep=step('stop','Most nem','cross');
function intro(){
 page('Kapi-liget · Szülőknek','<div class="hello"><img src="./icon-192.png" width="82" height="82" alt=""><b>Szia! Kérj meg egy felnőttet, hogy segítsen az indulásban!</b></div>'+
 '<p>Ez egy zárt próba. Csak kitalált adatokkal játsszatok. A napló és a játékállás ezen a telefonon marad. A megosztás ki van kapcsolva.</p>'+
 step('privacy',privacyTitle)+step('family',familyTitle,'home')+
 step('local','Játék ezen a telefonon','home','green')+step('cloud','Szülői Google-próba','lock','gold')+stopStep+(pilot?.enabled?step('family-redeem','Saját telefon párosítása','home'):''))
}
function confirmNotice(cloud){
 page(cloud?'Azonosított szülő':'Helyi játék',privacyCopy()+
 '<label class="check"><input type="checkbox" id="understood">Megismertem az adatkezelési tájékoztatót.</label>'+
 step(cloud?'acceptCloud':'pin','Szülőként elfogadom és folytatom','check','green')+stopStep);
 const box=$('#understood'),next=box.parentElement.nextElementSibling;
 next.disabled=true;box.onchange=()=>{next.disabled=!box.checked}
}
function devicePage(){
 page('Ki használja a telefont?','<p>A választás a helyi bemutatót igazítja hozzátok. A PIN mindkét esetben a szülőé.</p>'+
 step('shared','Többen játszunk rajta','home','green')+step('own','Ez a gyerek saját telefonja','star','gold')+stopStep)
}
function localGate(exportOnly){
 read(false);
 if(raw===undefined)return;
 if(exportOnly&&raw===null&&!localStorage.getItem(V2)&&!localStorage.getItem(PREV))return warn('Még nincs helyi mentés.');
 const at=currentClock();day=at.day;meal=at.meal;
 gate(exportOnly?'A másolat nem titkosított. Őrizd bizalmasan.':'A helyi játék megerősítése.',exportOnly?'Mentés':'Folytatás',()=>{
  if(exportOnly){adultUntil=Date.now()+120000;backupPanel();inside.querySelector('[data-go="adminBack"]').dataset.go='close'}
  else devicePage()
 })
}
let cloudTimer,flow=0;
function endCloud(){
 flow++;clearTimeout(cloudTimer);cloudTimer=null;pilot?.logout()
}
async function cloudAction(action,code){
 const current=++flow;
 page('Szülői próba','<p role="status">Azonosítás folyamatban…</p>'+stopStep);
 try{
  if(action==='login'){await pilot.login();return}
  const result=await pilot.decision(action,noticeVersion,code);
  if(current!==flow)return;
  if(document.hidden){endCloud();intro();return}
  if(result==='accepted'){
   return household.enter()
  }else if(result==='pending'&&action==='status')confirmNotice(true);
  else if(result==='pending'&&action==='revoke'){endCloud();page('Visszavonva','<p>A felhős döntést visszavontad.</p>'+again);return}
  else throw Error();
  clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>{endCloud();intro()},120000)
 }catch{
  if(current!==flow)return;
  endCloud();page('A belépés nem sikerült','<p>A próba csak meghívott szülőknek elérhető. A helyi mentés megmaradt.</p>'+again)
 }
}
welcome.onclick=e=>{
 const b=e.target.closest('[data-step]');if(!b||b.disabled)return;
 const s=b.dataset.step;
 if(s.startsWith('family-'))return household.click(s.slice(7));
 if(s==='revoke')household.stop();
 switch(s){
  case 'intro':endCloud();if(deviceChoice())location.reload();else intro();break;
  case 'privacy':page(privacyTitle,privacyCopy()+again);break;
  case 'family':page(familyTitle,familyCopy()+again);break;
  case 'stop':endCloud();page('Bármikor visszatérhetsz','<p>A helyi mentésed megmaradt. Nem osztottunk meg játékadatot.</p>'+step('export','Helyi mentés letöltése','lock')+again);break;
  case 'export':localGate(true);break;
  case 'local':confirmNotice(false);break;
  case 'pin':if($('#understood').checked)localGate(false);break;
  case 'shared':case 'own':
   try{localStorage.setItem(noticeKey,JSON.stringify({version:noticeVersion,at:Date.now(),device:s}))}
   catch{return warn('A döntés nem menthető. Ellenőrizd a böngésző tárhelyét.')}
   startLocal();msg(s==='shared'?'A profilképpel választhattok Kapit.':'A lakatot a szülőd nyithatja ki.');break;
  case 'cloud':page('Szülői Google-próba',privacyCopy()+(pilot?.enabled?step('login','Belépés Google-fiókkal','lock','gold'):'<p>🔒 A Google-próba még zárva van.</p>')+again);break;
  case 'login':cloudAction('login');break;
  case 'acceptCloud':if($('#understood').checked)cloudAction('accept');break;
  case 'revoke':cloudAction('revoke');break
 }
};
async function bootNotice(){
 const url=new URL(location.href),code=url.searchParams.get('code');
 if(code||url.searchParams.has('error')||/access_token=|error=/.test(url.hash)){
  history.replaceState(null,'',url.pathname);
  if(pilot?.enabled&&code)return cloudAction('status',code);
  return page('A belépés megszakadt',again)
 }
 if(pilot?.enabled&&await household.boot())return;
 if(deviceChoice())startLocal();else intro()
}
