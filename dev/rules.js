// A napkulcs mindig a budapesti naptárt követi.
function today(now=new Date()){
 const parts=new Intl.DateTimeFormat('hu-HU',{timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
}
function shift(day,n){
 const dt=new Date(day+'T12:00:00Z');dt.setUTCDate(dt.getUTCDate()+n);return dt.toISOString().slice(0,10)
}
const icons=['ice','cloud','heart','dotball','sleepmoon','berry','flower','star','apple','bow','drop','butterfly','carrot','sun','mush','boat'];
const signNames=['Fagyi','Felhő','Szív','Pöttyös labda','Sapkás hold','Eper','Virág','Csillag','Alma','Masni','Vízcsepp','Pillangó','Répa','Nap','Gomba','Vitorlás'];
const furs=['Barna','Szürke','Fehér','Fekete','Rózsa','Kék','Világos','Lila'];
// A rövid felirat kifér a 320 px-es színválasztóban; a képernyőolvasó a teljes nevet kapja.
const furTitles=['Barna','Szürke','Fehér','Fekete','Rózsaszín','Világoskék','Világosbarna','Világoslila'];
// A bunda színe profilonként 24 óránként egyszer változhat, a szülői szerkesztőben is (#3). A profil létrehozásakor választott szín nem számít változtatásnak.
const furPause=86400000;
const furWait=(p,now=Date.now())=>Number.isSafeInteger(p?.furAt)?Math.max(0,Math.min(furPause,p.furAt+furPause-now)):0;
const hobbyRows=[
 ['shower','Zuhanyzás',1,'Csobogjon a zuhany!','shower'],
 ['ball','Labdázás',2,'Pattogtasd a labdát!','ball'],
 ['garden','Kertészkedés',2,'Öntözd meg a virágokat!','flower'],
 ['bubbles','Buborékfújás',2,'Repüljenek a buborékok!','drop'],
 ['hoop','Hulahoppozás',3,'Pörögjön a karika!','hoop'],
 ['paint','Festés',3,'Fess szivárványt!','paint'],
 ['dance','Tánc',3,'Lépjünk együtt!','dance'],
 ['drum','Dobolás',4,'Üssük a ritmust!','drum'],
 ['tramp','Trambulin',4,'Ugorjunk magasra!','tramp'],
 ['swim','Úszás',4,'Csobbanjunk a tóba!','swim'],
 ['juggle','Zsonglőrködés',5,'Kapd el a labdákat!','dotball'],
 ['skate','Gördeszkázás',5,'Guruljunk a réten!','board'],
 ['ski','Síelés',5,'Irány a havas lejtő!','ski']
];
hobbyRows.push(
 ['guitar','Gitározás',3,'Pengessünk együtt!','guitar'],
 ['piano','Zongorázás',4,'Szaladnak a mancsok!','piano'],
 ['fish','Horgászat',2,'Kapás van a tónál!','fish'],
 ['magic','Varázslás',7,'Hókusz, pókusz!','wand'],
 ['pancake','Palacsintasütés',3,'Hopp, fordul a palacsinta!','pan'],
 ['plane','Papírrepülőzés',2,'Nézd, milyen messze repül!','plane'],
 ['skating','Korcsolyázás',4,'Suhanjunk a jégen!','skate'],
 ['space','Űrséta',7,'Irány a csillagok!','star'],
 ['bouquet','Virágkötés',2,'Kössünk színes csokrot!','flower'],
 ['balloon','Lufin repülés',3,'Felszállunk a felhők közé!','balloon']
);
hobbyRows.push(
 ['keepup','Dekázás',2,'Tartsuk a labdát a levegőben!','keepup'],
 ['boardgame','Társasjátékozás',2,'Dobjunk a kockával, és lépjünk!','boardgame'],
 ['goalcelebrate','Gólöröm',4,'Ugorjunk fel, és tárjuk szét a mancsunk!','cheer'],
 ['dollhouse','Babaházas játék',2,'Játsszunk a kis házban!','dollhouse']
);
hobbyRows.forEach(row=>row[2]*=3);
const hobbies=Object.fromEntries(hobbyRows.map(([id,name,need,tip,ico])=>[id,{id,name,need,tip,ico}]));
hobbies.rest={id:'rest',name:'Lustálkodás',need:0,tip:'Pihenjünk egy kicsit!',ico:'moon'};
hobbies.brush={id:'brush',name:'Fogmosás',need:0,tip:'Mossunk együtt fogat!',ico:'brush'};
hobbies.catdollhouse={id:'catdollhouse',name:'Cicás babaházi játék',need:9,tip:'',ico:'catdoll',retired:true};
const activityWords={
 rest:'Lustálkodik',brush:'Fogat mos',shower:'Zuhanyzik',ball:'Labdázik',garden:'Kertészkedik',
 bubbles:'Buborékot fúj',hoop:'Hulahoppozik',paint:'Fest',dance:'Táncol',drum:'Dobol',
 tramp:'Trambulinozik',swim:'Úszik',juggle:'Zsonglőrködik',skate:'Gördeszkázik',ski:'Síel',
 guitar:'Gitározik',piano:'Zongorázik',fish:'Horgászik',magic:'Varázsol',pancake:'Palacsintát süt',
 plane:'Papírrepülőt röptet',skating:'Korcsolyázik',space:'Űrsétál',bouquet:'Virágot köt',
 balloon:'Lufin repül',keepup:'Dekázik',boardgame:'Társasjátékozik',goalcelebrate:'Gólt ünnepel',
 dollhouse:'Babaházzal játszik',catdollhouse:'Cicás babaházzal játszik'
};
for(const [id,word] of Object.entries(activityWords))hobbies[id].now=word;
const activityDuration=5*60*1000;
const defaultSchedule=Object.freeze({breakfast:420,lunch:660,dinner:960,sleep:1260,sleepEnabled:true});
function validSchedule(s){
 return !!s&&['breakfast','lunch','dinner','sleep'].every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<1440)&&
  (s.sleepEnabled===undefined||typeof s.sleepEnabled==='boolean')&&s.breakfast<s.lunch&&s.lunch<s.dinner&&s.dinner<s.sleep
}
function soundAllowed(d,night){
 return !!d&&d.soundEnabled!==false&&!night
}
function scheduleOf(d){
 return validSchedule(d?.schedule)?d.schedule:defaultSchedule
}
const kinds=['Ruhák','Ékszerek','Extrák','Sapkák','Hátterek','Szemek'];
const shopPrices=[
 [7,9,11,9,10,11,11,9,8,10,10,10,9,9,11,7,10,13,12,15],
 [7,9,8,10,9,10,12,12,10,11,7,10,8,9,10,11,10,9,14,13],
 [5,11,11,10,7,11,9,8,10,6,9,6,11,9,10,11,11,10,10,12]
];
const shop=[
 'Matrózpóló|Szíves ruha|Méhecske|Esőkabát|Kertésznadrág|Csillagpizsama|Focimez|Pöttyös szoknya|Zöld mellény|Tengerészruha|Szivárványpóló|Cseresznyés ruha|Téli pulóver|Zsebes kabát|Tündérszoknya|Csíkos trikó|Virágos ruha|Lovagi tabard|Pingvinfrakk|Űrruha',
 'Szívmedál|Aranycsillag|Türkiz csepp|Holdkő|Virágmedál|Gyöngysor|Rubin nyakék|Smaragd nyaklánc|Korallgyöngy|Szivárványlánc|Epres bross|Aranymasni|Lila masni|Napsugár csat|Virágfüggő|Igazgyöngy|Tengerkék fülbevaló|Szívfüggő|Arany tiara|Jégkirálynő',
 'Strandlabda|Mackó|Kisvonat|Versenyautó|Kiskacsa|Rakéta|Építőkockák|Dob|Vitorlás|Pörgettyű|Sárkány|Lufi|Robot|Kisnyuszi|Repülő|Csillagpálca|Szélforgó|Homokvár|Ugró béka|Tűzoltóautó'
].flatMap((line,group)=>line.split('|').map((name,i)=>({id:group*20+i,group,i,name,price:shopPrices[group][i]})));
function stock(group,names,prices,offset=0){
 names.split('|').forEach((name,i)=>shop.push({id:shop.length,group,i:offset+i,name,price:prices[i]}))
}
stock(2,'Pihe, a nyuszi|Morzsi, a kutyus|Cirmos, a cica|Bubi, a béka|Csipi, a csibe|Panda, a kispanda',[11,12,12,11,10,15],20);
stock(3,'Alma|Tengerészsapka|Békasapka|Bojtos sapka|Szalmakalap|Varázslósüveg|Nyuszisapka|Málnasapka|Gombakalap|Cicafül',[5,8,10,8,8,11,10,7,9,10]);
stock(4,'Virágváros|Havas hegy|Sivatag|Gyerekszoba',[13,13,12,14]);
stock(5,'Pillangó|Levendula|Égszínkék|Rózsaszirom|Smaragd|Aranycsillám',[6,8,8,9,10,11]);
stock(0,'2-es zöld-fehér csíkos focimez',[10],20);
stock(1,'Focilabdás nyaklánc',[9],20);
stock(2,'Majom, az ugráló kedvenc|Repkedő kismadár|Karácsonyfa|Telefon|Laptop|Számítógép|Tablet',[12,12,10,10,13,14,13],26);
stock(3,'Videós baseballsapka|AI-sapka',[9,10],10);
stock(0,'Rózsaszín póló',[3],21);
stock(1,'Pici nyaklánc',[3],21);
stock(2,'Kis vitorlás',[3],33);
stock(3,'Barack',[3],12);
stock(4,'Osztályterem',[3],4);
stock(5,'Fekete szemfesték',[3],6);
for(const id of [3,10,21,22,41,42,67,68,77,78,82,83])shop[id].price=3;
stock(0,'Öltöny',[5],22);
// A család kérése szerinti árak. A korábbi költés a mentésben marad, ezért a csillagegyenleg nem változik.
for(const [id,price] of [[46,3],[66,2],[12,3],[80,4],[86,4]])shop[id].price=price;
shop[86].name='Csíkos focimez';
// A kivezetett kincs azonosítója foglalt marad: a már megvett vagy felvett példány megmarad, újat nem lehet venni.
for(const id of [6,48,58,91,92,93,94,96])shop[id].retired=true;
function shopItems(group,p=null){
 return shop.filter(item=>item.group===group&&(!item.retired||p?.owned.includes(item.id))).sort((a,b)=>
  (b.id>=97)-(a.id>=97)||(b.price<=3)-(a.price<=3)||(group===2?b.id-a.id:0))
}
const meals=[
 {name:'Reggeli',action:'Reggelizem'},
 {name:'Ebéd',action:'Ebédelek'},
 {name:'Vacsora',action:'Vacsorázom'}
];
function clock(now=new Date(),schedule=defaultSchedule){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Budapest',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
 const minute=Number(parts.find(p=>p.type==='hour').value)*60+Number(parts.find(p=>p.type==='minute').value);
 const s=validSchedule(schedule)?schedule:defaultSchedule;
 const sleeping=s.sleepEnabled!==false&&minute>=s.sleep;
 return {day:today(now),late:sleeping,meal:s.sleepEnabled===false?(minute<s.breakfast||minute>=s.dinner?2:minute<s.lunch?0:1):minute<s.breakfast||sleeping?-1:minute<s.lunch?0:minute<s.dinner?1:2}
}
const foodById=Object.fromEntries(FOODS.map(f=>[f.id,f]));
const categories=[...new Set(FOODS.map(f=>f.group))];
// Megszűnt ételcsoport: a régi naplóképek és családi ételek érvényesek maradnak, de új választásnál nem jelenik meg.
const legacyGroups=['Házi receptek'];
const norm=s=>s.toLocaleLowerCase('hu').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const aliases={c440:'ubi',c593:'szamóca',c432:'répa',c507:'pari',c478:'krumpli',c487:'krumplipüré',c920:'hús csirke',c753:'tojás',c544:'banan',c149:'kenyér',c674:'joghurt'};
function catalog(o){
 const by=new Map(FOODS.map(f=>[f.id,f]));
 for(const f of o.custom)by.set(f.id,f);
 return [...by.values()]
}
function extract(o,id){return o.custom.find(x=>x.id===id)||foodById[id]}
function historicalFood(o,id){
 const f=extract(o,id);
 const name=id==='snack-icecream'?'Vaníliás jégkrém':id==='snack-cola'?'Coca-Cola Original':null;
 return f&&name&&f.src!=='family'?{...f,name}:f
}
function snapshot(f){
 const {id,name,k,pr,fv,unit,base,size,group}=f,ico=f.src==='family'?f.ico:id;
 return {id,name,k,pr,fv,ico,unit,base,size,group,src:'history',partial:!!f.recipe?.some(([id])=>foodById[id].pr==null)}
}
function editFood(o,f){
 for(const p of o.profiles)for(const e of p.entries)if(e.food===f.id&&!e.snapshot)e.snapshot=snapshot(historicalFood(o,f.id));
 o.custom=o.custom.filter(x=>x.id!==f.id);o.custom.push(f);
}
function selectFoods(o,query,group,sort,p,day=null,meal=null,except=''){
 const q=norm(query),freq=new Map(),latest=new Map();
 const used=day===null||meal===null?null:new Set(p.entries.filter(e=>e.day===day&&e.meal===meal&&e.id!==except).map(e=>e.food));
 // Az entries elején van a legfrissebb bevitel. Azonos sávban ez dönt.
 for(const e of p.entries){
  if(!e.approved)continue;
  const when=Number(e.day.replaceAll('-',''))*10+e.meal+1;
  freq.set(e.food,(freq.get(e.food)||0)+1);
  latest.set(e.food,Math.max(latest.get(e.food)||0,when))
 }
 const recency=new Map([...latest].sort((a,b)=>b[1]-a[1]).map(([id],i)=>[id,i]));
 const recent=f=>recency.get(f.id)??Infinity;
 const delta=(a,b)=>sort==='recent'?recent(a)-recent(b):sort==='gyakori'?(freq.get(b.id)||0)-(freq.get(a.id)||0):0;
 return catalog(o).filter(f=>!o.hidden.includes(f.id)&&(!foodById[f.id]?.replaced||f.src==='family')&&(!used||!used.has(f.id))&&(!group||group===f.group||group==='Saját'&&f.src==='family'||group==='@healthy'&&eligible(f)||group==='@other'&&!eligible(f))&&norm(f.name+' '+(aliases[f.id]||'')+' '+f.group).includes(q))
 .sort((a,b)=>delta(a,b)||(sort==='za'?-1:1)*a.name.localeCompare(b.name,'hu'));
}
function hasMealFood(p,id,day,meal,except=''){
 return p.entries.some(e=>e.id!==except&&e.food===id&&e.day===day&&e.meal===meal)
}
function profile(name,pet,icon,year=null,fur=0){
 return {name,pet,icon,year,fur,entries:[],learned:{rest:today(),brush:today()},owned:[],course:null,activity:'rest',activityPeriod:null,wear:kinds.map(()=>null),spent:0,seed:10,credit:[],creditStars:0,birthday:null}
}
function startState(){
 return {ver:3,rev:0,who:0,profiles:[profile('Én','Kapi','berry')],pin:null,requireApproval:true,soundEnabled:true,schedule:{...defaultSchedule},custom:[],hidden:[],virsliRestored:true,attempts:0,wait:0}
}
function migrate(old){
 const d=startState();d.who=old.who;d.pin=old.pin||null;
 const map={cucumber:'c440',apple:'c539',drop:'water',carrot:'c432',bread:'c149',egg:'c753',berry:'c593',yogurt:'c674',jar:'legacy'};
 const gifts=[40,32,1,16,34],giftNames=['ball','bow','apple','paint','flower'];
 d.profiles=old.profiles.map((prev,j)=>{
  let p=profile('Én','Kapi',j===0?'berry':'flower');p.seed=3;
  p.entries=prev.entries.map(e=>({...e,food:map[e.food]||'legacy',noReward:!['cucumber','apple','drop','carrot','berry'].includes(e.food),amount:null,mode:'base',meal:-1}));
  p.owned=gifts.slice(0,prev.best);p.learned={rest:today(),...prev.learned};
  let active=gifts[giftNames.indexOf(prev.show)];if(p.owned.includes(active))p.wear[shop[active].group]=active;
  return p
 });
 return d;
}
function upgrade(d){
 if(d.ver===3)return d;
 if(d.ver!==2)throw Error('Ismeretlen mentés');
 const v={...d,ver:3,requireApproval:d.requireApproval!==false,hidden:[],virsliRestored:true};delete v.showSausage;
 v.custom=d.custom.map(f=>({...f,ico:FOODS.find(item=>item.previousIcon===f.ico)?.id||'c1185'}));
 v.profiles=d.profiles.map(p=>({...p,course:null,activity:null,wear:[...p.wear,null,null,null],credit:p.credit.map(s=>s+'#0'),entries:p.entries.map(e=>({...e,meal:-1}))}));
 return v
}
const rewardKey=e=>e.day+'#'+Math.max(e.meal,0);
function mealStars(p,key){
 if(p.credit.includes(key))return 3;
 const paid=p.entries.filter(e=>rewardKey(e)===key);
 if(paid.some(e=>e.approved&&!e.noReward&&e.rewardStars===undefined))return 3;
 const byFood=new Map();
 for(const e of paid)if(Number.isInteger(e.rewardStars))byFood.set(e.food,Math.max(byFood.get(e.food)||0,e.rewardStars));
 return Math.min(3,[...byFood.values()].reduce((total,stars)=>total+stars,0))
}
function earnedStars(p){
 const keys=new Set([...p.credit,...p.entries.filter(e=>e.approved&&!e.noReward||e.rewardStars>0).map(rewardKey)]);
 return Math.max(0,p.creditStars||0)+Math.max(0,p.bonusStars||0)+[...keys].reduce((total,key)=>total+mealStars(p,key),0)
}
const starBalance=p=>Math.max(0,p.seed)+earnedStars(p)-Math.max(0,p.spent);
function stats(p,day,meal=0){
 const days=new Set(p.entries.filter(e=>e.approved&&!e.noReward&&e.day<=day).map(e=>e.day));
 const periods=new Set(p.entries.filter(e=>e.approved&&!e.noReward&&e.day===day&&e.meal>=0).map(e=>e.meal));
 const recorded=new Set(p.entries.filter(e=>e.day===day&&e.meal>=0).map(e=>e.meal));
 const awake=periods.has(meal);
 let cursor=days.has(day)?day:shift(day,-1),energy=0;
 while(days.has(cursor)){energy++;cursor=shift(cursor,-1)}
 const stars=Math.max(0,starBalance(p));
 const learned=Object.keys(p.learned).filter(k=>hobbies[k]?.need>0&&!hobbies[k].retired),lesson=learned.find(k=>p.learned[k]===day);
 return {day,meal,days,awake,periods,recorded,night:meal<0,energy:energy*3,streak:energy,stars,lesson,learned,pending:p.entries.filter(e=>!e.approved)};
}
function activeActivity(p,day,meal,now=Date.now()){
 if(meal<0||!p.activity||hobbies[p.activity]?.retired)return '';
 if(p.activity==='rest'&&!p.activityPeriod)return 'rest';
 const period=p.activityPeriod;
 return (p.activity==='brush'||period?.day===day&&period.meal===meal)&&Number.isSafeInteger(period?.until)&&period.until>now?p.activity:''
}
function activateActivity(p,id,day,meal,now=Date.now()){
 p.activity=id;p.activityPeriod={day,meal,until:now+(id==='brush'?3*60*1000:activityDuration)}
}
function progress(p,day){
 if(!p.course||hobbies[p.course.id]?.retired)return null;
 const h=hobbies[p.course.id],{days}=stats(p,day);
 let next=p.course.start,points=0;
 const qualifies=d=>days.has(d);
 while(next<=day&&qualifies(next)&&points<h.need){next=shift(next,1);points+=3}
 const bonusDays=Math.max(0,p.course.bonusDays||0);
 points=Math.min(h.need,points+bonusDays*3);
 return {h,points,next,bonusDays,broken:next<day&&points<h.need,done:points>=h.need}
}
function grantLessonBonus(p,day,meal){
 const c=progress(p,day);
 if(!c)return false;
 p.course.bonusDays=Math.min(c.bonusDays+3,c.h.need/3);
 advance(p,day,{day,meal});
 return true
}
function advance(p,day,period=null){
 const c=progress(p,day);
 if(!c||!c.done)return false;
 p.learned[c.h.id]=day;
 if(period)activateActivity(p,c.h.id,period.day,period.meal);
 else{p.activity=c.h.id;p.activityPeriod=null}
 p.course=null;
 return true
}
function startLesson(p,id,day,late=false,startedAt=Date.now()){
 if(!Object.hasOwn(hobbies,id)||hobbies[id].retired||!hobbies[id].need||p.learned[id])return false;
 if(p.course?.id===id&&!progress(p,day).broken)return false;
 const s=stats(p,day);
 p.course={id,start:s.lesson||(late&&!s.days.has(day))?shift(day,1):day,startedAt};
 return true
}
function approve(p,id,day=today(),period=null){
 const e=p.entries.find(x=>x.id===id);
 if(!e||e.approved)return false;
 if(e.rewardStars===undefined)e.rewardStars=e.noReward?0:1;
 e.approved=true;advance(p,day,period);return true;
}
function preserveSpent(p){
 const balance=starBalance(p);
 if(balance<0)p.creditStars=(p.creditStars||0)-balance;
}
function revise(p,id,changes){
 const e=p.entries.find(e=>e.id===id);if(!e)return false;
 if(changes&&hasMealFood(p,changes.food||e.food,e.day,e.meal,id))return false;
 const protect=e.approved&&!e.noReward;
 if(changes&&e.approved&&e.noReward&&changes.noReward===false)delete e.rewardStars;
 if(changes&&e.approved&&e.rewardStars===undefined)e.rewardStars=protect?3:0;
 if(!changes)p.entries=p.entries.filter(a=>a.id!==id);
 else Object.assign(e,changes,{approved:false});
 if(protect)preserveSpent(p);
 return true
}
function buy(p,id,day){
 const item=shop[id];
 if(!item||item.retired||p.owned.includes(id)||stats(p,day).stars<item.price)return false;
 p.spent+=item.price;p.owned.push(id);p.wear[item.group]=id;return true
}
function toggle(p,id){
 if(!p.owned.includes(id))return false;
 const group=shop[id].group;p.wear[group]=p.wear[group]===id?null:id;return true;
}
const qty=(e,f)=>e.amount==null?null:e.amount*(e.mode==='count'?f.size:1);
const kcal=(e,f)=>e.amount==null?null:qty(e,f)*f.k/100;
const unknownPlantFoods=new Set(['c1185','c1186','c1190','c1181','c1204','c1222','c1227','c1234','x-hotdog','x-burger','x-ketchup','x-veg-soup','x-chicken-soup','x-fruit-soup','bread-jam']);
const unknownPlant=f=>f.fv===0&&f.group==='Készételek'&&(unknownPlantFoods.has(f.id)||f.id.startsWith('u'));
function summary(entries,lookup){
 const a={n:0,missing:0,kcal:0,healthy:0,other:0,pr:0,trace:false,fv:0,fvMissing:0};
 for(const e of entries){
  if(!e.approved)continue;
  const f=e.snapshot||lookup(e.food);if(!f||e.amount==null){a.missing++;continue}
  const x=qty(e,f),k=kcal(e,f);a.n++;a.kcal+=k;a[e.noReward?'other':'healthy']+=k;a.fv+=x*f.fv;
  if(unknownPlant(f))a.fvMissing++;
  if(f.pr==null||f.partial||f.recipe?.some(([id])=>foodById[id]?.pr==null))a.trace=true;
  if(f.pr!=null)a.pr+=x*f.pr/100;
 }
 return a;
}
function ageAt(p,day){
 if(!p.year)return null;
 let age=Number(day.slice(0,4))-p.year;
 if(p.birthday&&day.slice(5)<p.birthday)age--;return age;
}
function reference(age){
 if(age==null||age<2||age>17)return null;
 const girls=[1047,1156,1241,1330,1428,1554,1698,1854,2006,2149,2276,2379,2449,2491,2503,2503];
 const boys=[1129,1252,1360,1467,1573,1692,1830,1978,2150,2341,2548,2770,2990,3178,3322,3410];
 const prot=[.97,.90,.86,.85,.89,.91,.92,.92,.91];
 return {fv:age<6?250:age<10?350:400,protein:prot[age-2]||null,girls:girls[age-2],boys:boys[age-2]};
}
const eligible=f=>f.reward??f.id!=='virsli';
