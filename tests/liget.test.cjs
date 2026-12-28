const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','dev',f),'utf8');
const lib=Function('const FOODS='+src('foods.json')+';\n'+['pin','rules','backup','icons','pixel','wardrobe','actor','foodart','feedback'].map(s=>src(s+'.js')).join('\n')+
 ';return {FOODS,foodById,mealStatus,rewardInfo,narration,previewState,actionPicture,icon,icons,shop,hobbyRows,profile,startState,norm,selectFoods,hasMealFood,stats,approve,clock,progress,startLesson,advance,buy,toggle,revise,ageAt,reference,qty,kcal,summary,shift,today,validFamily,migrate,verifier,sameCheck,makeKey,exportFamily,importFamily,foodArt,editFood,extract,snapshot,upgrade,artCode,actor,itemArt}')();
const {FOODS,foodById,profile,startState,selectFoods,stats,approve,clock,progress,startLesson,advance,buy,toggle,revise,ageAt,reference,qty,kcal,summary,shift,today}=lib;
const D='2026-12-28',p0=()=>profile('Minta','Málna','cloud',2022);
const withSecondProfile=()=>{const d=startState();d.profiles.push(profile('Második','Kapi','flower'));return d};
const e=(n=0,c='c544',amount=1,approved=true)=>({id:'s'+n,day:shift(D,-n),meal:0,food:c,amount,mode:'count',noReward:c==='water'||c==='virsli',approved,createdAt:100});
function series(n){let p=p0();for(let i=0;i<n;i++)p.entries.push(e(i));return p}
test('Budapest, éjfél, szökőnap, óraátállítás',()=>{
 assert.equal(today(new Date('2026-12-27T23:10:00Z')),D);
 assert.equal(shift('2024-03-01',-1),'2024-02-29');assert.equal(shift('2026-03-29',1),'2026-03-30');
 assert.equal(today(new Date('2026-07-02T22:04:00Z')),'2026-07-03');
});
test('Nincs profilok közti átjárás',()=>{
 const d=withSecondProfile(),[p,q]=d.profiles;p.entries.push(e());p.owned.push(0);assert.equal(stats(q,D).stars,10);assert.deepEqual(q.owned,[]);assert.ok(lib.validFamily(d));
});
test('Csak jóváhagyás után jár csillag, az új jutalom ételenként egy',()=>{
 const p=p0();p.entries=[e(0,'water'),e(0,'virsli'),e(0,'c544',1,false)].map((a,i)=>({...a,id:'e'+i}));
 assert.deepEqual([stats(p,D).energy,stats(p,D).stars],[0,10]);assert.equal(approve(p,'e2'),true);assert.equal(approve(p,'e2'),false);
 assert.deepEqual([stats(p,D).energy,stats(p,D).stars],[3,11]);
 p.entries.push({...e(0,'c539',2,false),id:'e3'});assert.equal(approve(p,'e3'),true);assert.equal(stats(p,D).stars,12);
 const legacy=p0();legacy.entries=[e(0,'c539')];assert.equal(stats(legacy,D).stars,13)
});
test('Folytonosság a tegnapi napig, majd újrakezdés',()=>{
 const p=series(4);const t=stats(p,shift(D,1));assert.equal(t.energy,12);assert.equal(t.awake,false);assert.equal(advance(p,D),false);
 assert.equal(stats(p,shift(D,2)).energy,0);
 p.entries.splice(1,1);assert.equal(stats(p,D).energy,3);p.entries.push(e(1));assert.equal(stats(p,D).energy,12)
});
test('Mind a 22 hobbi csak a megfelelő számú napon tanulható meg',()=>{
 assert.equal(lib.hobbyRows.length,22);
 for(const [id,,need] of lib.hobbyRows){
  const n=need/3,p=series(n),before=stats(p,D).stars;assert.equal(advance(p,D),false);
  assert.ok(startLesson(p,id,shift(D,1-n),false,0));assert.equal(advance(p,shift(D,-1)),false);
  assert.equal(advance(p,D),true);assert.equal(startLesson(p,id,D),false);assert.equal(p.activity,id);
  assert.equal(stats(p,D).stars,before);assert.ok(stats(p,shift(D,6)).learned.includes(id))
 }
});
test('Az új tanulás 0-ról indul, a kiválasztása után rögzített mai étel már beleszámít',()=>{
 const p=p0();p.entries=[{...e(),id:'before',createdAt:100}];
 assert.ok(startLesson(p,'guitar',D,false,101));assert.equal(progress(p,D).points,0);
 p.entries.push({...e(0,'c539',1,false),id:'after',createdAt:102});
 assert.equal(approve(p,'after',D),true);assert.equal(progress(p,D).points,3)
});
test('Vásárlás, kategóriánként egy tárgy, ismételt költés kizárva',()=>{
 assert.equal(new Set(lib.shop.map(i=>i.name)).size,86);
 for(let c=0;c<3;c++)assert.equal(lib.shop.filter(it=>it.group===c).length,[20,20,26][c]);
 const p=p0();assert.equal(buy(p,61,D),false);for(let id of [0,20,40])assert.ok(buy(p,id,D));
 assert.equal(buy(p,0,D),false);assert.equal(stats(p,D).stars,7);assert.deepEqual(p.wear.slice(0,3),[0,20,40]);
 p.entries.push(e());assert.ok(buy(p,1,D));assert.deepEqual(p.wear.slice(0,3),[1,20,40]);
 assert.ok(toggle(p,1));assert.ok(toggle(p,0));assert.equal(toggle(p,9),false);assert.deepEqual(p.wear.slice(0,3),[0,20,40])
});
test('Javítás vagy törlés után nincs dupla vagy negatív csillag',()=>{
 const p=series(2);p.seed=3;for(let id of [11,31,51])assert.ok(buy(p,id,D));assert.equal(stats(p,D).stars,0);
 revise(p,'s1',{amount:2});assert.equal(stats(p,D).stars,0);assert.equal(stats(p,D).energy,3);
 approve(p,'s1');assert.equal(stats(p,D).stars,0);assert.equal(stats(p,D).energy,6);
 const q=series(3);q.seed=3;buy(q,17,D);buy(q,25,D);revise(q,'s2',null);assert.equal(stats(q,D).stars,2);assert.deepEqual(q.credit,[])
});
test('Adagonkénti és napi becslés, hiányos és függő adatok',()=>{
 const a=e(0,'c544',2),b=e(0,'c539',0.5,false);
 assert.equal(qty(a,foodById.c544),236);assert.equal(Math.round(kcal(a,foodById.c544)),210);
 const t=summary([a,b,{...e(),amount:null}],id=>foodById[id]);assert.equal(t.n,1);assert.equal(t.missing,1);assert.equal(t.fv,236);assert.equal(Math.round(t.kcal),210);
 assert.equal(kcal({...a,mode:'base',amount:100},foodById.turo),142);
 assert.ok(summary([e(0,'r135')],id=>foodById[id]).trace)
});
test('Egyedi ételek, név és mérték, 111 forrásadag és 23 mintarecept',()=>{
 assert.equal(FOODS.length,137);for(let field of ['id','name'])assert.equal(new Set(FOODS.map(f=>f[field])).size,FOODS.length);
 assert.equal(FOODS.filter(f=>f.src==='ca').length,111);assert.equal(FOODS.filter(f=>f.src==='r').length,23);
 for(let f of FOODS){
  assert.ok(f.size>0&&f.ico&&f.k>=0&&f.fv>=0&&f.fv<=1&&['g','ml'].includes(f.base),f.id);
  if(f.ref)assert.ok(Math.abs(f.k-f.ref[1]*100/f.ref[0])<0.0051,f.id);
  if(!f.recipe)continue;
  assert.equal(f.recipe.reduce((s,[id,n])=>s+n,0),100);
  for(const key of ['k','pr','fv'])assert.ok(Math.abs(f[key]-f.recipe.reduce((s,[id,n])=>s+n*foodById[id][key]/100,0))<.0051,f.id+' '+key)
 }
});
test('Ékezetfüggetlen keresés, szűrés, gyakoriság és szülői étel',()=>{
 let d=startState(),p=d.profiles[0],find=(q,g='',s='az')=>selectFoods(d,q,g,s,p);
 assert.equal(find('').length,136);assert.equal(find('banan','Gyümölcs')[0].name,'Banán');assert.equal(find('fozelek').length,8);
 assert.equal(find('virsli').length,0);d.hidden=[];assert.equal(find('virsli').length,1);
 assert.equal(find('nutella').length,0);assert.equal(find('','','za')[0],find('').at(-1));
 p.entries.push(e());assert.equal(find('','','gyakori')[0].id,'c544');
 d.custom.push({...foodById.c544,id:'u5',name:'Teszt',src:'family',reward:true});assert.equal(find('','Saját')[0].name,'Teszt')
});
test('Egy étel étkezésenként egyszer vehető fel, más étkezésben újra választható',()=>{
 const d=startState(),p=d.profiles[0];
 p.entries=[{...e(0,'c539',1,false),id:'fruit',meal:1},{...e(0,'c544',1,false),id:'banana',meal:1}];
 const lunch=selectFoods(d,'','','az',p,D,1),breakfast=selectFoods(d,'','','az',p,D,0);
 assert.ok(!lunch.some(f=>f.id==='c539'||f.id==='c544'));
 assert.ok(breakfast.some(f=>f.id==='c539'));assert.ok(breakfast.some(f=>f.id==='c544'));
 assert.equal(lib.hasMealFood(p,'c539',D,1),true);assert.equal(lib.hasMealFood(p,'c539',shift(D,-1),1),false);
 assert.equal(revise(p,'banana',{food:'c539'}),false);assert.equal(p.entries[1].food,'c544')
});
test('Születésnap és korosztályi határok',()=>{
 const p=p0();p.birthday='12-29';assert.equal(ageAt(p,D),3);assert.equal(ageAt(p,shift(D,1)),4);p.birthday=null;assert.equal(ageAt(p,D),4);
 assert.equal(reference(4).fv,250);assert.equal(reference(7).fv,350);assert.equal(reference(10).fv,400);
 assert.equal(reference(4).protein,.86);assert.equal(reference(7).girls,1554);assert.equal(reference(1),null);assert.equal(reference(null),null)
});
test('Ovis jelek és tárgyak különböző rajzai, mind a 22 jelenet ténylegesen változik',()=>{
 assert.equal(new Set(lib.icons.map(i=>lib.icon(i))).size,16);
 function record(draw){const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(...b){a.push(b)},rotate(...b){a.push(b)},setTransform(...b){a.push(b)},scale(...b){a.push(b)}};draw(ctx);return JSON.stringify(a)}
 const arts=lib.shop.filter(it=>it.group!==4).map(it=>record(ctx=>lib.itemArt({getContext:()=>ctx},it.id)));assert.equal(new Set(arts).size,82);
 const frame=(id,t)=>record(ctx=>lib.actor(ctx,p0(),'happy',id,t));
 const scenes=lib.hobbyRows.map(([id])=>{let a=frame(id,1);assert.notEqual(a,frame(id,1.42),id);return a});
 assert.equal(new Set(scenes).size,22)
});
test('Korábbi napló átvétele kitalált mennyiség nélkül',()=>{
 const d=lib.migrate({who:0,profiles:[{entries:[{...e(),food:'cucumber'}],best:1,show:'ball',learned:{ball:D}},{entries:[],best:0,show:'',learned:{}}]});
 assert.ok(lib.validFamily(d));assert.equal(d.profiles[0].wear[2],40);assert.equal(d.profiles[0].entries[0].amount,null);assert.equal(d.profiles[0].learned.ball,D)
});
test('Szülői ellenőrzés a próbakód és eltérő kód esetén',async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),sample=String(1000+Math.floor(Math.random()*8000));
 const a=await lib.verifier(sample,salt);
 assert.ok(lib.sameCheck(await lib.verifier(sample,salt),a));assert.equal(lib.sameCheck(await lib.verifier('9999',salt),a),false)
});
test('Mentés-visszaállítás, helyi PIN nélkül, hibás kulcs és sérült fájl elutasítása',async()=>{
 const d=startState();d.profiles[0]=series(5);startLesson(d.profiles[0],'ski',shift(D,-4));advance(d.profiles[0],D);buy(d.profiles[0],1,D);
 const code=lib.makeKey(),bytes=await lib.exportFamily(d,code),r=await lib.importFamily(bytes,code);
 assert.deepEqual(r.profiles,d.profiles);assert.ok(!('pin' in r));await assert.rejects(lib.importFamily(bytes,lib.makeKey()));
 bytes[40]^=1;await assert.rejects(lib.importFamily(bytes,code));d.profiles[0].wear[0]=51;assert.equal(lib.validFamily(d),false)
});
test('Régi v3 mentésnél a PIN-jóváhagyás alapértelmezésben bekapcsolva marad',async()=>{
 const d=startState();delete d.requireApproval;assert.ok(lib.validFamily(d));
 const key=lib.makeKey(),restored=await lib.importFamily(await lib.exportFamily(d,key),key);
 assert.equal(restored.requireApproval,true)
});
test('A három étkezés minden időhatára télen és nyáron budapesti idő szerint',()=>{
 for(const [month,offset] of [['12','+01:00'],['07','+02:00']]){
  for(const [time,index] of Object.entries({'00:00':-1,'06:59':-1,'07:00':0,'10:59':0,'11:00':1,'15:59':1,'16:00':2,'20:59':2,'21:00':-1,'23:59':-1})){
   const d=clock(new Date('2026-'+month+'-01T'+time+':00'+offset));
   assert.equal(d.meal,index,time);assert.equal(d.late,time>='21:00')
  }
 }
});
test('Étkezésenként legfeljebb 3 új csillag, naponta 9, éjjel Kapi alszik',()=>{
 const p=p0(),foods=['c539','c544','c440'];
 for(let i=0;i<3;i++){
  assert.equal(stats(p,D,i).awake,false);
  for(let n=0;n<3;n++){const id='meal'+i+n;p.entries.push({...e(0,foods[n],1,false),meal:i,id});assert.ok(approve(p,id,D))}
  const s=stats(p,D,i);assert.ok(s.awake);assert.equal(s.stars,10+3*(i+1));assert.equal(s.energy,3)
 }
 p.entries.push({...e(0,'c471',1,false),meal:0,id:'over-cap'});assert.ok(approve(p,'over-cap',D));assert.equal(stats(p,D).stars,19);
 assert.ok(lib.hasMealFood(p,'c539',D,0));assert.equal(lib.hasMealFood(p,'c539',shift(D,1),1),false);
 assert.equal(stats(p,D,-1).awake,false);assert.equal(stats(p,D,-1).night,true);
 assert.equal(stats(p,shift(D,1),0).awake,false)
});
test('Gitározás 9 energiával és 3 külön napon, a korábbi sorozattól függetlenül',()=>{
 const p=series(6);assert.ok(startLesson(p,'guitar',D,false,0));assert.equal(progress(p,D).points,3);
 for(let i=1;i<=2;i++){const day=shift(D,i);p.entries.push(e(-i,'c544',1,false));assert.ok(approve(p,'s-'+i,day));if(i===1)assert.equal(progress(p,day).points,6)}
 assert.equal(p.learned.guitar,shift(D,2));assert.equal(p.course,null);assert.equal(p.activity,'guitar');
 startLesson(p,'garden',shift(D,2));assert.equal(progress(p,shift(D,2)).points,0)
});
test('Kimaradt nap után két lehetőség, a megtanult tevékenység megmarad',()=>{
 const p=series(1);p.learned.ball=shift(D,-1);startLesson(p,'guitar',D);
 const d=shift(D,2);assert.ok(progress(p,d).broken);assert.ok(startLesson(p,'guitar',d));assert.equal(progress(p,d).points,0);
 assert.ok(startLesson(p,'piano',d));assert.equal(progress(p,d).h.id,'piano');assert.ok(p.learned.ball)
});
test('Este 9 után indított tanulásnál étkezés hiányában a következő nap az első',()=>{
 const p=p0();startLesson(p,'piano',D,true);assert.equal(p.course.start,shift(D,1));assert.equal(progress(p,shift(D,1)).broken,false);
});
test('Késői jóváhagyás az eredeti étkezéshez tartozik',()=>{
 const p=p0();p.entries.push(e(0,'c539',1,false));approve(p,'s0',D);
 assert.equal(stats(p,D,1).awake,false);assert.equal(stats(p,D,0).awake,true);assert.equal(stats(p,D,2).stars,11)
});
test('A gyári adat módosítása és törlése nem változtatja meg a történeti tápértéket',()=>{
 const d=withSecondProfile(),[p,q]=d.profiles;p.entries=[e()];q.entries=[e()];
 const old=lib.extract(d,'c544'),x={...lib.snapshot(old),name:'Saját banán',k:99,src:'family',reward:true};
 lib.editFood(d,x);
 assert.equal(lib.extract(d,x.id).k,99);assert.equal(lib.extract(d,x.id).name,'Saját banán');
 for(const a of [p,q])assert.equal(Math.round(summary(a.entries,id=>lib.extract(d,id)).kcal),105);
 d.hidden.push(x.id);assert.equal(selectFoods(d,'Saját banán','','az',p).length,0);d.hidden.pop();assert.equal(selectFoods(d,'Saját banán','','az',q).length,1);assert.ok(lib.validFamily(d))
});
test('Saját étel és napló egymástól független, menthető másolata',async()=>{
 const d=startState(),p=d.profiles[0],x={...lib.snapshot(foodById.c539),id:'u3',src:'family',reward:true,name:'Minta alma'};
 lib.editFood(d,x);p.entries=[{...e(),food:x.id,snapshot:lib.snapshot(x)}];
 lib.editFood(d,{...x,k:45});assert.equal(p.entries[0].snapshot.k,x.k);assert.ok(lib.validFamily(d));
 const key=lib.makeKey();assert.deepEqual((await lib.importFamily(await lib.exportFamily(d,key),key)).custom,d.custom);
});
test('V2 állás, ovis jel, korábbi saját étel, tárgy, csillag és megtanult hobbi átvétele',()=>{
 const d=startState(),p=series(3);p.seed=3;p.wear=[1,21,null];p.owned=[1,21];p.learned={ball:D};
 d.profiles=[p];d.custom=[{...lib.snapshot(foodById.c544),ico:'banana',id:'u44',src:'family',reward:true}];d.ver=2;d.showSausage=false;
 const v=lib.upgrade(d);assert.ok(lib.validFamily(v));assert.equal(v.profiles[0].wear.length,6);assert.equal(v.custom[0].ico,'c544');
 assert.equal(stats(v.profiles[0],D).stars,12);assert.ok(v.profiles[0].learned.ball);assert.equal(v.profiles[0].entries[0].meal,-1)
});
test('Mind a 137 ételhez betölthető, különböző rajz, három paprikaszín',()=>{
 const colors=new Map(),draws=[];
 for(const f of FOODS){
  let a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},clearRect(){},save(){},restore(){},translate(...b){a.push(b)}};
  assert.equal(lib.artCode(f),f.id);lib.foodArt(ctx,f.id);assert.ok(a.length);draws.push(JSON.stringify(a));colors.set(f.id,a.map(t=>t[0]))
 }
 assert.equal(new Set(draws).size,137);
 assert.ok(colors.get('c471').includes('#ff4747'));assert.ok(colors.get('c469').includes('#44b947'));assert.ok(colors.get('c474').includes('#ffcc40'))
});
test('Hat felszerelési hely és a spórolást igénylő hat kiskedvenc',()=>{
 const p=series(30),d=startState();d.profiles=[p];for(let id of [1,22,60,66,79,85])assert.ok(buy(p,id,D));
 assert.deepEqual(p.wear,[1,22,60,66,79,85]);assert.ok(lib.validFamily(d));
 const pets=lib.shop.filter(i=>i.group===2&&i.i>=20);assert.equal(pets.length,6);assert.ok(pets.every(i=>i.price>=10));
 assert.ok(toggle(p,85));assert.equal(p.wear[5],null);assert.equal(p.wear[4],79);
});
test('Új játékos 10 csillaggal indul, régi 3.0-s és 1.0-s állás kezdőkerete érintetlen marad',()=>{
 const d=startState(),fresh=p0();
 assert.equal(d.profiles.length,1);assert.equal(d.profiles[0].name,'Én');assert.equal(d.profiles[0].pet,'Kapi');assert.equal(d.requireApproval,true);
 assert.equal(stats(fresh,D).stars,10);
 assert.equal(stats(d.profiles[0],D).stars,10);assert.equal(d.profiles[0].wear[4],null);
 assert.ok(buy(fresh,60,D));assert.equal(stats(fresh,D).stars,0);
 const old=startState();old.profiles[0].name='Mentett';old.profiles[0].pet='Pihe';old.profiles[0].seed=3;
 const oldLoaded=lib.upgrade(old);assert.equal(oldLoaded.profiles[0].name,'Mentett');assert.equal(oldLoaded.profiles[0].pet,'Pihe');
 assert.equal(stats(oldLoaded.profiles[0],D).stars,3);
 const v1=lib.migrate({who:0,profiles:[{entries:[],best:0,learned:{}},{entries:[],best:0,learned:{}}]});
 assert.equal(v1.profiles.length,2);assert.equal(v1.profiles[0].name,'Én');assert.equal(v1.profiles[1].name,'Én');
 assert.equal(stats(v1.profiles[0],D).stars,3)
});
test('Étkezéssáv éjfél előtt és után, nappal függő és jóváhagyott étellel',()=>{
 const p=p0();const strip=(i,late=false)=>[0,1,2].map(n=>lib.mealStatus(stats(p,D,i),n,i,late));
 assert.deepEqual(strip(-1),['future','future','future']);
 assert.deepEqual(strip(0),['waiting','future','future']);
 p.entries.push(e(0,'water'),e(0,'c544',2,false));
 assert.deepEqual(strip(1),['fed','waiting','future']);
 p.entries[1].approved=true;
 assert.deepEqual(strip(1),['fed','waiting','future']);
 assert.deepEqual(strip(-1,true),['fed','waiting','waiting']);
 assert.deepEqual(strip(-1,false),['future','future','future'])
});
test('Az étkezés kiszürkített csillaga azonos a jutalomkönyvvel',()=>{
 const p=p0();p.entries=[e(0,'c539',1,false),{...e(),id:'e3',approved:false}];
 let r=lib.rewardInfo(p,D,0);assert.equal(r.earned,false);assert.equal(r.pending,true);
 approve(p,'s0',D);r=lib.rewardInfo(p,D,0);
 assert.equal(r.earned,true);assert.equal(r.awarded,1);assert.equal(r.remaining,2);
 approve(p,'e3',D);assert.equal(stats(p,D).stars,12);
 assert.equal(lib.rewardInfo(p,D,1).earned,false);
 p.credit.push(D+'#2');assert.equal(lib.rewardInfo(p,D,2).earned,true)
});
test('Ételrendezés a saját jóváhagyott napló szerint, a későbbi étkezés előrébb kerül',()=>{
 const d=withSecondProfile(),[p,sibling]=d.profiles;
 p.entries=[{...e(0,'c440'),meal:1},{...e(0,'c471'),meal:1},{...e(0,'c544'),meal:0},e(1,'c544'),e(2,'c544'),{...e(0,'c539'),meal:2,approved:false}];
 sibling.entries=[e(0,'c539')];
 const ids=(sort,who=p)=>selectFoods(d,'','',sort,who).map(f=>f.id);
 assert.deepEqual(ids('recent').slice(0,3),['c440','c471','c544']);
 assert.equal(ids('gyakori')[0],'c544');assert.equal(ids('recent',sibling)[0],'c539');
 assert.equal(ids('gyakori',sibling)[0],'c539');
 const names=ids('az').map(id=>foodById[id].name);
 assert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b,'hu')));
 d.hidden.push('c440');assert.equal(ids('recent')[0],'c471')
});
test('Felolvasás névvel, hangulattal, aktuális tanulással és hátralévő napokkal',()=>{
 const p=series(2);startLesson(p,'guitar',shift(D,-1),false,0);
 for(const [meal,word] of [[0,'boldog'],[1,'éhes'],[-1,'alszik']]){
  const copy=lib.narration(p,stats(p,D,meal),progress(p,D));
  for(const wordOrName of [p.name,p.pet,word,'Gitározás','3 egészséges napból 2','Még 1 egymást követő egészséges nap'])assert.ok(copy.includes(wordOrName),copy);
  assert.ok(copy.endsWith('Egyél valami egészségeset ma is!'))
 }
 assert.match(lib.narration(p,stats(p,D),null),/választhatsz/)
});
test('A 22 tanulási bemutató éjszaka és éhesen is a választott mozdulatot mutatja',()=>{
 for(const [id] of lib.hobbyRows)for(const night of [true,false]){
  const demo=lib.previewState(night,false,false,id,true);
  assert.deepEqual(demo,{night:false,mood:'happy',activity:id});
  if(night)assert.deepEqual(lib.previewState(night,true,true,id,false),{night:true,mood:'sleep',activity:''})
 }
});
test('A fő műveletek pixelikonjai megjelennek, külön jelzi a visszalépést és a törlést',()=>{
 const keys=['more','deleteProfile','guide','backup','next','prev','restart','begin','addProfile','custom','back','mode:base',...Array.from({length:6},(_,i)=>'category:'+i)];
 for(const key of keys)assert.match(lib.actionPicture(key,'Minta'),/<path fill/);
 assert.equal(lib.actionPicture('close','Vissza a kincsekhez'),lib.icon('back',23));
 assert.notEqual(lib.actionPicture('close','Vissza'),lib.actionPicture('remove','Törlés'));
 assert.equal(lib.actionPicture('menu',lib.icon('basket')+'Reggelizem'),'')
});
test('Kiadási sablon és első indítás, nincs állandó migrációs sáv vagy régi előnézeti felirat',()=>{
 assert.doesNotMatch(src('index.tpl'),/id="warning"/);
 assert.doesNotMatch(src('app.js'),/Átvettük a korábbi|Így nézek ki/);
 assert.match(src('app.js'),/Tavacska/);
 assert.match(src('events.js'),/firstVisit\(\)/);
 assert.match(src('guide.js'),/localStorage.getItem\(ONBOARD\)/);
 assert.match(src('guide.js'),/setTimeout\(dismissNotice,ms\)/);
 assert.match(src('journey.js'),/preview\(p,true,id\)/);
 assert.match(src('parent.js'),/Jelem/);assert.match(src('parent.js'),/name="year"/);
 assert.doesNotMatch(src('parent.js'),/name="month"|name="date"|Ovis jel/);
 assert.match(src('parent.js'),/resetStep2/);assert.match(src('parent.js'),/ONBOARD/);assert.match(src('diary.js'),/Tényleg megettem!/);
 assert.match(src('guide.js'),/Mai tanulás/);assert.doesNotMatch(src('guide.js'),/Mai kaland|Gitározás 9 energia/)
 assert.doesNotMatch(src('journey.js'),/Már kaptál 3 csillagot/)
});
