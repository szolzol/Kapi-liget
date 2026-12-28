// A mentés tartalma a család állása. A helyi PIN és a próbálkozások kimaradnak.
function validFamily(d){
 const inRange=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
 const txt=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
 const id=x=>txt(x,64)&&/^[a-z0-9-]+$/.test(x);
 const date=x=>txt(x,10)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const unique=a=>new Set(a).size===a.length;
 const items=xs=>Array.isArray(xs)&&xs.every(k=>Number.isInteger(k)&&inRange(k,0,shop.length-1))&&unique(xs);
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 if(!d||d.ver!==3||!Array.isArray(d.profiles)||!Array.isArray(d.custom)||!nat(d.who)||d.who>=Math.max(1,d.profiles.length)||!Array.isArray(d.hidden)||!unique(d.hidden)||d.requireApproval!==undefined&&typeof d.requireApproval!=='boolean')return false;
 const seen=new Set([...Object.keys(foodById),'legacy']);
 const validRecord=f=>txt(f.name,40)&&Object.hasOwn(foodById,f.ico)&&categories.includes(f.group)&&['db','adag','szelet','pohár','kanál','szem','tojás'].includes(f.unit)&&['g','ml'].includes(f.base)&&inRange(f.size,.1,5000)&&inRange(f.k,0,1000)&&(f.pr===null||inRange(f.pr,0,100))&&inRange(f.fv,0,1)&&f.recipe==null;
 if(!unique(d.custom.map(f=>f.id)))return false;
 for(const f of d.custom){
  if(!f||!id(f.id)||!(f.id.startsWith('u')||Object.hasOwn(foodById,f.id))||f.src!=='family'||!validRecord(f))return false;
  if(typeof f.reward!=='boolean')return false;
  seen.add(f.id)
 }
 if(!d.hidden.every(k=>seen.has(k)&&k!=='legacy'))return false;
 for(const p of d.profiles){
  if(!p||!txt(p.name,24)||!txt(p.pet,20)||!icons.includes(p.icon)||!Number.isInteger(p.fur)||!furs[p.fur])return false;
  if(p.year!==null&&(!Number.isInteger(p.year)||!inRange(p.year,1900,9999))||p.birthday!==null&&(!txt(p.birthday,5)||!date(p.year+'-'+p.birthday)))return false;
  if(!nat(p.seed)||!nat(p.spent)||!items(p.owned)||!Array.isArray(p.wear)||p.wear.length!==kinds.length||!p.wear.every((v,i)=>v===null||p.owned.includes(v)&&shop[v].group===i))return false;
  if(!p.learned||typeof p.learned!=='object'||Array.isArray(p.learned)||!Object.entries(p.learned).every(([k,v])=>Object.hasOwn(hobbies,k)&&date(v)))return false;
  if(!Array.isArray(p.credit)||!p.credit.every(k=>txt(k,12)&&date(k.slice(0,10))&&/^#[012]$/.test(k.slice(10)))||p.creditStars!==undefined&&!nat(p.creditStars)||!Array.isArray(p.entries)||!unique(p.entries.map(e=>e?.id)))return false;
  if(p.activity!==null&&(!Object.hasOwn(p.learned,p.activity)||typeof p.activity!=='string'))return false;
  if(p.course!==null&&(!date(p.course.start)||typeof p.course.id!=='string'||!Object.hasOwn(hobbies,p.course.id)||p.learned[p.course.id]||p.course.startedAt!==undefined&&(!Number.isSafeInteger(p.course.startedAt)||p.course.startedAt<0)))return false;
  for(const e of p.entries){
   if(![-1,0,1,2].includes(e.meal)||e.snapshot&&(!validRecord(e.snapshot)||e.food!==e.snapshot.id))return false;
   if(!e||!id(e.id)||!seen.has(e.food)||!date(e.day)||typeof e.approved!=='boolean'||typeof e.noReward!=='boolean'||!['count','base'].includes(e.mode)||e.rewardStars!==undefined&&![0,1,3].includes(e.rewardStars)||e.createdAt!==undefined&&(!Number.isSafeInteger(e.createdAt)||e.createdAt<0))return false;
   if(e.amount!==null&&(!inRange(e.amount,.0001,100000)||e.food==='legacy'))return false;
  }
 }
 return true
}
function makeKey(){
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase().match(/.{4}/g).join('-')
}
async function archiveKey(code,use){
 const hex=code.replace(/[\s-]/g,'');
 if(!/^[a-f0-9]{32}$/i.test(hex))throw Error();
 const bytes=new Uint8Array(hex.match(/../g).map(x=>parseInt(x,16)));
 return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,[use])
}
async function exportFamily(d,code){
 const {ver,profiles,who,custom,hidden}=d,model={ver,profiles,who,custom,hidden,requireApproval:d.requireApproval!==false};
 if(!validFamily(model))throw Error();
 const key=await archiveKey(code,'encrypt'),iv=crypto.getRandomValues(new Uint8Array(12));
 const body=new TextEncoder().encode(JSON.stringify(model));
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,body));
 const out=new Uint8Array(16+ct.length);out.set([75,65,80,2]);out.set(iv,4);out.set(ct,16);return out
}
async function importFamily(bytes,code){
 if(bytes.length>24000000||bytes.length<33||!bytes.slice(0,4).every((v,i)=>v===[75,65,80,2][i]))throw Error();
 const key=await archiveKey(code,'decrypt');
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(4,16)},key,bytes.slice(16));
 const d=upgrade(JSON.parse(new TextDecoder().decode(raw)));if(!validFamily(d))throw Error();
 const {ver,profiles,who,custom,hidden}=d;
 return {ver,profiles,who,custom,hidden,requireApproval:d.requireApproval!==false}
}
function backupPanel(){
 const code=makeKey();
 pop(heading('Biztonsági mentés')+sub('A fájlban az összes profil naplója, csillagai, hobbija, kincsei és a saját ételek lesznek. A PIN ezen a készüléken marad.')+
 '<h3>Visszaállítási kulcs</h3><code class="savedkey">'+code+'</code>'+
 '<p>Mentsd el ezt a kulcsot a fájltól külön! Minden mentéshez új kulcs tartozik. A fájl csak a hozzá tartozó kulccsal nyitható meg.</p>'+
 '<p class="error" role="status"></p>'+btn('download','Elmentettem a kulcsot, letöltöm','action green')+back('adminBack','Vissza'));
 const b=inside.querySelector('[data-go="download"]'),note=inside.querySelector('.error');
 b.onclick=async()=>{
  if(Date.now()>=adultUntil)return exitModal();b.disabled=true;
  try{
   const bytes=await exportFamily(data,code);if(!b.isConnected||Date.now()>=adultUntil)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
   a.download='Kapi-'+day+'-'+Date.now().toString(36)+'.kapi';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);note.textContent='Elindult a letöltés. Ellenőrizd a fájlt és a külön feljegyzett kulcsot.'
  }catch{note.textContent='A mentés nem sikerült. Az adatok a készüléken maradtak.'}
  finally{b.disabled=false}
 }
}
function restorePick(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.kapi';picker.hidden=true;document.body.append(picker);
 picker.oncancel=()=>picker.remove();
 picker.onchange=()=>{
  const file=picker.files[0];picker.remove();if(!file)return;
  exitModal();
  pop(heading('Visszaállítás')+sub(esc(file.name))+
   '<form id="restoreForm">'+label('A mentéshez kapott hosszú kulcs','<input required autocomplete="off" name="key" maxlength="70">')+
   '<p class="error" role="alert"></p>'+okButton('Ellenőrzés')+'</form>'+back());
  const form=$('#restoreForm');
  form.onsubmit=async ev=>{
   ev.preventDefault();const button=form.querySelector('button');button.disabled=true;
   try{
    if(file.size>24000000)throw Error();
    const d=await importFamily(new Uint8Array(await file.arrayBuffer()),new FormData(form).get('key'));
    if(!form.isConnected)return;
    gate('A mentésben '+d.profiles.length+' profil és '+d.custom.length+' saját étel van. Ez a művelet lecseréli az összes jelenlegi játékadatot. A helyi PIN változatlan marad.','Lecserélem a helyi adatokat',()=>{
     if(save((p,o)=>{Object.assign(o,d)})){move('home');msg('Visszaállítás kész.')}
    })
   }catch{form.querySelector('.error').textContent='Hibás fájl vagy kulcs. A helyi játékállás változatlan.'}
   finally{button.disabled=false}
  }
 };
 picker.click()
}
