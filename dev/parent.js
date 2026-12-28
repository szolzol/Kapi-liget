function gate(info,confirm,fn,changing=false){
 const version=++gateToken;
 if(!globalThis.crypto?.subtle){
  pop(heading('Biztonságos kapcsolat kell')+'<p>Nyisd meg a játékot localhoston vagy HTTPS-en.</p>'+btn('close','Rendben'));return
 }
 const start=!data.pin||changing;
 const inp='<input type="password" inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" required autocomplete="off">';
 pop(heading(start?'Szülői PIN beállítása':'Szülői PIN')+'<p>'+info+'</p>'+
 (start?sub('Egy felnőtt válasszon saját, 4–6 jegyű helyi kódot. Ezen a készüléken minden profilhoz ez tartozik.'):'')+
 `<form id="gate">${label(start?'Új PIN':'PIN-kód',inp)}${start?label('Újra',inp):''}<p class="error" role="alert"></p>
 ${okButton(confirm)}</form>`+back());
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
    error.textContent='A kód nem egyezik.';a.value='';a.focus();return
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
 (me()?`<div class="stack">${btn('refs',icon('book',26)+'Napi útmutató · '+esc(me().name),'action lav')}${state().pending.length?btn('todo','Várakozó tételek · '+state().pending.length,'action gold'):''}</div>`:'')+
 btn('guide','Hogyan működik?','action gold')+(me()?btn('tour','Képes bemutató újra','action lav'):'')+
 '<h3>Profilok</h3><div class="list">'+data.profiles.map((p,i)=>btn('profile:'+i,icon(p.icon,33)+'<span class="grow">'+esc(p.name)+'<small>'+esc(p.pet)+' · '+(p.year||'Születési év beállítása')+'</small></span>'+icon('pencil',24),'frame')).join('')+'</div>'+
 btn('addProfile','Új profil','action green')+
 '<h3>Ételek</h3>'+btn('pantry',icon('basket',28)+'Ételtár kezelése','action green')+
 '<h3>Felolvasás</h3>'+sub('Tartsd az ujjad a gombon vagy képen egy kicsit! A felolvasáshoz a készülékre telepített magyar beszédhang szükséges.')+
 '<h3>Mentés és védelem</h3>'+btn('backup','Biztonsági mentés')+btn('restore','Visszaállítás fájlból')+
 btn('changePin',icon('lock',22)+'PIN módosítása')+
 sub('Az adatok ebben a böngészőben maradnak. A helyi PIN gyerekzár. A webhely adatainak törlése a játékállást is törli.')+btn('close','Bezárás','action lav')+sub('Készítette: Szoleczki Zoltán'))
}
function protectedView(fn){
 if(modal.open&&Date.now()<adultUntil){adultUntil=Date.now()+120000;fn()}
 else gate('Felnőtt jóváhagyása szükséges.','Megnyitás',()=>{adultUntil=Date.now()+120000;fn()})
}
function radio(name,k,text,active,caption){
 return `<label class="pick" title="${esc(caption)}"><input type="radio" name="${name}" value="${esc(k)}" ${aria(caption)} ${active?'checked':''}>${text}</label>`
}
function editProfile(i,petOnly=false){
 const existing=data.profiles[i],p=existing||profile('','',icons[data.profiles.length%icons.length]);
 const date=p.birthday?.split('-')||[];
 pop(heading(petOnly?'A kapibarám':existing?'Profil szerkesztése':'Új profil')+
 (petOnly?stage():'')+
 `<form id="profileForm">${petOnly?'':label('Gyermek neve',`<input name="name" maxlength="24" required value="${esc(p.name)}">`)+
 label('Születési év',`<input name="year" type="number" min="1900" max="${day.slice(0,4)}" required inputmode="numeric" value="${p.year||''}">`)+
 sub('A pontos korhoz a hónap és a nap is megadható.')+
 `<div class="cols">${label('Hónap',`<input type="number" name="month" inputmode="numeric" min="1" max="12" value="${date[0]||''}">`)}${label('Nap',`<input type="number" name="date" inputmode="numeric" min="1" max="31" value="${date[1]||''}">`)}</div>
 <h3>Ovis jel</h3><div class="signs">${icons.map((ic,i)=>radio('icon',ic,icon(ic,33),ic===p.icon,signNames[i])).join('')}</div>`}
 ${label('Kapibara beceneve',`<input name="pet" required maxlength="20" value="${esc(p.pet)}">`)}
 <h3>Szőrszín</h3><div class="colors">${furs.map((s,k)=>radio('fur',k,`<i class="oval" style="background:${coats[k][0]}"></i><small>${s}</small>`,k===p.fur,s)).join('')}</div>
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
  if(!petOnly){
   const year=Number(v.year),name=v.name.trim();
   if(!name||!Number.isInteger(year)){error.textContent='Ellenőrizd a nevet és az évet!';return}
   if(data.profiles.some((other,j)=>i!==j&&norm(other.name)===norm(name))){error.textContent='Ilyen név már van. Válassz másikat!';return}
   let birthday=null;
   if(v.date||v.month){
    birthday=[v.month,v.date].map(n=>n.padStart(2,'0')).join('-');
    const full=year+'-'+birthday,d=new Date(full+'T12:00Z');
    if(!v.date||!v.month||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==full||full>day){error.textContent='Ellenőrizd a születésnapot!';return}
   }
   Object.assign(changes,{name,year,birthday,icon:v.icon})
  }
  if(save((active,d)=>{
    if(existing)Object.assign(d.profiles[i],changes);
    else{d.profiles.push({...p,...changes});d.who=d.profiles.length-1}
  })){move('home');msg('Elmentve.')}
 }
}
function deleteProfile(i){
 const p=data.profiles[i];
 pop(heading('Törlöd a profilt?')+icon(p.icon,50)+'<p>'+esc(p.name)+' és '+esc(p.pet)+' minden adata törlődik, beleértve a naplót és a megvett tárgyakat is. A többi profil megmarad.</p>'+
 btn('confirmDelete:'+i,'Igen, törlöm','action pink')+back('adminBack'))
}
