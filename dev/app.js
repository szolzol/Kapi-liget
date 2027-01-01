const $=q=>document.querySelector(q);
const KEY='kapiliget.family.v3', V2='kapiliget.family.v2', PREV='kapiliget.prototype.v1';
const modal=$('dialog'),inside=$('#inside');
let data=startState(),raw=null,day=today(),meal=clock().meal,entryMeal=meal,entryDay=day,tab='home',toastTimer,animId,reading=false,viewDay=day,mealGrant=null;
let query='',group='',sort='gyakori',category=0,editId='',pageLimit=18;
let busy=false,gateToken=0,adultUntil=0,activityTimer;
const me=()=>data.profiles[data.who];
const currentClock=(now=new Date())=>clock(now,scheduleOf(data));
const state=()=>stats(me(),day,meal);
const slot=id=>me()?.entries.find(x=>x.id===id);
const food=id=>extract(data,id);
const recorded=e=>e.snapshot||historicalFood(data,e.food);
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3))).map(x=>x.toString(36)).join('-');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Lágy elválasztás a keskeny kártyákhoz. A felolvasott és keresett név egyben marad.
const breaks=['Para-dicsom','Zöld-paprika','Lila-káposzta','Vörös-hagyma','Sárga-barack','Őszi-barack','Cse-resz-nye','Görög-dinnye','Sárga-dinnye','Gránát-alma','Rozs-kenyér','Kukorica-tortilla','árpa-gyöngy','Rizs-tészta','Burgonya-püré','édes-burgonya','Mozza-rella','csirke-mell','csirke-comb','pulyka-mell','sertés-szűz','vörös-lencse','sárga-borsó','Csicseri-borsó','tészta-saláta','csirke-leves','Zöldség-leves','Para-dicsom-leves','Zöld-borsó-főzelék','Tök-főzelék','Lencse-főzelék','Spenót-főzelék','Zöld-bab-főzelék','Finom-főzelék','Krumpli-főzelék','Brokkoli-krém-leves','Sütőtök-krém-leves','Para-dicsomos','Gyümölcs-saláta','Kertész-nadrág','Csillag-pizsama','Szivárvány-póló','Tengerész-ruha','Tündér-szoknya','Pingvin-frakk','Arany-csillag','Gyöngy-sor','Smaragd','Szivárvány-lánc','Igaz-gyöngy','Építő-kockák','Strand-labda','Verseny-autó','Tűzoltó-autó','Csillag-pálca','Szél-forgó','Jég-királynő','Virág-medál','Virág-függő','Szív-függő','Arany-masni','Napsugár','Tenger-kék','Korall-gyöngy','Cseresz-nyés','Sárga-borsó','Szivár-vány-póló','Szivár-vány-lánc','Nyak-lánc','Tenger-kék','Napsugár','Homok-vár'];
const tileLabels=new Map(breaks.map(w=>[w.replaceAll('-',''),w.replaceAll('-','&shy;')]));
const tileName=n=>esc(n).split(' ').map(w=>tileLabels.get(w)||w).join(' ');
const fmt=(n,d=1)=>Number(n).toLocaleString('hu-HU',{maximumFractionDigits:d});
const dateName=d=>d===day?'Ma':d===shift(day,-1)?'Tegnap':new Intl.DateTimeFormat('hu-HU',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const weekdayName=d=>new Intl.DateTimeFormat('hu-HU',{weekday:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
function btn(a,t,c='action',extra=''){return `<button type="button" class="${c}" data-go="${esc(a)}" ${extra}>${actionPicture(a,t)}${t}</button>`}
const aria=s=>`aria-label="${esc(s)}"`;
const okButton=t=>`<button type="submit" class="action green">${actionPicture('submit',t)}${t}</button>`;
const back=(where='close',name='Mégse')=>btn(where,icon(name==='Bezárás'?'cross':'back',25)+name,'back');
const heading=t=>`<h2 id="modalHeading">${esc(t)}</h2>`;
const label=(t,form)=>`<label>${esc(t)}${form}</label>`;
const sub=t=>`<div class="note">${t}</div>`;
const sayBtn=s=>{
 const disabled=!soundAllowed(data,state().night);
 return btn('speak',icon('sound',27),'speak'+(disabled?' soundOff':''),aria('Felolvasás')+' data-say="'+esc(s)+'"'+(disabled?' disabled aria-disabled="true"':''))
};
function warn(s){if(s)msg(s,'flag',9500)}
function speak(str,quiet=false){
 if(!soundAllowed(data,state().night)){reading=false;window.speechSynthesis?.cancel();return}
 const v=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^hu(-|_|$)/i.test(v.lang));
 if(!v){if(!quiet){const el=modal.open?$('#speechNote'):null;if(el)el.textContent='Telepíts magyar beszédhangot a felolvasáshoz.';else if(tour.open){$('#tourVoice').textContent='A felolvasáshoz magyar beszédhang kell.';positionTour()}else msg('Telepíts magyar beszédhangot a felolvasáshoz.')}return}
 reading=true;let u=new SpeechSynthesisUtterance(str);u.lang='hu-HU';u.voice=v;u.rate=.88;speechSynthesis.cancel();speechSynthesis.speak(u)
}
function pop(content){
 if(toast.parentElement===modal)document.body.append(toast);
 dismissNotice();
 const pinGate=content.includes('<form id="gate">');
 modal.classList.toggle('pinGate',pinGate);
 modal.classList.toggle('pantryDialog',content.includes('id="pantryRows"')||content.includes('id="customForm"'));
 inside.innerHTML=content+'<span role="status" id="speechNote"></span>';if(!modal.open)modal.showModal();modal.scrollTop=0;
 modal.dataset.dirty='false';
 if(pinGate)syncPinViewport();
 const focus=$('#inside input[type=password]')||$('#close');
 focus.focus({preventScroll:true});
 if(pinGate)requestAnimationFrame(syncPinViewport)
}
function syncPinViewport(){
 if(!modal.classList.contains('pinGate'))return;
 const viewport=window.visualViewport,height=viewport?.height??window.innerHeight,top=viewport?.offsetTop??0;
 modal.style.setProperty('--pin-dialog-top',Math.max(0,top)+'px');
 modal.style.setProperty('--pin-dialog-height',Math.max(0,height)+'px');
 const input=inside.querySelector('#gate input:focus');
 if(input){
  const rect=input.getBoundingClientRect(),visibleTop=top+8,visibleBottom=top+height-80;
  if(rect.bottom>visibleBottom)modal.scrollTop+=rect.bottom-visibleBottom;
  else if(rect.top<visibleTop)modal.scrollTop-=visibleTop-rect.top
 }
}
window.visualViewport?.addEventListener('resize',syncPinViewport);
window.visualViewport?.addEventListener('scroll',syncPinViewport);
window.addEventListener('resize',syncPinViewport);
function closePop(){gateToken++;modal.classList.remove('pinGate','pantryDialog');if(toast.parentElement===modal){document.body.append(toast);dismissNotice()}modal.close();inside.replaceChildren();if(tab==='home'&&me())animate();else if(tab==='hobbies'&&me())resumeStudy()}
function exitModal(){adultUntil=0;mealGrant=null;closePop()}
function dismissModal(){
 if(modal.dataset.dirty==='true'&&!window.confirm('Bezárod? A még nem mentett adatok elvesznek.'))return;
 exitModal()
}
modal.addEventListener('input',()=>{modal.dataset.dirty='true'});
modal.addEventListener('change',()=>{modal.dataset.dirty='true'});
modal.addEventListener('cancel',e=>{e.preventDefault();dismissModal()});
let backdropDown=false;
modal.addEventListener('pointerdown',e=>{
 const r=modal.getBoundingClientRect();backdropDown=e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
});
modal.addEventListener('click',e=>{
 const r=modal.getBoundingClientRect(),outside=e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
 if(backdropDown&&outside)dismissModal();backdropDown=false
});
function read(){
 let repaired=false;
 try{
  raw=localStorage.getItem(KEY);
  if(raw!==null)data=JSON.parse(raw);
  else if(localStorage.getItem(V2)){data=upgrade(JSON.parse(localStorage.getItem(V2)))}
  else{
   const prev=localStorage.getItem(PREV);
   if(prev){data=migrate(JSON.parse(prev))}
  }
  repaired=validateAndRepairFamily(data);
  if(data.ver!==3||!Array.isArray(data.profiles)||!Array.isArray(data.custom)||!Number.isInteger(data.rev)||data.profiles.length&&!me())throw Error();
  if(data.pin&&(data.pin.salt?.length!==16||data.pin.check?.length!==32))throw Error();
  for(let p of data.profiles){
   if(!Array.isArray(p.wear)||!p.wear.every((v,i)=>v===null||shop[v]?.group===i)||!p.entries.every(e=>/^[a-z0-9-]+$/.test(e.id)&&/^\d{4}-\d{2}-\d{2}$/.test(e.day))||!icons.includes(p.icon)||!p.credit||!p.learned||!Array.isArray(p.owned))throw Error()
  }
 }catch(e){raw=undefined;data=startState();warn('A mentés nem olvasható. A program nem írja felül. Ellenőrizd a böngésző tárhelyét.');return}
 if(repaired)save(()=>true)
}
function save(change){
 try{
  if(raw===undefined)throw Error();
  if(localStorage.getItem(KEY)!==raw){exitModal();warn('Egy másik ablakban változott a mentés. Töltsd újra az oldalt!');return false}
  const copy=JSON.parse(JSON.stringify(data));
  if(change(copy.profiles[copy.who],copy)===false)return false;
  if(!validFamily(copy))throw Error('Érvénytelen adat');copy.rev++;const next=JSON.stringify(copy);
  localStorage.setItem(KEY,next);raw=next;data=copy;return true;
 }catch(e){warn('Nem sikerült menteni. A korábbi állás megmaradt.');if(modal.open)exitModal();return false}
}
function move(where,reset=true){
 dismissNotice();
 tab=me()?where:'empty';adultUntil=0;exitModal();
 if(reset){editId='';entryMeal=meal;entryDay=day;viewDay=day;query='';group='';pageLimit=18}
 draw();window.scrollTo(0,0);
}
function draw(){
 cancelAnimationFrame(animId);
 const m=me(),screenEl=$('#screen');
 clearTimeout(activityTimer);
 const until=m?.activityPeriod?.until,delay=until-Date.now();
 if(Number.isSafeInteger(until)&&delay>0)activityTimer=setTimeout(()=>{if(!refreshDay())draw()},Math.min(delay,2147483647));
 screenEl.parentElement.classList.toggle('homeView',!!m&&tab==='home');
 document.documentElement.classList.toggle('night-mode',!!m&&state().night);
 const theme=$('meta[name="theme-color"]');if(theme)theme.content=m&&state().night?'#17182e':'#fff9e9';
 if(!m){
  document.documentElement.classList.remove('night-mode');
  $('header').innerHTML=icon('flower')+'<h2>Kapi-liget</h2>';$('nav').innerHTML='';
  screenEl.innerHTML='<div class="pad center"><h1>Új lakó a ligetben</h1><p>A kezdéshez egy felnőtt vehet fel új profilt.</p>'+btn('adult',icon('lock')+'Szülői sarok','big')+'</div>';return
 }
 const s=state();
 if(!soundAllowed(data,s.night)){reading=false;window.speechSynthesis?.cancel()}
 $('header').innerHTML='<div class="profileHead">'+btn('profiles',icon(m.icon,30)+'<span class="trunc">'+esc(m.name)+'</span><i class="chev"></i>','frame name',aria(m.name+', profilváltás'))+'</div>'+
 '<div class="grow"></div>'+btn('chest',icon('star',28)+s.stars,'money frame',aria(s.stars+' csillag, kincsek')+(s.night?' aria-disabled="true"':''))+
 btn('streak',icon('sun',28)+s.streak,'power frame',aria(s.streak+' egymást követő egészséges nap'))+
 btn('adult',icon('lock',26)+(s.pending.length?`<span class="badge">${s.pending.length}</span>`:''),'pin frame',aria('Szülői sarok'));
 $('nav').innerHTML=[['home','home',m.pet],['book','book','Napló'],['chest','chest','Kincsek'],['hobbies','learn','Tanulás']].map(([key,ico,title])=>{
  const locked=s.night&&(key==='chest'||key==='hobbies');
  return btn(key,icon(ico,32)+`<span class="navLabel">${esc(title)}</span>`,locked?'sleepLocked':'',(tab===key?'aria-current="page" ':'')+(locked?'disabled aria-disabled="true"':''))
 }).join('');
 if(tab==='home'){
  homePage(m,s,screenEl);
 }else if(tab==='menu')menuPage();
 else if(tab==='book')journal();
 else if(tab==='chest')shopPage();
 else if(tab==='hobbies')hobbyPage()
}
function preview(p=me(),awake=true,act='',once=false){
 const el=inside.querySelector('canvas');if(!el)return;
 animate(el,p,awake,act,false,false,once)
}
function animate(canvas=$('.scene canvas'),p=me(),awake=me()?state().awake:false,act='',petting=false,petAtNight=false,once=false){
 cancelAnimationFrame(animId);if(!canvas||!p)return;
 const home=canvas.closest('.scene');
 if(home){const active=activeActivity(p,day,meal);act=awake||active==='brush'?active:''}
 const view=previewState(meal===-1,!!home,awake,act,!!canvas.closest('.demo'));
 const {night,mood}=view;act=view.activity;
 setScene(canvas.parentElement,p,night);
 const s=performance.now(),ctx=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let last=-100;
 function frame(now){
  if(!canvas.isConnected||document.hidden)return;
  const elapsed=(now-s)/1000,done=once&&elapsed>=2.4;
  if(now-last>65||done){
   let t=still?1.13:once?Math.min(elapsed,2.4):elapsed;
   ctx.clearRect(0,0,192,144);actor(ctx,p,mood,act,t,petting&&t<1.6&&(!night||petAtNight));last=now;
  }
  if(!still&&!done)animId=requestAnimationFrame(frame);
 }
 frame(s)
}
function stage(className=''){return `<div class="stage ${className}"><canvas width="192" height="144" aria-hidden="true"></canvas></div>`}
function shopPage(){
 $('#screen').innerHTML=`<section class="pad"><div class="row"><h1 class="grow">Kincseim</h1><span class="treasureBalance" ${aria(state().stars+' csillag')}>${icon('star',32)}${state().stars}</span></div>
 <div class="tabs">${kinds.map((k,i)=>btn('category:'+i,k,'','aria-pressed="'+(i===category)+'"')).join('')}</div>
 ${sub('Költsd el csillagaidat és alakíts át!')}
 ${category===4?'':btn('clear:'+category, ['Ruha nélkül','Ékszer nélkül','Extra nélkül','Sapka nélkül','Vissza a tóhoz','Szemfestés nélkül'][category], 'action plain '+(me().wear[category]==null?'green':''))}
 <div class="grid">${shopItems(category,me()).map((it,index)=>{
  const active=me().wear[category]===it.id,own=me().owned.includes(it.id);
  return btn('item:'+it.id,`${it.group===4?'<span class="sample bg'+it.i+'"></span>':'<canvas data-art="'+it.id+'" width="64" height="64"></canvas>'}<span>${tileName(it.name)}</span><small class="price">${active?'Aktív':own?'Megvan':icon('star',20)+' '+it.price}</small>`,'tile smallTile'+(active?' green':''),aria(it.name+' '+(active?'Aktív':own?'Megvan':it.price+' csillag')))+(category===4&&index===0?lakeTile():'')
 }).join('')}</div></section>`;
 document.querySelectorAll('[data-art]').forEach(c=>itemArt(c,Number(c.dataset.art)))
}
// A tavacska az alapállapot. Régi és új profilnak egyaránt jár.
function lakeTile(){
 const active=me().wear[4]==null;
 return btn('lake','<span class="sample lake"></span><span>Tavacska</span><small class="price">'+icon('check',18)+(active?'Aktív':'Megvan')+'</small>','tile smallTile'+(active?' green':''))
}
function lakeDialog(){
 const active=me().wear[4]==null,wear=me().wear.slice();wear[4]=null;
 pop(heading('Tavacska')+stage()+(active?sub('Ez a mostani háttered.'):btn('clear:4',icon('check',24)+'Ezt választom','action green'))+back('close','Vissza a kincsekhez'));
 preview({...me(),wear})
}
function itemDialog(id){
 const i=shop[id],p=me(),own=p.owned.includes(id),active=p.wear[i.group]===id,wear=p.wear.slice(),rich=state().stars>=i.price;
 wear[i.group]=id;
 pop(heading(i.name)+stage()+
 (own?btn('equip:'+id,active?'Elteszem':'Ezt választom','action green'):btn('buy:'+id,icon('star',23)+i.price+' · '+(rich?'Megveszem':'Még gyűjtök'),'action gold',rich?'':'disabled'))+
  (!own&&!rich?sub('Még '+(i.price-state().stars)+' csillag kell hozzá.'):'')+
 back('close','Vissza a kincsekhez'));
 preview({...p,wear});
}
