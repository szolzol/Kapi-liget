function validFamily(d){
 const inRange=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
 const txt=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
 const id=x=>txt(x,64)&&/^[a-z0-9-]+$/.test(x);
 const date=x=>txt(x,10)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const unique=a=>new Set(a).size===a.length;
 const items=xs=>Array.isArray(xs)&&xs.every(k=>Number.isInteger(k)&&inRange(k,0,shop.length-1))&&unique(xs);
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 if(!d||d.ver!==3||!Array.isArray(d.profiles)||!Array.isArray(d.custom)||!nat(d.who)||d.who>=Math.max(1,d.profiles.length)||!Array.isArray(d.hidden)||!unique(d.hidden)||d.requireApproval!==undefined&&typeof d.requireApproval!=='boolean'||d.soundEnabled!==undefined&&typeof d.soundEnabled!=='boolean'||d.schedule!==undefined&&!validSchedule(d.schedule)||d.virsliRestored!==undefined&&d.virsliRestored!==true)return false;
 const seen=new Set([...Object.keys(foodById),'legacy']);
 const validRecord=f=>txt(f.name,40)&&Object.hasOwn(foodById,f.ico)&&(categories.includes(f.group)||legacyGroups.includes(f.group))&&['db','adag','szelet','pohár','kanál','szem','tojás'].includes(f.unit)&&['g','ml'].includes(f.base)&&inRange(f.size,.1,5000)&&inRange(f.k,0,1000)&&(f.pr===null||inRange(f.pr,0,100))&&inRange(f.fv,0,1)&&f.recipe==null;
 if(!unique(d.custom.map(f=>f.id)))return false;
 for(const f of d.custom){
  if(!f||!id(f.id)||!(f.id.startsWith('u')||Object.hasOwn(foodById,f.id))||f.src!=='family'||!validRecord(f))return false;
  if(typeof f.reward!=='boolean')return false;
  seen.add(f.id)
 }
 if(!d.hidden.every(k=>seen.has(k)&&k!=='legacy'))return false;
 for(const p of d.profiles){
  if(!p||!txt(p.name,24)||!txt(p.pet,20)||!icons.includes(p.icon)||!Number.isInteger(p.fur)||!furs[p.fur]||p.furAt!==undefined&&!nat(p.furAt))return false;
  if(p.year!==null&&(!Number.isInteger(p.year)||!inRange(p.year,1900,9999))||p.birthday!==null&&(!txt(p.birthday,5)||!date(p.year+'-'+p.birthday)))return false;
  if(!nat(p.seed)||!nat(p.spent)||(p.bonusStars!==undefined&&!nat(p.bonusStars))||!items(p.owned)||!Array.isArray(p.wear)||p.wear.length!==kinds.length||!p.wear.every((v,i)=>v===null||p.owned.includes(v)&&shop[v].group===i))return false;
  if(!p.learned||typeof p.learned!=='object'||Array.isArray(p.learned)||!Object.entries(p.learned).every(([k,v])=>Object.hasOwn(hobbies,k)&&date(v)))return false;
  if(!Array.isArray(p.credit)||!p.credit.every(k=>txt(k,12)&&date(k.slice(0,10))&&/^#[012]$/.test(k.slice(10)))||p.creditStars!==undefined&&!nat(p.creditStars)||!Array.isArray(p.entries)||!unique(p.entries.map(e=>e?.id)))return false;
  if(p.activity!==null&&(!Object.hasOwn(p.learned,p.activity)||typeof p.activity!=='string'))return false;
  if(p.activityPeriod!==undefined&&p.activityPeriod!==null&&(!date(p.activityPeriod.day)||![-1,0,1,2].includes(p.activityPeriod.meal)||p.activityPeriod.until!==undefined&&(!Number.isSafeInteger(p.activityPeriod.until)||p.activityPeriod.until<0)))return false;
  if(p.course!==null&&(!date(p.course.start)||typeof p.course.id!=='string'||!Object.hasOwn(hobbies,p.course.id)||p.learned[p.course.id]||p.course.startedAt!==undefined&&(!Number.isSafeInteger(p.course.startedAt)||p.course.startedAt<0)))return false;
  if(p.course?.bonusDays!==undefined&&(!nat(p.course.bonusDays)||p.course.bonusDays>hobbies[p.course.id].need/3))return false;
  for(const e of p.entries){
   if(![-1,0,1,2].includes(e.meal)||e.snapshot&&(!validRecord(e.snapshot)||e.food!==e.snapshot.id))return false;
   if(!e||!id(e.id)||!seen.has(e.food)||!date(e.day)||typeof e.approved!=='boolean'||typeof e.noReward!=='boolean'||!['count','base'].includes(e.mode)||e.rewardStars!==undefined&&![0,1,3].includes(e.rewardStars)||e.createdAt!==undefined&&(!Number.isSafeInteger(e.createdAt)||e.createdAt<0))return false;
   if(e.amount!==null&&(!inRange(e.amount,.0001,100000)||e.food==='legacy'))return false;
  }
 }
 return true
}
function validateAndRepairFamily(d){
 let changed=false;
 const clearNegative=(obj,key)=>{
  if(Number.isSafeInteger(obj[key])&&obj[key]<0){obj[key]=0;changed=true}
 };
 if(Array.isArray(d?.profiles))for(const p of d.profiles){
  if(!p||typeof p!=='object')continue;
  for(const key of ['seed','spent','creditStars','bonusStars'])clearNegative(p,key);
  if(p.course&&typeof p.course==='object')clearNegative(p.course,'bonusDays')
 }
 if(!validFamily(d))throw Error('Érvénytelen családi mentés');
 // #3: a régi mentésekben automatikusan elrejtett virsli egyszer visszakerül; utána a szülő újra törölheti.
 if(d.virsliRestored!==true){d.hidden=d.hidden.filter(k=>k!=='virsli');d.virsliRestored=true;changed=true}
 for(const p of d.profiles)if(starBalance(p)<0){preserveSpent(p);changed=true}
 return changed
}
const STORAGE_PREFIX='kapiliget.',STORAGE_LIMIT=24000000;
const STORAGE_FORMAT='kapiliget-localstorage',FAMILY_KEY='kapiliget.family.v3';
function appStorage(storage){
 const entries={};
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);
  if(key?.startsWith(STORAGE_PREFIX))entries[key]=storage.getItem(key)
 }
 return entries
}
function exportLocalStorage(storage){
 const payload={format:STORAGE_FORMAT,version:1,entries:appStorage(storage)};
 return new TextEncoder().encode(JSON.stringify(payload))
}
// Az importált állást a következő indításkor is be kell tudni olvasni.
function validateLocalFamily(state){
 const repaired=validateAndRepairFamily(state);
 if(!Number.isInteger(state.rev)||state.pin&&(state.pin.salt?.length!==16||state.pin.check?.length!==32))throw Error('Hibás mentés');
 return repaired
}
function validateSavedState(entries){
 if(entries[FAMILY_KEY]!==undefined){
  const d=JSON.parse(entries[FAMILY_KEY]);if(validateLocalFamily(d))entries[FAMILY_KEY]=JSON.stringify(d)
 }
 if(entries['kapiliget.family.v2']!==undefined){
  validateLocalFamily(upgrade(JSON.parse(entries['kapiliget.family.v2'])))
 }
 if(entries['kapiliget.prototype.v1']!==undefined){
  validateAndRepairFamily(migrate(JSON.parse(entries['kapiliget.prototype.v1'])))
 }
}
function importLocalStorage(bytes){
 const input=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 if(input.length<2||input.length>STORAGE_LIMIT)throw Error();
 const payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(input));
 const entries=payload?.entries;
 if(payload?.format!==STORAGE_FORMAT||payload.version!==1||!entries||typeof entries!=='object'||Array.isArray(entries)||Object.getPrototypeOf(entries)!==Object.prototype||Object.keys(entries).length>100)throw Error();
 for(const [key,value] of Object.entries(entries))if(!key.startsWith(STORAGE_PREFIX)||key.length>128||typeof value!=='string')throw Error();
 validateSavedState(entries);
 return entries
}
function isLegacyBackup(bytes){
 return bytes.length>=4&&bytes[0]===75&&bytes[1]===65&&bytes[2]===80&&bytes[3]===2
}
async function archiveKey(code,use){
 const hex=String(code||'').replace(/[\s-]/g,'');
 if(!/^[a-f0-9]{32}$/i.test(hex))throw Error();
 const bytes=new Uint8Array(hex.match(/../g).map(x=>parseInt(x,16)));
 return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,[use])
}
async function importLegacyFamily(bytes,code){
 if(bytes.length>STORAGE_LIMIT||bytes.length<33||!isLegacyBackup(bytes))throw Error();
 const key=await archiveKey(code,'decrypt');
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(4,16)},key,bytes.slice(16));
 const d=upgrade(JSON.parse(new TextDecoder().decode(raw)));validateAndRepairFamily(d);
 const {ver,profiles,who,custom,hidden}=d;
 return {ver,profiles,who,custom,hidden,requireApproval:d.requireApproval!==false}
}
function legacyStorage(family,storage,current){
 const restored={...current,...family,schedule:scheduleOf(current),pin:current.pin??null,attempts:0,wait:0};
 if(!validFamily(restored))throw Error();
 return {...appStorage(storage),[FAMILY_KEY]:JSON.stringify(restored)}
}
function restoreLocalStorage(storage,entries){
 const previous=appStorage(storage);
 const replace=values=>{
  for(const key of Object.keys(appStorage(storage)))storage.removeItem(key);
  for(const [key,value] of Object.entries(values))storage.setItem(key,value)
 };
 try{replace(entries)}
 catch(error){
  try{replace(previous)}
  catch(rollbackError){throw new Error('A mentés visszaállítása és a korábbi állapot helyreállítása is sikertelen.',{cause:rollbackError})}
  throw error
 }
}
function backupPanel(){
 pop(heading('Biztonsági mentés')+sub('A fájl az alkalmazás teljes helyi állását tartalmazza: profilokat, naplókat, kincseket, beállításokat, bemutatóállapotot és a PIN-beállítást. Nem titkosított; őrizd bizalmasan.')+
 '<p class="error" role="status"></p>'+btn('download','Mentés letöltése','action green')+back('adminBack','Vissza'));
 const b=inside.querySelector('[data-go="download"]'),note=inside.querySelector('.error');
 b.onclick=()=>{
  if(Date.now()>=adultUntil)return exitModal();b.disabled=true;
  try{
   const bytes=gameStore.exportBackup();if(!b.isConnected||Date.now()>=adultUntil)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
   a.download='Kapi-liget-'+day+'.json';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);note.textContent='Elindult a mentés letöltése. A fájlt bizalmasan tárold.'
  }catch(e){note.textContent='A mentés nem sikerült. Az adatok a készüléken maradtak.';console.error(e.name)}
  finally{b.disabled=false}
 }
}
function restorePick(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,.kapi,application/json,application/octet-stream';picker.hidden=true;document.body.append(picker);
 picker.oncancel=()=>picker.remove();
 picker.onchange=()=>{
  const file=picker.files[0];picker.remove();if(!file)return;
  exitModal();
  const legacy=file.name.toLowerCase().endsWith('.kapi');
  pop(heading('Visszaállítás')+sub(esc(file.name))+sub(legacy?'Régi .kapi mentéshez add meg a külön elmentett kulcsot.':'A fájl a Kapi-liget helyi adatait cseréli le, a PIN-beállítással együtt. A domain más alkalmazásainak adatai megmaradnak.')+
   `<form id="restoreForm">${legacy?label('Régi mentés kulcsa','<input required autocomplete="off" name="key" maxlength="70">'):''}<p class="error" role="alert"></p>${okButton('Fájl ellenőrzése')}</form>`+back());
  const form=$('#restoreForm');
  form.onsubmit=async ev=>{
   ev.preventDefault();const button=form.querySelector('button');button.disabled=true;
   try{
    if(file.size>STORAGE_LIMIT)throw Error();
    const bytes=new Uint8Array(await file.arrayBuffer());
    const entries=await gameStore.prepareRestore(bytes,new FormData(form).get('key'),data);
    if(!form.isConnected)return;
    const state=entries[FAMILY_KEY]?JSON.parse(entries[FAMILY_KEY]):null;
    gate('A fájl '+(state?state.profiles.length+' profilt és '+state.custom.length+' saját ételt tartalmaz. ':'')+'A művelet lecseréli a Kapi-liget helyi adatait és PIN-beállítását.','Visszaállítom',()=>{
     try{gameStore.restore(entries);location.reload()}
     catch(e){adultHome();warn('A visszaállítás nem sikerült. A korábbi adatok helyreállítását ellenőrizd.');console.error(e.name)}
    })
   }catch{form.querySelector('.error').textContent='Hibás vagy nem támogatott mentésfájl. A helyi játékállás változatlan.'}
   finally{button.disabled=false}
  }
 };
 picker.click()
}
