function gate(info,confirm,fn,changing=false){
 const version=++gateToken;
 if(!globalThis.crypto?.subtle){
  pop(heading('Biztonságos kapcsolat kell')+'<p>Nyisd meg a játékot localhoston vagy HTTPS-en.</p>'+btn('close','Rendben'));return
 }
 const start=!data.pin||changing;
 const inp='<input type="password" inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" required autocomplete="off">';
 pop(heading(start?'Szülői PIN beállítása':'Szülői PIN')+
 (start?'<p class="pinHint">Válassz egy 4–6 jegyű PIN-t, majd írd be újra.</p><p>'+info+'</p>':'<p>'+info+'</p>')+
 `${!start?'<details><summary>🔐 Elfelejtettem a PIN-t</summary>Helyi módban nincs távoli visszaállítás. A Google-fiókkal csak a felhős PIN változtatható meg.</details>':''}<form id="gate">${label(start?'Új PIN':'PIN-kód',inp)}${start?label('Újra',inp):''}<p class="error" role="alert"></p>
 ${okButton(confirm)}</form><button type="button" class="pinClose" data-go="close" aria-label="Mégse">${icon('cross',22)}</button>`);
 const form=$('#gate'),error=form.querySelector('.error');
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  if(Date.now()<data.wait){error.textContent='Próbáld újra '+Math.ceil((data.wait-Date.now())/1000)+' másodperc múlva.';return}
  const [a,b]=form.querySelectorAll('input');
  if(start&&a.value!==b.value){error.textContent='A két kód eltér.';return}
  busy=true;
  const submit=form.querySelector('button');submit.disabled=true;
  try{
   const salt=start?Array.from(crypto.getRandomValues(new Uint8Array(16))):data.pin.salt;
   const check=await verifier(a.value,salt);
   if(!modal.open||!form.isConnected||version!==gateToken||refreshDay())return;
   if(!start&&!sameCheck(check,data.pin.check)){
    save((p,o)=>{if(++o.attempts>=5){o.wait=Date.now()+30000;o.attempts=0}});
    error.textContent='A kód nem egyezik.';a.value='';a.focus();requestAnimationFrame(syncPinViewport);return
   }
   if((start||data.attempts||data.wait)&&!save((p,o)=>{if(start)o.pin={salt,check};o.attempts=0;o.wait=0}))return;
   closePop();fn()
  }catch(e){error.textContent='Nem sikerült végrehajtani a műveletet.';console.error(e.name)}
  finally{busy=false;submit.disabled=false}
 }
}
function adultHome(){
 adultUntil=Date.now()+120000;
 pop(heading('Szülői sarok')+sub('A lakat két perc tétlenség vagy alkalmazásváltás után visszazár.')+
 (me()?`<div class="stack">${btn('refs',icon('book',26)+'Egészségügyi útmutató','action lav')}${state().pending.length?btn('todo','Várakozó tételek · '+state().pending.length,'action gold'):''}</div>`:'')+
 btn('privacy',icon('lock',24)+privacyTitle,'action lav')+btn('familyInfo',icon('home',24)+familyTitle,'action lav')+
 btn('guide','Hogyan működik?','action gold')+
 '<h3>Profilok</h3><div class="list">'+data.profiles.map((p,i)=>btn('profile:'+i,icon(p.icon,33)+'<span class="grow">'+esc(p.name)+'<small>'+esc(p.pet)+' · '+(p.year||'Születési év beállítása')+'</small></span>'+icon('pencil',24),'frame')).join('')+'</div>'+
 btn('addProfile','Új profil','action lav')+
 '<h3>Beállítások</h3>'+
 btn('pantry',icon('basket',28)+'Ételtár kezelése','action lav')+
 btn('soundToggle',icon('sound',24)+'Hangok · '+(data.soundEnabled===false?'ki':'be'),'action lav','aria-pressed="'+(data.soundEnabled!==false)+'"')+
 btn('schedule',icon('clock',24)+'Napirend','action lav')+
 btn('installApp',icon('home',24)+'Offline appként telepítés','action lav')+
 '<h3>Mentés és védelem</h3>'+btn('approval',icon(data.requireApproval===false?'check':'lock',24)+'Szülői PIN-es jóváhagyás · '+(data.requireApproval===false?'ki':'be'),'action lav','aria-pressed="'+(data.requireApproval!==false)+'"')+
 btn('backup','Biztonsági mentés')+btn('restore','Visszaállítás fájlból')+
 btn('changePin',icon('lock',22)+'PIN módosítása')+
 sub('Az adatok ebben a böngészőben maradnak. A helyi PIN gyerekzár. A webhely adatainak törlése a játékállást is törli.')+
 btn('reset',icon('retry',24)+'App alaphelyzetbe állítása','action pink')+btn('close','Bezárás','action lav')+sub('Készítette: Szoleczki Zoltán'))
}
function timeText(minutes){
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}
function scheduleDialog(){
 const s=scheduleOf(data);
 pop(heading('Napirend')+sub('Az időpontok Budapest helyi ideje szerint érvényesek.')+
 `<form id="scheduleForm">${label('Reggeli kezdete',`<input type="time" name="breakfast" required value="${timeText(s.breakfast)}">`)}${label('Ebéd kezdete',`<input type="time" name="lunch" required value="${timeText(s.lunch)}">`)}${label('Vacsora kezdete',`<input type="time" name="dinner" required value="${timeText(s.dinner)}">`)}${label('Alvás kezdete',`<input type="time" name="sleep" required value="${timeText(s.sleep)}">`)}<label class="check"><input type="checkbox" name="sleepEnabled" ${s.sleepEnabled===false?'':'checked'}>Alvás bekapcsolása</label><p class="error" role="alert"></p>${okButton('Mentés')}</form>`+back('adminBack','Vissza'));
 const form=$('#scheduleForm');
 form.onsubmit=ev=>{
  ev.preventDefault();
  const values=Object.fromEntries(new FormData(form));
  const next=Object.fromEntries(['breakfast','lunch','dinner','sleep'].map(key=>[key,values[key].split(':').reduce((hour,part)=>hour*60+Number(part),0)]));
  next.sleepEnabled=values.sleepEnabled==='on';
  const error=form.querySelector('.error');
  if(!validSchedule(next)){error.textContent='Az időpontok sorrendje legyen: reggeli, ebéd, vacsora, majd alvás.';return}
  if(save((p,d)=>{d.schedule=next})){
   const at=currentClock();day=at.day;meal=at.meal;entryMeal=meal;viewDay=day;
   move('home');msg('A napirend elmentve.','sun')
  }
 }
}
function confirmReset(){
 pop(heading('Minden helyi adat törlése?')+icon('bin',54)+
 '<p>A profilok, naplók, PIN, beállítások és a bemutató állapota törlődik erről a böngészőről.</p>'+
 btn('resetStep2','Tovább a második megerősítéshez','action pink')+back('adminBack','Mégse'))
}
function confirmResetWord(){
 pop(heading('Végleges törlés')+'<p>A folytatáshoz írd be pontosan: <strong>TÖRLÉS</strong></p>'+
 `<form id="resetForm">${label('Megerősítő szó','<input name="confirm" autocomplete="off" maxlength="6" required>')}<p class="error" role="alert"></p>${okButton('Mindent törlök')}</form>`+back('adminBack','Mégse'));
 $('#resetForm').onsubmit=ev=>{
  ev.preventDefault();
  const form=ev.currentTarget,input=form.elements.confirm,error=form.querySelector('.error');
  if(input.value!=='TÖRLÉS'){error.textContent='A törléshez írd be pontosan: TÖRLÉS';input.focus();return}
  try{
   gameStore.reset();localStorage.removeItem(noticeKey);
   location.reload()
  }catch(e){error.textContent='Nem sikerült törölni az adatokat. A böngésző tárhelye nem változott teljesen.'}
 }
}
function protectedView(fn){
 if(modal.open&&Date.now()<adultUntil){adultUntil=Date.now()+120000;fn()}
 else gate('Felnőtt jóváhagyása szükséges.','Megnyitás',()=>{adultUntil=Date.now()+120000;fn()})
}
function radio(name,k,text,active,caption,disabled=false){
 return `<label class="pick${disabled?' locked':''}" title="${esc(caption)}"><input type="radio" name="${name}" value="${esc(k)}" ${aria(caption)} ${active?'checked':''} ${disabled?'disabled':''}>${text}</label>`
}
const furTime=p=>new Date(p.furAt+furPause).toLocaleString('hu-HU',{timeZone:'Europe/Budapest',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
function editProfile(i,petOnly=false){
 const existing=data.profiles[i],p=existing||profile('','',icons[data.profiles.length%icons.length]);
 const furLocked=!!existing&&furWait(p)>0;
 const currentYear=Number(day.slice(0,4)),years=Array.from({length:currentYear-1900+1},(_,j)=>currentYear-j);
 pop(heading(petOnly?'A kapibarám':existing?'Profil szerkesztése':'Új profil')+
 (petOnly?stage():'')+
 `<form id="profileForm">${petOnly?'':label('Gyermek neve',`<input name="name" maxlength="8" required value="${esc(p.name)}">`)+
 label('Születési év',`<select name="year" required><option value="">Válassz évet</option>${years.map(year=>`<option value="${year}" ${year===p.year?'selected':''}>${year}</option>`).join('')}</select>`)+
 '<h3>Jelem</h3><div class="signs">'+icons.map((ic,i)=>radio('icon',ic,icon(ic,33),ic===p.icon,signNames[i])).join('')+'</div>'}
 ${label('Kapibara beceneve',`<input name="pet" required maxlength="8" value="${esc(p.pet)}">`)}
 <h3>Szőrszín</h3><div class="colors">${furs.map((s,k)=>radio('fur',k,`<i class="oval" style="background:${coats[k][0]}"></i><small>${s}</small>`,k===p.fur,furTitles[k],furLocked&&k!==p.fur)).join('')}</div>
 ${existing?`<p class="note furNote">${furLocked?'A szőrszín legközelebb '+furTime(p)+' után változtatható.':'A szőrszín 24 óránként egyszer változtatható.'}</p>`:''}
 <p class="error" role="alert"></p>${okButton('Mentés')}</form>`+
 (!petOnly&&existing?btn('deleteProfile:'+i,'Profil törlése','action pink'):'')+back(petOnly?'close':'adminBack'));
 const form=$('#profileForm');
 if(petOnly){
  preview(p);
  form.onchange=()=>preview({...p,fur:Number(new FormData(form).get('fur'))})
 }
 form.onsubmit=ev=>{
  ev.preventDefault();
  if(!petOnly&&Date.now()>=adultUntil)return exitModal();
  const v=Object.fromEntries(new FormData(form)),error=form.querySelector('.error');
  const changes={pet:v.pet.trim(),fur:Number(v.fur)};
  if(!changes.pet){error.textContent='Adj nevet a kapibarának!';return}
  if(changes.pet.length>8){error.textContent='A név legfeljebb 8 karakter lehet!';return}
  const furChanged=!!existing&&changes.fur!==existing.fur;
  if(furChanged&&furWait(existing)>0){error.textContent='A szőrszín legközelebb '+furTime(existing)+' után változtatható.';return}
  if(!petOnly){
   const year=Number(v.year),name=v.name.trim();
   if(!name||!Number.isInteger(year)||year<1900||year>currentYear){error.textContent='Ellenőrizd a nevet és az évet!';return}
   if(name.length>8){error.textContent='A név legfeljebb 8 karakter lehet!';return}
   if(data.profiles.some((other,j)=>i!==j&&norm(other.name)===norm(name))){error.textContent='Ilyen név már van. Válassz másikat!';return}
   Object.assign(changes,{name,year,birthday:null,icon:v.icon})
  }
  if(save((active,d)=>{
    if(existing){if(furChanged&&furWait(d.profiles[i])>0)return false;Object.assign(d.profiles[i],changes,furChanged?{furAt:Date.now()}:{})}
    else{d.profiles.push({...p,...changes});d.who=d.profiles.length-1}
  })){move('home');msg('Elmentve.')}
 }
}
function deleteProfile(i){
 const p=data.profiles[i];
 pop(heading('Törlöd a profilt?')+icon(p.icon,50)+'<p>'+esc(p.name)+' és '+esc(p.pet)+' minden adata törlődik, beleértve a naplót és a megvett tárgyakat is. A többi profil megmarad.</p>'+
 btn('confirmDelete:'+i,'Igen, törlöm','action pink')+back('adminBack'))
}
