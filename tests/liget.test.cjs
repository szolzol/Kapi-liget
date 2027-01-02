const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const vm=require('node:vm'),pwaIcon=require('../dev/pwa-icon.cjs');
const src=f=>fs.readFileSync(path.join(__dirname,'..','dev',f),'utf8');
const lib=Function('const FOODS='+src('foods.json')+';\n'+['pin','rules','backup','storage','icons','pixel','wardrobe','actor','foodart','feedback','journey'].map(s=>src(s+'.js')).join('\n')+
 ';return {localGameStore,FOODS,kinds,foodById,eligible,mealStatus,rewardInfo,narration,previewState,actionPicture,icon,icons,shop,shopItems,hobbyRows,hobbies,profile,startState,norm,selectFoods,hasMealFood,stats,approve,clock,progress,startLesson,advance,grantLessonBonus,activeActivity,activateActivity,activityDuration,buy,toggle,revise,ageAt,reference,qty,kcal,summary,shift,today,validFamily,migrate,verifier,sameCheck,exportLocalStorage,importLocalStorage,restoreLocalStorage,isLegacyBackup,importLegacyFamily,legacyStorage,defaultSchedule,validSchedule,scheduleOf,soundAllowed,foodArt,editFood,extract,historicalFood,snapshot,upgrade,artCode,actor,extraMove,itemArt,setScene,categories,legacyGroups,thinkState,thinkFoods,validateAndRepairFamily,furs,furTitles,coats,furWait}')();
const {FOODS,foodById,profile,startState,selectFoods,stats,approve,clock,progress,startLesson,advance,buy,toggle,revise,ageAt,reference,qty,kcal,summary,shift,today}=lib;
const adminCatalog=require('../dev/admin-catalog.cjs')();
const admin=Function('ADMIN_CATALOG','FOODS',src('admin-model.js')+';return {adminIssueBlocks,adminBlock,adminSubmission,adminUnsent,validAdminSent,adminStatusOf,validAdminStatus,adminStates,adminKinds,adminStorage,adminChanges,adminLines,adminText,adminIssueUrl,adminSearch,parseAdminField,validAdminRequest}')(adminCatalog,JSON.parse(src('foods.json')));
test('A játék és az admin buildje a csomag kiadási verzióját jelzi',()=>{
 const version=require('../package.json').version;
 assert.match(version,/^\d+\.\d+\.\d+$/);
 for(const file of ['index.html','admin/index.html']){
  const html=fs.readFileSync(path.join(__dirname,'..','docs',file),'utf8');
  assert.ok(html.includes(`<meta name="application-version" content="${version}">`),file);
 }
});
test('Az admin ismeri a teljes gyári ételsémát, és a játék szerinti alapértékeket mutatja',()=>{
 const food=admin.adminKinds.food;
 assert.deepEqual(new Set(['id',...food.fields.map(([key])=>key)]),new Set(FOODS.flatMap(Object.keys)));
 for(const item of FOODS)assert.equal(food.value(item,'reward'),lib.eligible(item));
 assert.equal(admin.adminSearch(' Őrölt KÖLES '),'orolt koles');
 const field=key=>food.fields.find(f=>f[0]===key);
 assert.equal(admin.parseAdminField(field('pr'),'0'),0);
 assert.equal(admin.parseAdminField(field('pr'),'0,5'),0.5);
 assert.equal(admin.parseAdminField(field('pr'),''),null);
 assert.equal(admin.parseAdminField(field('pr'),'',{adding:true}),undefined);
 assert.throws(()=>admin.parseAdminField(field('fv'),'1,01'));
 assert.throws(()=>admin.parseAdminField(field('url'),'javascript:alert(1)'));
 assert.deepEqual(admin.parseAdminField(field('recipe'),'[["c440",100]]'),[['c440',100]]);
 assert.throws(()=>admin.parseAdminField(field('recipe'),'[["c440",-10]]'));
});
test('Az admin kérés megőrzi az eredeti adatot, a GitHub-link kódolt és korlátozott',()=>{
 const before=FOODS[0],after={...before,name:'Új & más # név',pr:0};
 const request={kind:'food',action:'edit',before,after,note:'Első sor\n@valaki'};
 assert.deepEqual(admin.adminChanges(request).map(c=>[c.key,c.before,c.after]),[['name',before.name,after.name],['pr',null,0]]);
 const url=new URL(admin.adminIssueUrl([request]));
 assert.equal(url.origin+url.pathname,'https://github.com/szolzol/Kapi-liget/issues/new');
 assert.equal(url.searchParams.get('title'),'Étel · Módosítás: Új & más # név');
 assert.match(url.searchParams.get('body'),/Uborka → Új & más # név/);
 assert.match(url.searchParams.get('body'),/\n    @valaki/);
 assert.equal(new URL(admin.adminIssueUrl([request,request])).searchParams.get('title'),'Kapi-liget javaslatok (2)');
 assert.equal(admin.adminIssueUrl([{...request,note:'ő'.repeat(2000)}]),null);
 assert.equal(admin.adminIssueUrl(Array(40).fill(request)),null);
 assert.ok(Object.values(admin.adminStorage).every(key=>!key.startsWith('kapiliget.')));
});
test('Az étel kategóriája nem kötelező, a meglévő kategóriákból választható, a régi szabad szöveg megmarad',()=>{
 const field=admin.adminKinds.food.fields.find(f=>f[0]==='group');
 assert.equal(field[3],false);
 assert.deepEqual(field[4].options.map(([value])=>value),[...new Set(FOODS.map(f=>f.group))].sort((a,b)=>a.localeCompare(b,'hu')));
 assert.equal(admin.parseAdminField(field,'',{adding:true}),null);
 assert.equal(admin.parseAdminField(field,'Zöldség',{adding:true}),'Zöldség');
 assert.throws(()=>admin.parseAdminField(field,'Kitalált',{adding:true}));
 assert.equal(admin.parseAdminField(field,'Tesztkategória',{adding:true,keep:'Tesztkategória'}),'Tesztkategória');
 const added={id:'n1',kind:'food',action:'add',before:null,after:{name:'Cékla',group:null},note:''};
 assert.ok(admin.validAdminRequest(added));
 assert.match(admin.adminText([added]),/Étel · Felvétel: Cékla\n    Név: Cékla\n    Kategória: Nincs megadva/);
 const legacy={...added,after:{name:'Régi',group:'Tesztkategória'}};
 assert.ok(admin.validAdminRequest(legacy));
 assert.match(admin.adminText([legacy]),/Kategória: Tesztkategória/);
 const before=FOODS[0],moved={id:'n2',kind:'food',action:'edit',before,after:{...before,group:'Gyümölcs'},note:''};
 assert.deepEqual(admin.adminLines(moved),[{label:'Kategória',text:before.group+' → Gyümölcs'}])
});
test('Az admin kincs- és tanuláslistája a játék valódi katalógusából készül',()=>{
 assert.deepEqual(adminCatalog.kinds,[...lib.kinds]);
 assert.deepEqual(adminCatalog.treasures,lib.shop.map(({id,name,group,price,retired})=>({id,name,group,price,...(retired?{retired}:{})})));
 const activities=Object.fromEntries(adminCatalog.activities.map(a=>[a.id,a]));
 assert.deepEqual(Object.keys(activities).sort(),Object.keys(lib.hobbies).sort());
 for(const h of Object.values(lib.hobbies)){
  assert.equal(activities[h.id].days*3,h.need);
  assert.equal(activities[h.id].name,h.name);
  assert.equal(activities[h.id].retired===true,h.retired===true)
 }
});
test('Kincs-, tanulási és általános kérés a játék egységével, régi ételpiszkozat is érvényes marad',()=>{
 const field=(kind,key)=>admin.adminKinds[kind].fields.find(f=>f[0]===key);
 const before=adminCatalog.treasures.find(t=>t.id===3);
 const treasure={id:'t1',kind:'treasure',action:'edit',before,after:{...before,group:3,price:12,anim:'Pörögjön a napernyő'},note:''};
 assert.deepEqual(admin.adminLines(treasure).map(l=>l.text),['Ruhák → Sapkák','3 csillag → 12 csillag','A jelenlegi játékbeli rajz → Pörögjön a napernyő']);
 assert.equal(admin.parseAdminField(field('treasure','group'),'3'),3);
 assert.throws(()=>admin.parseAdminField(field('treasure','group'),'9'));
 assert.throws(()=>admin.parseAdminField(field('treasure','price'),'0'));
 assert.throws(()=>admin.parseAdminField(field('treasure','price'),'2,5'));
 assert.equal(admin.parseAdminField(field('activity','days'),'0'),0);
 assert.equal(admin.parseAdminField(field('activity','anim'),''),undefined);
 const swim=adminCatalog.activities.find(a=>a.id==='swim');
 const unchanged={id:'a0',kind:'activity',action:'edit',before:swim,after:{...swim},note:''};
 assert.deepEqual(admin.adminChanges(unchanged),[]);
 const activity={...unchanged,after:{...swim,days:2}};
 assert.deepEqual(admin.adminLines(activity),[{label:'Megtanulásához szükséges napok',text:'4 nap → 2 nap'}]);
 const removal={id:'a1',kind:'activity',action:'remove',before:swim,after:null,note:'Túl nehéz'};
 assert.match(admin.adminText([removal]),/Tanulás · Törlés: Úszás\n    Azonosító: swim\n/);
 const added={id:'a2',kind:'activity',action:'add',before:null,after:{name:'Sárkányeregetés',days:3,anim:'A sárkány cikázzon'},note:''};
 assert.match(admin.adminText([added]),/Tanulás · Felvétel: Sárkányeregetés[\s\S]*Megtanulásához szükséges napok: 3 nap/);
 const general={id:'g1',kind:'general',action:'bug',before:null,after:{title:'Elcsúszik a gomb',area:'Napló',text:'Első sor\nMásodik sor'},note:''};
 const url=new URL(admin.adminIssueUrl([general]));
 assert.equal(url.searchParams.get('title'),'Általános · Hibajelzés: Elcsúszik a gomb');
 assert.match(url.searchParams.get('body'),/Melyik részt érinti\?: Napló\n    Leírás: Első sor\n    Második sor/);
 const legacyFood={id:'f1',kind:'food',action:'edit',before:FOODS[0],after:{...FOODS[0],pr:1},note:''};
 for(const request of [treasure,activity,removal,added,general,legacyFood])assert.ok(admin.validAdminRequest(request),request.id);
 assert.equal(admin.validAdminRequest({...general,action:'edit'}),false);
 assert.equal(admin.validAdminRequest({...treasure,action:'bug'}),false);
 assert.equal(admin.validAdminRequest({...added,before:swim}),false);
 assert.equal(admin.validAdminRequest({...general,after:{area:'Napló'}}),false)
});
test('GitHub-űrlapra csak a be nem küldött kérés kerül: közös állapot vagy saját jelölés szűr, az űrlap megnyitása nem',()=>{
 const status=JSON.parse(src('admin-status.json'));
 const before={...adminCatalog.treasures.find(t=>t.id===46)};delete before.retired;
 const mk=(id,after,note='')=>({id,kind:'treasure',action:'edit',before,after:{...before,...after},note});
 const fresh=mk('f',{price:1}),mine=mk('m',{price:2}),edited=mk('e',{price:2},'Mégis más');
 const bug={id:'b',kind:'general',action:'bug',before:null,after:{title:'Elcsúszik',area:'Napló',text:'Sor'},note:''};
 const [issue1]=status.issues[0].items;
 const shared=status.issues[0].items.map(item=>item.text);
 assert.ok(admin.validAdminSent([]));
 assert.ok(!admin.validAdminSent([{text:'x'}]));
 assert.ok(!admin.validAdminSent({}));
 const sent=[{text:admin.adminBlock(mine),at:'2025-01-02T10:00:00.000Z'}];
 assert.ok(admin.validAdminSent(sent));
 // Régi piszkozat, amely az #1-ben szerepelt: a szövege alapján közösen beküldöttnek számít.
 const old={id:'o',kind:'food',action:'add',before:null,after:{name:'Rántott sajt',group:'Házi receptek'},note:''};
 assert.ok(shared.includes(admin.adminBlock(old)));
 assert.equal(admin.adminSubmission(old,status,[]).source,'shared');
 assert.equal(admin.adminSubmission(mine,status,sent).source,'self');
 assert.equal(admin.adminSubmission(fresh,status,sent),null);
 assert.equal(admin.adminSubmission(edited,status,sent),null,'beküldés után szerkesztett változat újra beküldendő');
 const unsent=admin.adminUnsent([old,fresh,mine,edited,bug],status,sent);
 assert.deepEqual(unsent.map(r=>r.id),['f','e','b']);
 const body=new URL(admin.adminIssueUrl(unsent)).searchParams.get('body');
 assert.deepEqual(admin.adminIssueBlocks(body),unsent.map(admin.adminBlock));
 assert.ok(!body.includes('Rántott sajt'));
 assert.ok(issue1);
 // Olvashatatlan saját jelölések: nem állítjuk, hogy nincs beküldve; csak a közös állapot marad biztos.
 assert.equal(admin.adminSubmission(old,status,null).source,'shared');
 assert.equal(admin.adminSubmission(fresh,status,null).source,'unknown');
 assert.deepEqual(admin.adminUnsent([old,fresh,mine,edited,bug],status,null),[]);
});
test('Családi kérés (#2): jutalmazás, megszűnt Házi receptek, új tej és szalámi, darabos húsgolyó; régi napló érvényes',()=>{
 for(const id of ['virsli','meat-sausage','meat-liver','c1190','c1218','c199'])assert.equal(lib.eligible(foodById[id]),true,id);
 assert.equal(lib.eligible(foodById['x-fries']),false);
 assert.ok(!lib.categories.includes('Házi receptek'));assert.deepEqual(lib.legacyGroups,['Házi receptek']);
 assert.equal(FOODS.filter(f=>f.group==='Házi receptek').length,0);
 assert.equal(foodById.c1218.group,'Készételek');
 assert.deepEqual([foodById.c635.name,foodById.c635.k,foodById.c635.replaced],['Tej 2%',51.6,true],'a régi 2%-os tej történeti tétel marad');
 const milk=foodById['milk-35'],salami=foodById['x-salami'];
 assert.deepEqual([milk.name,milk.k,milk.pr,milk.base,lib.eligible(milk)],['Tej 3,5%',62,3,'ml',true]);
 assert.deepEqual([salami.name,salami.group,salami.k,salami.pr,salami.unit,salami.size,lib.eligible(salami)],['Szalámi','Hús, hal és tojás',524,25,'szelet',5,false]);
 assert.ok(salami.url.startsWith('https://pick.hu/')&&salami.sizeUrl&&foodById['x-meatballs'].sizeUrl);
 // Régi mentés: Házi receptek csoportú napló-pillanatkép, családi étel és korábbi jutalomjelzés változatlan.
 const d=startState(),p=d.profiles[0];
 const oldCheese={...lib.snapshot(foodById['x-fried-cheese']),group:'Házi receptek'},oldBalls={...lib.snapshot(foodById['x-meatballs']),unit:'adag',size:100};
 p.entries.push({...e(0,'x-fried-cheese'),snapshot:oldCheese},{...e(1,'x-meatballs'),snapshot:oldBalls},{...e(2,'virsli'),noReward:true});
 d.custom.push({...lib.snapshot(foodById.r114),id:'u9',src:'family',reward:true,group:'Házi receptek'});
 assert.ok(lib.validFamily(JSON.parse(JSON.stringify(d))));
 assert.equal(kcal(p.entries[1],p.entries[1].snapshot),244,'régi 1 adag húsgolyó 100 g maradt');
 assert.equal(p.entries[2].noReward,true);
 assert.ok(selectFoods(d,'','Saját','az',p).some(f=>f.id==='u9'));
 d.custom[0].group='Nem létező';assert.equal(lib.validFamily(JSON.parse(JSON.stringify(d))),false);
});
test('Fogmosás: a fogkefét tartó mancs a bunda színét követi, nem mindig barna',()=>{
 const draw=(fur,act)=>{const a=[],ctx={fillRect(){a.push(this.fillStyle)},clearRect(){},save(){},restore(){},translate(){},rotate(){},setTransform(){},scale(){}};
  lib.actor(ctx,profile('M','K','cloud',null,fur),'happy',act,1);return a};
 for(const fur of [1,2,3]){
  const brush=draw(fur,'brush'),rest=draw(fur,'rest');
  assert.equal(brush.filter(c=>c==='#b86538').length,rest.filter(c=>c==='#b86538').length,'fur '+fur)
 }
});
test('Éhes Kapi percenként 20 másodpercig egészséges zöldségre vagy gyümölcsre gondol',()=>{
 const o={hidden:['c539']},xs=lib.thinkFoods(o);
 assert.ok(xs.length>20&&xs.every(f=>['Zöldség','Gyümölcs'].includes(f.group)&&lib.eligible(f)&&!f.replaced)&&!xs.some(f=>f.id==='c539'));
 const t0=120*60000;
 const a=lib.thinkState(t0,()=>0,o),b=lib.thinkState(t0+19999,()=>.99,o),c=lib.thinkState(t0+20000,()=>0,o),d=lib.thinkState(t0+60000,()=>.99,o);
 assert.equal(a,xs[0].id);assert.equal(b,a,'egy percen belül ugyanaz');assert.equal(c,null);assert.equal(d,xs.at(-1).id);
 assert.match(src('journey.js'),/!s\.night&&!s\.awake\?'<span class="thinkLayer">/,'#3: csak éhes Kapi gondol ételre');
 assert.match(src('styles.css'),/\.thought i:nth-of-type\(1\)\{[^}]*left:106%;top:13%\}/,'#3: a pöttyök a fej fölött vannak');
 assert.equal(lib.hobbies.rest.id,'rest');
 assert.match(src('styles.css'),/header\{position:sticky;top:0/);
});
test('Beküldött kérés állapota: pontos szövegpárosítás, az #1 issue 19 régi piszkozata felismerhető',()=>{
 const status=JSON.parse(src('admin-status.json'));
 assert.ok(admin.validAdminStatus(status));
 const T=(id,over={})=>({...adminCatalog.treasures.find(t=>t.id===id),...over});
 const plain=item=>{const {retired,...rest}=item;return rest};
 const add=(kind,after)=>({id:'a'+kind+after.name,kind,action:'add',before:null,after,note:''});
 const rm=(kind,before)=>({id:'r'+before.id,kind,action:'remove',before,after:null,note:''});
 const ed=(kind,before,changes)=>({id:'e'+before.id,kind,action:'edit',before,after:{...before,...changes},note:''});
 const bun={...JSON.parse(src('foods.json')).find(f=>f.id==='c156')};delete bun.replaced;
 const goal={...adminCatalog.activities.find(a=>a.id==='goalcelebrate'),name:'Góljöröm'};
 // Az #1 beküldésekor mentett piszkozatok (akkori árak és nevek) a helyi tárolóban.
 const old=[add('food',{name:'Húsgolyó (IKEA)',group:'Hús, hal és tojás'}),add('food',{name:'Rántott sajt',group:'Házi receptek'}),
  add('treasure',{name:'Öltöny',group:0,price:5}),add('food',{name:'Rántott hús',group:'Hús, hal és tojás'}),
  rm('treasure',plain(T(48))),rm('treasure',plain(T(91))),ed('treasure',plain(T(46,{price:9})),{price:3}),ed('treasure',plain(T(66,{price:5})),{price:2}),
  ed('treasure',plain(T(12,{price:9})),{price:3}),ed('activity',goal,{name:'Gólöröm'}),ed('treasure',plain(T(80,{price:6})),{price:4}),
  rm('treasure',plain(T(96))),rm('treasure',plain(T(92))),rm('treasure',plain(T(58))),rm('treasure',plain(T(94))),rm('treasure',plain(T(93))),
  rm('treasure',plain(T(6))),ed('treasure',plain(T(86,{name:'2-es zöld-fehér csíkos focimez',price:10})),{name:'Csíkos focimez',price:4}),rm('food',bun)];
 assert.ok(old.every(admin.validAdminRequest));
 const issue=status.issues.find(i=>i.number===1);
 assert.equal(issue.items.length,19);
 assert.deepEqual(old.map(r=>admin.adminStatusOf(r,status)?.state),issue.items.map(i=>i.state));
 assert.deepEqual(issue.items.map(i=>i.state).filter(x=>x!=='applied'),['reviewed']);
 assert.match(admin.adminStatusOf(old[3],status).note,/Már szerepelt/);
 // Beküldés után szerkesztett vagy csak helyben mentett kérés nem kap állapotot.
 assert.equal(admin.adminStatusOf({...old[7],note:'Mégis 1 csillag'},status),null);
 assert.equal(admin.adminStatusOf(ed('treasure',plain(T(66,{price:5})),{price:1}),status),null);
 // Oda-vissza: az issue-szövegből ugyanazok a blokkok jönnek vissza, a megjegyzés belső üres sorával is.
 const bug={id:'b',kind:'general',action:'bug',before:null,after:{title:'Elcsúszik',area:'Napló',text:'Első sor\n\nKincsek · nem új blokk'},note:''};
 const list=[bug,old[7],{...old[18],note:'Első bekezdés\n\nMásodik bekezdés'}];
 const body=new URL(admin.adminIssueUrl(list)).searchParams.get('body');
 assert.deepEqual(admin.adminIssueBlocks(body),list.map(admin.adminBlock));
 assert.deepEqual(admin.adminIssueBlocks(body.replaceAll('\n','\r\n')),list.map(admin.adminBlock));
 assert.deepEqual(admin.adminIssueBlocks('Kézzel írt issue'),[]);
 // A későbbi rögzítés felülírja a korábbit, és hibás állapot nem érvényes.
 const twice={version:1,issues:[{number:2,title:'A',items:[{text:admin.adminBlock(bug),state:'pending'}]},{number:3,title:'B',items:[{text:admin.adminBlock(bug),state:'applied'}]}]};
 assert.deepEqual(admin.adminStatusOf(bug,twice),{text:admin.adminBlock(bug),state:'applied',issue:3});
 assert.equal(admin.validAdminStatus({version:1,issues:[{number:4,title:'C',items:[{text:'x',state:'kész'}]}]}),false)
});
test('A fejlesztői állapotszkript pendingként importál, és tételenként rögzít',()=>{
 const os=require('node:os'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'kapi-status-')),file=path.join(dir,'status.json'),bodyFile=path.join(dir,'body.txt');
 fs.writeFileSync(file,'{"version":1,"issues":[]}');
 const req=(name,price)=>({id:name,kind:'treasure',action:'add',before:null,after:{name,group:1,price},note:''});
 fs.writeFileSync(bodyFile,new URL(admin.adminIssueUrl([req('Próbakincs',4),req('Másik kincs',6)])).searchParams.get('body'));
 const before=process.env.KAPI_ADMIN_STATUS,log=console.log;process.env.KAPI_ADMIN_STATUS=file;console.log=()=>{};
 try{
  delete require.cache[require.resolve('../dev/admin-status.cjs')];
  const {run}=require('../dev/admin-status.cjs');
  run(['import','7','--file',bodyFile,'--title','Próba']);
  run(['import','7','--file',bodyFile,'--title','Próba']);
  let saved=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(saved.issues[0].items.map(i=>i.state),['pending','pending']);
  run(['set','7','2','reviewed','--note','Már van hasonló']);
  saved=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(saved.issues[0].items.map(i=>[i.state,i.note]),[['pending',undefined],['reviewed','Már van hasonló']]);
  assert.equal(admin.adminStatusOf(req('Másik kincs',6),saved).state,'reviewed');
  assert.throws(()=>run(['set','7','3','applied']),/Érvénytelen sorszám/);
  assert.throws(()=>run(['set','7','1','kész']),/Állapot/)
 }finally{
  console.log=log;if(before===undefined)delete process.env.KAPI_ADMIN_STATUS;else process.env.KAPI_ADMIN_STATUS=before;
  fs.rmSync(dir,{recursive:true,force:true})
 }
});
test('A Pages és a helyi admin útvonalat a játék service workere nem kezeli',()=>{
 for(const scope of ['http://localhost:5500/','https://szolzol.github.io/Kapi-liget/']){
  let onFetch;
  vm.runInNewContext(src('sw.js'),{
   URL,self:{registration:{scope},addEventListener:(type,callback)=>{if(type==='fetch')onFetch=callback}},
   caches:{open:()=>Promise.resolve({match:()=>null})},fetch:()=>Promise.resolve({ok:false})
  });
  const handle=(relative,mode)=>{
   let result;onFetch({request:{method:'GET',url:new URL(relative,scope).href,mode},respondWith:value=>{result=value}});
   return result
  };
  for(const route of ['admin','admin/','admin/index.html?teszt=1']){
   assert.equal(handle(route,'navigate'),undefined);
   assert.equal(handle(route,'cors'),undefined)
  }
  assert.equal(handle('?code=synthetic','navigate'),undefined);
  assert.equal(typeof handle('?teszt=1','navigate')?.then,'function');
  assert.equal(typeof handle('index.html','navigate')?.then,'function');
  assert.equal(handle('nem-letezik','navigate'),undefined)
 }
});
const D='2026-12-28',p0=()=>profile('Minta','Málna','cloud',2022);
const withSecondProfile=()=>{const d=startState();d.profiles.push(profile('Második','Kapi','flower'));return d};
const e=(n=0,c='c544',amount=1,approved=true)=>({id:'s'+n,day:shift(D,-n),meal:0,food:c,amount,mode:'count',noReward:c==='water'||c==='virsli',approved,createdAt:100});
function series(n){let p=p0();for(let i=0;i<n;i++)p.entries.push(e(i));return p}
class MemoryStorage{
 constructor(entries={}){this.values=new Map(Object.entries(entries))}
 get length(){return this.values.size}
 key(i){return [...this.values.keys()][i]??null}
 getItem(k){return this.values.get(k)??null}
 setItem(k,v){this.values.set(String(k),String(v))}
 removeItem(k){this.values.delete(k)}
}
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
test('Mind a 27 hobbi csak a megfelelő számú napon tanulható meg',()=>{
 assert.equal(lib.hobbyRows.length,27);
 for(const [id,,need] of lib.hobbyRows){
  const n=need/3,p=series(n),before=stats(p,D).stars;assert.equal(advance(p,D),false);
  assert.ok(startLesson(p,id,shift(D,1-n),false,0));assert.equal(advance(p,shift(D,-1)),false);
  assert.equal(advance(p,D),true);assert.equal(startLesson(p,id,D),false);assert.equal(p.activity,id);
  assert.equal(stats(p,D).stars,before);assert.ok(stats(p,shift(D,6)).learned.includes(id))
 }
});
test('A varázslás és az űrséta hét napot igényel, a korábban megtanult képesség megmarad',()=>{
 for(const id of ['magic','space']){
  const p=series(7);assert.ok(startLesson(p,id,shift(D,-6),false,0));
  assert.equal(lib.hobbies[id].need,21);
  assert.equal(progress(p,shift(D,-1)).points,18);
  assert.equal(advance(p,shift(D,-1)),false);
  assert.equal(progress(p,D).done,true);assert.equal(advance(p,D),true);
  const old=startState(),previous=old.profiles[0];previous.learned[id]=shift(D,-2);
  assert.ok(lib.validFamily(old));assert.ok(stats(previous,D).learned.includes(id));
  assert.equal(startLesson(previous,id,D),false);
  lib.activateActivity(previous,id,D,0,1000);assert.equal(lib.activeActivity(previous,D,0,1001),id)
 }
});
test('Fogmosás régi és új profillal ingyenes, három percig tart és alváskor nem aktív',()=>{
 const p=p0();assert.ok(p.learned.brush);assert.equal(lib.hobbies.brush.need,0);
 assert.equal(stats(p,D).lesson,undefined);assert.equal(startLesson(p,'brush',D),false);
 delete p.learned.brush;
 const stars=stats(p,D).stars;lib.activateActivity(p,'brush',D,0,1000);
 assert.equal(p.activityPeriod.until,181000);
 assert.equal(lib.activeActivity(p,D,0,180999),'brush');
 assert.equal(lib.activeActivity(p,D,1,180999),'brush');
 assert.equal(lib.activeActivity(p,shift(D,1),2,180999),'brush');
 assert.equal(lib.activeActivity(p,D,-1,180999),'');
 assert.equal(lib.activeActivity(p,D,0,181000),'');
 assert.equal(stats(p,D).stars,stars);
});
test('Régi cicás tanulás és megszerzett tevékenység megőrződik, de nem akadályoz új tanulást',()=>{
 const d=startState(),p=d.profiles[0];
 p.course={id:'catdollhouse',start:D};assert.ok(lib.validFamily(d));
 assert.equal(progress(p,D),null);assert.equal(startLesson(p,'catdollhouse',D),false);
 assert.ok(startLesson(p,'piano',D));assert.equal(p.course.id,'piano');
 p.course=null;p.learned.catdollhouse=D;p.activity='catdollhouse';p.activityPeriod={day:D,meal:0,until:999999};
 assert.ok(lib.validFamily(d));assert.equal(lib.activeActivity(p,D,0,1),'');
 assert.equal(stats(p,D).lesson,undefined);assert.equal(p.learned.catdollhouse,D);
 const storage=new MemoryStorage({'kapiliget.family.v3':JSON.stringify(d)});
 assert.equal(JSON.parse(lib.importLocalStorage(lib.exportLocalStorage(storage))['kapiliget.family.v3']).profiles[0].learned.catdollhouse,D);
 assert.ok(startLesson(p,'guitar',D));assert.equal(p.course.start,D);
});
test('A tanult mozdulat öt perc után lejár, alvás közben pedig nem aktív',()=>{
 const d=startState(),p=d.profiles[0];
 assert.ok(p.learned.rest);assert.equal(p.activity,'rest');assert.equal(lib.hobbies.rest.need,0);
 p.learned.guitar=D;lib.activateActivity(p,'guitar',D,1,1000);
 assert.equal(lib.activityDuration,300000);assert.equal(lib.activeActivity(p,D,1,300999),'guitar');
 assert.equal(lib.activeActivity(p,D,1,301000),'');assert.equal(lib.activeActivity(p,D,2,1000),'');
 assert.equal(lib.activeActivity(p,D,-1,1000),'');
 p.activityPeriod={day:D,meal:1};assert.equal(lib.validFamily(d),true);assert.equal(lib.activeActivity(p,D,1,1000),'');
 p.activityPeriod={day:D,meal:1,until:301000};assert.equal(lib.validFamily(d),true);
 p.activityPeriod.until='301000';assert.equal(lib.validFamily(d),false);
 p.activity='rest';p.activityPeriod=null;assert.equal(lib.activeActivity(p,D,1),'rest')
});
test('A tanulás a mai egészséges ételt a kiválasztás előtti rögzítésnél is beszámítja',()=>{
 const p=p0();p.entries=[{...e(),id:'before',createdAt:100}];
 assert.ok(startLesson(p,'guitar',D,false,101));assert.equal(progress(p,D).points,3);
 p.entries.push({...e(0,'c539',1,false),id:'after',createdAt:102});
 assert.equal(approve(p,'after',D),true);assert.equal(progress(p,D).points,3)
});
test('Új kincsek elöl három csillagért, zuhanyzás egy jóváhagyott nap után',()=>{
 for(let group=0;group<6;group++){
  const item=lib.shopItems(group)[0],p=p0();assert.equal(item.id,97+group);assert.equal(item.price,3);
  assert.ok(buy(p,item.id,D));assert.equal(p.wear[group],item.id);assert.equal(stats(p,D).stars,7)
 }
 const p=p0();assert.equal(lib.hobbies.shower.need,3);
 assert.ok(startLesson(p,'shower',D));assert.equal(progress(p,D).points,0);assert.equal(advance(p,D),false);
 p.entries.push({...e(),id:'pending',approved:false});assert.equal(advance(p,D),false);
 assert.ok(approve(p,'pending',D,{day:D,meal:0}));assert.equal(p.learned.shower,D);
 assert.equal(lib.activeActivity(p,D,-1),'' );
 const prior=p0();prior.entries.push(e());assert.ok(startLesson(prior,'shower',D));
 assert.equal(progress(prior,D).points,3);assert.ok(advance(prior,D,{day:D,meal:0}));
 assert.match(src('events.js'),/advance\(p,day,\{day,meal\}\)/);
 const classes=new Set(),el={classList:{toggle:(key,on)=>on?classes.add(key):classes.delete(key)}};
 prior.owned.push(101);prior.wear[4]=101;lib.setScene(el,prior,false);assert.ok(classes.has('bg4'));
 assert.ok(lib.validFamily({...startState(),profiles:[prior]}));
});
test('Családi kérés: kivezetett kincs megmarad a tulajdonosnál, új árak, öltöny, Gólöröm és ételváltozások',()=>{
 const retired=[6,48,58,91,92,93,94,96];
 assert.deepEqual(lib.shop.filter(it=>it.retired).map(it=>it.id),retired);
 const fresh=p0();fresh.seed=50;
 for(const id of retired){
  assert.ok(!lib.shopItems(lib.shop[id].group,fresh).some(it=>it.id===id),lib.shop[id].name);
  assert.equal(buy(fresh,id,D),false,lib.shop[id].name)
 }
 const d=startState(),owner=d.profiles[0];owner.seed=40;owner.owned=[6,91,96];owner.wear[0]=6;owner.wear[2]=91;owner.wear[3]=96;owner.spent=31;
 const loaded=lib.upgrade(JSON.parse(JSON.stringify(d))),kept=loaded.profiles[0];
 assert.ok(lib.validFamily(loaded));assert.deepEqual(kept.owned,[6,91,96]);assert.deepEqual(kept.wear,owner.wear);assert.equal(stats(kept,D).stars,9);
 for(const id of [6,91,96])assert.ok(lib.shopItems(lib.shop[id].group,kept).some(it=>it.id===id));
 assert.ok(toggle(kept,6));assert.equal(kept.wear[0],null);assert.ok(toggle(kept,6));assert.equal(kept.wear[0],6);
 assert.deepEqual([46,66,12,80,86].map(id=>lib.shop[id].price),[3,2,3,4,4]);
 assert.equal(lib.shop[86].name,'Csíkos focimez');
 assert.deepEqual(lib.shop[103],{id:103,group:0,i:22,name:'Öltöny',price:5});
 assert.deepEqual(lib.shopItems(0,fresh).slice(0,2).map(it=>it.id),[97,103]);
 assert.ok(buy(fresh,103,D));assert.equal(fresh.wear[0],103);
 const frame=p=>{const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(){},rotate(){},setTransform(){},scale(){}};lib.actor(ctx,p,'happy','rest',1);return JSON.stringify(a)};
 const plain=p0(),suit=p0();suit.wear[0]=103;assert.notEqual(frame(plain),frame(suit));
 assert.equal(lib.hobbies.goalcelebrate.name,'Gólöröm');
 assert.equal(foodById.c156.replaced,true);assert.equal(foodById['x-fried-cheese'].group,'Tejtermék');
 assert.equal(FOODS.filter(f=>f.name==='Rántott hús').length,1);
 const meat=foodById['x-meatballs'];
 assert.deepEqual([meat.name,meat.group,meat.k,meat.pr,meat.unit,meat.size,lib.eligible(meat)],['Húsgolyó (IKEA)','Hús, hal és tojás',244,13,'db',16,true]);
 const fam=startState(),kid=fam.profiles[0];
 assert.equal(selectFoods(fam,'barna zsemle','','az',kid).length,0);
 assert.ok(selectFoods(fam,'húsgolyó','','az',kid).some(f=>f.id==='x-meatballs'));
 kid.entries.push({...e(1,'c156'),id:'regi-zsemle'});
 assert.equal(Math.round(kcal(kid.entries[0],lib.historicalFood(fam,'c156'))),75)
});
test('Vásárlás, kategóriánként egy tárgy, ismételt költés kizárva',()=>{
 assert.equal(new Set(lib.shop.map(i=>i.name)).size,104);
 for(let c=0;c<4;c++)assert.equal(lib.shop.filter(it=>it.group===c).length,[23,22,34,13][c]);
 const p=p0();assert.equal(buy(p,61,D),false);p.seed=30;for(let id of [0,20,40])assert.ok(buy(p,id,D));
 assert.equal(buy(p,0,D),false);assert.equal(stats(p,D).stars,11);assert.deepEqual(p.wear.slice(0,3),[0,20,40]);
 p.entries.push(e());assert.ok(buy(p,1,D));assert.deepEqual(p.wear.slice(0,3),[1,20,40]);
 assert.ok(toggle(p,1));assert.ok(toggle(p,0));assert.equal(toggle(p,9),false);assert.deepEqual(p.wear.slice(0,3),[0,20,40])
});
test('A kedvezőbb kincsárak mellett a korábbi költés és tulajdon változatlan',()=>{
 assert.equal(lib.shop.length,104);
 assert.ok(lib.shop.every((item,i)=>item.id===i&&Number.isInteger(item.price)));
 const counts=Array.from({length:11},(_,i)=>lib.shop.filter(item=>item.price===i+5).length);
 assert.deepEqual(counts,[2,2,6,6,11,22,14,8,5,3,2]);
 assert.deepEqual([0,1,2,3,4,5].map(group=>lib.shop.filter(it=>it.group===group&&it.price===3).length),[4,3,4,3,3,3]);
 assert.ok(lib.shop[40].price<lib.shop[76].price);assert.ok(lib.shop[92].price<=lib.shop[93].price);
 const d=startState(),p=d.profiles[0];p.seed=20;p.owned=[0,60];p.wear[0]=0;p.wear[2]=60;p.spent=11;
 const loaded=lib.upgrade(JSON.parse(JSON.stringify(d))),old=loaded.profiles[0];
 assert.ok(lib.validFamily(loaded));assert.equal(stats(old,D).stars,9);
 assert.deepEqual(old.owned,[0,60]);assert.deepEqual(old.wear,p.wear);assert.equal(old.spent,11);
 assert.ok(buy(old,40,D));assert.equal(old.spent,16);assert.equal(stats(old,D).stars,4);
 assert.equal(buy(old,71,D),false);assert.equal(old.spent,16);
});
test('Javítás vagy törlés után nincs dupla vagy negatív csillag',()=>{
 const p=series(2);p.seed=13;for(let id of [0,20,40])assert.ok(buy(p,id,D));assert.equal(stats(p,D).stars,0);
 revise(p,'s1',{amount:2});assert.equal(stats(p,D).stars,0);assert.equal(stats(p,D).energy,3);
 approve(p,'s1');assert.equal(stats(p,D).stars,0);assert.equal(stats(p,D).energy,6);
 const q=series(3);q.seed=8;assert.ok(buy(q,0,D));assert.ok(buy(q,40,D));revise(q,'s2',null);assert.equal(stats(q,D).stars,2);assert.deepEqual(q.credit,[])
});
test('Negatív egyenlegű mentés javítása megőrzi a naplót, a költést és a PIN-beállítást',()=>{
 const d=withSecondProfile(),[p,q]=d.profiles,key='kapiliget.family.v3';
 const pin={salt:Array(16).fill(1),check:Array(32).fill(2)};
 d.pin=pin;p.entries=[e()];p.owned=[0];p.wear[0]=0;p.spent=30;p.bonusStars=-10;
 startLesson(p,'magic',D);p.course.bonusDays=-3;q.seed=-2;q.spent=-3;q.creditStars=-1;
 assert.equal(stats(p,D).stars,0);assert.equal(stats(p,shift(D,1)).stars,0);
 assert.equal(progress(p,D).points,3);assert.equal(progress(p,shift(D,-1)).points,0);
 assert.equal(buy(p,40,D),false);
 const restored=JSON.parse(lib.importLocalStorage(lib.exportLocalStorage(new MemoryStorage({[key]:JSON.stringify(d)})))[key]);
 const [a,b]=restored.profiles;
 assert.deepEqual([a.spent,a.owned,a.wear,a.entries,restored.pin],[30,p.owned,p.wear,p.entries,pin]);
 assert.deepEqual([a.creditStars,a.bonusStars,a.course.bonusDays],[17,0,0]);
 assert.deepEqual([b.seed,b.spent,b.creditStars],[0,0,0]);
 assert.equal(stats(a,D).stars,0);a.bonusStars+=10;assert.equal(stats(a,D).stars,10);
 assert.ok(lib.validFamily(restored))
});
test('Adagonkénti és napi becslés, hiányos és függő adatok',()=>{
 const a=e(0,'c544',2),b=e(0,'c539',0.5,false);
 assert.equal(qty(a,foodById.c544),236);assert.equal(Math.round(kcal(a,foodById.c544)),210);
 const t=summary([a,b,{...e(),amount:null}],id=>foodById[id]);assert.equal(t.n,1);assert.equal(t.missing,1);assert.equal(t.fv,236);assert.equal(Math.round(t.kcal),210);
 assert.equal(kcal({...a,mode:'base',amount:100},foodById.turo),142);
 assert.ok(summary([e(0,'r135')],id=>foodById[id]).trace)
});
test('Egyedi ételek, név és mérték, 111 forrásadag és 23 mintarecept',()=>{
 assert.equal(FOODS.length,197);for(let field of ['id','name'])assert.equal(new Set(FOODS.map(f=>f[field])).size,FOODS.length);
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
 assert.equal(find('').length,194);assert.equal(find('banan','Gyümölcs')[0].name,'Banán');assert.equal(find('fozelek').length,8);
 assert.equal(foodById.c544.group,'Gyümölcs');assert.equal(lib.eligible(foodById.c544),true);assert.ok(find('').slice(0,18).some(f=>f.id==='c544'));
 d.hidden.push('c544');assert.equal(find('banan','Gyümölcs').length,0);d.hidden.pop();
 assert.equal(find('virsli').length,1);d.hidden.push('virsli');assert.equal(find('virsli').length,0);d.hidden=[];
 assert.equal(find('nutella').length,1);assert.equal(find('','','za')[0],find('').at(-1));
 p.entries.push(e());assert.equal(find('','','gyakori')[0].id,'c544');
 d.custom.push({...foodById.c544,id:'u5',name:'Teszt',src:'family',reward:true});assert.equal(find('','Saját')[0].name,'Teszt')
});
test('Új hétköznapi ételek és a korábban elrejtett virsli megőrzése',()=>{
 const names=['Füstölt sajt','Trappista sajt','Krémsajt','Kockasajt','Kolbász','Májkrém','Gyümölcslé','Párizsi','Virsli','Nápolyi','Édes keksz','Kifli','Zsemle','Fehér kenyér','Kölesgolyó'];
 const d=startState(),p=d.profiles[0];
 for(const name of names)assert.ok(selectFoods(d,name,'','az',p).some(f=>f.name===name),name);
 assert.equal(foodById.virsli.id,'virsli');
 d.hidden.push('virsli');assert.ok(lib.validFamily(lib.upgrade(JSON.parse(JSON.stringify(d)))));
 assert.equal(selectFoods(d,'virsli','','az',p).length,0);
 for(const id of ['meat-parizsi','bread-white','snack-wafer'])assert.equal(lib.eligible(foodById[id]),false)
});
test('Új ételek és a lecserélt tej és joghurt történetének megőrzése',()=>{
 const d=startState(),p=d.profiles[0],find=q=>selectFoods(d,q,'','az',p);
 for(const name of ['Lekváros kenyér','Májkrémes kenyér','Zsíros kenyér','Tonhal','Tej 1,5%','Növényi tej','Gyümölcsjoghurt','Sárgadinnye','Édes péksütemény'])assert.ok(find(name).length,name);
 assert.equal(find('Tej 2%').length,0);assert.equal(find('Banános joghurt').length,0);
 p.entries=[e(0,'c635'),e(1,'r136'),{...e(2,'c635'),snapshot:lib.snapshot(foodById.c635)}];
 const loaded=lib.upgrade(JSON.parse(JSON.stringify(d)));
 assert.ok(lib.validFamily(loaded));assert.equal(loaded.ver,3);
 assert.equal(lib.extract(loaded,'c635').name,'Tej 2%');assert.equal(lib.extract(loaded,'r136').name,'Banános joghurt');
 assert.equal(summary(loaded.profiles[0].entries,id=>lib.extract(loaded,id)).kcal,314.52);
 const own={...lib.snapshot(foodById.c635),name:'Saját tej',src:'family',reward:true};lib.editFood(loaded,own);
 assert.equal(selectFoods(loaded,'Saját tej','','az',loaded.profiles[0]).length,1);
 assert.equal(summary(loaded.profiles[0].entries,id=>lib.extract(loaded,id)).kcal,314.52);
 for(const [id,k,pr] of [['bread-jam',269.6,8.72],['bread-liver',267.6,11.64],['bread-lard',335,9.72],['milk-15',45,3.2],['plant-milk',46,.3],['fruit-yogurt',87,3.8],['sweet-pastry',319,6.61]]){
  const f=foodById[id];assert.equal(f.k,k,id);assert.equal(f.pr,pr,id);assert.match(f.url,/^https:\/\//);
 }
 assert.equal(summary([e(0,'bread-jam')],id=>foodById[id]).fvMissing,1);
});
test('A generált ételtár a valódi alapláthatóságot írja ki',()=>{
 const csv=fs.readFileSync(path.join(__dirname,'..','Eteltar.csv'),'utf8');
 for(const [id,visible] of [['c635','nem'],['r136','nem'],['milk-15','igen'],['fruit-yogurt','igen'],['virsli','igen']]){
  const row=csv.split(/\r?\n/).find(line=>line.startsWith('"'+id+'";'));
  assert.ok(row,id);assert.equal(row.split(';').at(-2),'"'+visible+'"',id);
 }
});
test('Minden tevékenység folyamatban lévő magyar alakot és saját táncikont kap',()=>{
 const forms={rest:'Lustálkodik',brush:'Fogat mos',shower:'Zuhanyzik',ball:'Labdázik',garden:'Kertészkedik',bubbles:'Buborékot fúj',hoop:'Hulahoppozik',paint:'Fest',dance:'Táncol',drum:'Dobol',tramp:'Trambulinozik',swim:'Úszik',juggle:'Zsonglőrködik',skate:'Gördeszkázik',ski:'Síel',guitar:'Gitározik',piano:'Zongorázik',fish:'Horgászik',magic:'Varázsol',pancake:'Palacsintát süt',plane:'Papírrepülőt röptet',skating:'Korcsolyázik',space:'Űrsétál',bouquet:'Virágot köt',balloon:'Lufin repül',keepup:'Dekázik',boardgame:'Társasjátékozik',goalcelebrate:'Gólt ünnepel',dollhouse:'Babaházzal játszik'};
 for(const h of Object.values(lib.hobbies).filter(h=>!h.retired))assert.equal(h.now,forms[h.id],h.id);
 assert.equal(lib.hobbies.dance.ico,'dance');assert.notEqual(lib.icon('dance'),lib.icon('bow'));
});
test('Zöldséges alapbesorolás, szülői felülírás és étkezési egészségszűrő',()=>{
 const d=startState(),p=d.profiles[0],find=(q,g)=>selectFoods(d,q,g,'az',p,D,0);
 for(const id of ['c1234','c1186','c1181'])assert.equal(lib.eligible(lib.extract(d,id)),true,id);
 assert.ok(find('paradicsomleves','@healthy').some(f=>f.id==='c1234'));
 assert.ok(!find('paradicsomleves','@other').length);
 d.custom.push({...foodById.c1234,src:'family',reward:false});
 assert.equal(lib.eligible(lib.extract(d,'c1234')),false);
 assert.ok(find('paradicsomleves','@other').some(f=>f.id==='c1234'));
 assert.ok(!find('paradicsomleves','@healthy').length);
 p.entries.push({...e(0,'c1234'),id:'soup',noReward:true});
 assert.ok(!find('paradicsomleves','@other').length);
 assert.equal(p.entries[0].noReward,true);
});
test('A jégkrém azonosítója és a korábbi bejegyzések neve megmarad',()=>{
 const d=startState(),p=d.profiles[0];
 assert.equal(foodById['snack-icecream'].name,'Jégkrém');
 p.entries.push({...e(0,'snack-icecream'),snapshot:{...lib.snapshot(foodById['snack-icecream']),name:'Vaníliás jégkrém'}},{...e(1,'snack-icecream'),id:'older'});
 assert.equal(p.entries[0].snapshot.name,'Vaníliás jégkrém');
 assert.equal(lib.historicalFood(d,'snack-icecream').name,'Vaníliás jégkrém');
 lib.editFood(d,{...foodById['snack-icecream'],src:'family',name:'Családi fagyi',reward:false});
 assert.equal(p.entries[1].snapshot.name,'Vaníliás jégkrém');
 assert.equal(lib.historicalFood(d,'snack-icecream').name,'Családi fagyi');
});
test('Új italok, szülői felülírás és a szénsavas üdítő régi naplóadatai',()=>{
 const d=startState(),p=d.profiles[0],orange=foodById['drink-orange-juice'],soft=foodById['drink-soft'],cola=foodById['snack-cola'];
 assert.equal(cola.name,'Szénsavas üdítő');
 assert.deepEqual([orange.k,orange.pr,orange.base,orange.fv,lib.eligible(orange)],[44,.7,'ml',0,true]);
 assert.deepEqual([soft.k,soft.pr,soft.base,lib.eligible(soft)],[34,null,'ml',false]);
 assert.equal(lib.eligible(cola),false);
 const find=(name,group)=>selectFoods(d,name,group,'az',p);
 assert.equal(find('narancslé','@healthy')[0].id,orange.id);
 assert.equal(find('üdítő','@other').length,2);
 const o={...e(0,orange.id),id:'orange',approved:false,noReward:false,snapshot:lib.snapshot(orange)},s={...e(0,soft.id),id:'soft',approved:false,noReward:true,snapshot:lib.snapshot(soft)};
 p.entries.push(o,s);assert.equal(approve(p,'orange',D),true);assert.equal(approve(p,'soft',D),true);
 assert.equal(stats(p,D).energy,3);assert.equal(stats(p,D).stars,11);
 assert.equal(summary([s],id=>foodById[id]).trace,true);
 p.entries.push({...e(1,cola.id),id:'older',noReward:true},{...e(2,cola.id),id:'snapshot',noReward:true,snapshot:{...lib.snapshot(cola),name:'Régi saját név'}});
 assert.equal(lib.historicalFood(d,cola.id).name,'Coca-Cola Original');
 lib.editFood(d,{...cola,src:'family',name:'Családi üdítő',reward:true});
 assert.equal(p.entries[2].snapshot.name,'Coca-Cola Original');
 assert.equal(p.entries[3].snapshot.name,'Régi saját név');
 assert.equal(lib.extract(d,cola.id).name,'Családi üdítő');assert.equal(lib.eligible(lib.extract(d,cola.id)),true);
 assert.equal(p.entries[2].noReward,true);
 lib.editFood(d,{...orange,src:'family',reward:false});
 assert.equal(lib.eligible(lib.extract(d,orange.id)),false);assert.equal(o.noReward,false);assert.equal(stats(p,D).stars,11);
 assert.ok(lib.validFamily(d));
});
test('A dekázás labdája az első láb elől indul, a csokorhoz virág kerül és masni készül',()=>{
 const draw=(id,t)=>{
  const calls=[],g={};
  for(const name of ['oval','box','block','poly','line','star','sparkle','flower','at','ball','bow'])g[name]=(...args)=>calls.push([name,...args]);
  lib.extraMove(g,id,t,49,23,{base:'fur',hi:'light',lo:'shadow',nose:'paw',edge:'edge'});return calls;
 };
 const ball=t=>draw('keepup',t).find(([name])=>name==='ball');
 const start=ball(0),top=ball(.7),end=ball(1.4);
 assert.ok(start[1]<49+18&&top[1]<start[1]&&top[2]<start[2]);
 assert.ok(Math.abs(start[1]-end[1])<.001&&Math.abs(start[2]-end[2])<.001);
 assert.ok(draw('keepup',0).some(([name,...args])=>name==='line'&&args.includes('fur')));
 const flowers=t=>draw('bouquet',t).filter(([name])=>name==='flower');
 assert.notEqual(flowers(0).at(-1)[1],flowers(1).at(-1)[1]);
 assert.equal(draw('bouquet',0).some(([name])=>name==='bow'),false);
 assert.equal(draw('bouquet',1.8).some(([name])=>name==='bow'),true);
 assert.ok(draw('bouquet',1).some(([name,...args])=>name==='line'&&args.includes('fur')));
 assert.notEqual(lib.icon('cutlery',35),lib.icon('basket',35));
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
test('Ovis jelek és tárgyak különböző rajzai, mind a 27 jelenet ténylegesen változik',()=>{
 assert.equal(new Set(lib.icons.map(i=>lib.icon(i))).size,16);
 function record(draw){const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(...b){a.push(b)},rotate(...b){a.push(b)},setTransform(...b){a.push(b)},scale(...b){a.push(b)}};draw(ctx);return JSON.stringify(a)}
 const arts=lib.shop.filter(it=>it.group!==4).map(it=>record(ctx=>lib.itemArt({getContext:()=>ctx},it.id)));assert.equal(new Set(arts).size,99);
 const frame=(id,t)=>record(ctx=>lib.actor(ctx,p0(),'happy',id,t));
 const scenes=lib.hobbyRows.map(([id])=>{let a=frame(id,1);assert.notEqual(a,frame(id,1.42),id);return a});
 assert.equal(new Set(scenes).size,27)
});
test('A felszerelés és az extra a tanult animáció közben is kirajzolódik',()=>{
 function record(p,act){const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(...b){a.push(b)},rotate(...b){a.push(b)},setTransform(...b){a.push(b)},scale(...b){a.push(b)}};lib.actor(ctx,p,'happy',act,1.3);return JSON.stringify(a)}
 const plain=p0(),equipped=p0();equipped.wear=[0,20,40,66,79,80];
 for(const id of ['guitar','ball','keepup','bouquet','boardgame','dollhouse','pancake','balloon','piano','goalcelebrate','space','brush'])
  assert.notEqual(record(plain,id),record(equipped,id),id);
 const toy=p0(),noToy=p0();toy.wear[2]=40;
 assert.notEqual(record(toy,'guitar'),record(noToy,'guitar'));
 const bg=new Set(),el={classList:{toggle:(key,on)=>on?bg.add(key):bg.delete(key)}},scene=p0();scene.wear[4]=79;lib.setScene(el,scene,false);
 assert.ok(bg.has('bg3'))
});
test('Az új mez, nyaklánc, sapka, társ és technikai kincs Kapi rajzán is megjelenik',()=>{
 function record(p){const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(...b){a.push(b)},rotate(...b){a.push(b)},setTransform(...b){a.push(b)},scale(...b){a.push(b)}};lib.actor(ctx,p,'happy','keepup',1.3);return JSON.stringify(a)}
 const plain=p0(),equipped=p0();equipped.wear=[86,87,88,95,79,85];
 assert.notEqual(record(plain),record(equipped));
 for(const id of [89,90,91,92,93,94]){const prop=p0();prop.wear[2]=id;assert.notEqual(record(plain),record(prop),lib.shop[id].name)}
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
test('Biztonsági mentés fájlba viszi át az összes appadatot és visszaállításkor megőrzi a többi kulcsot',()=>{
 const d=startState();d.profiles[0]=series(5);startLesson(d.profiles[0],'ski',shift(D,-4));advance(d.profiles[0],D);buy(d.profiles[0],1,D);
 d.pin={salt:Array(16).fill(1),check:Array(32).fill(2)};d.soundEnabled=false;
 const old=JSON.stringify(d),source=new MemoryStorage({'kapiliget.family.v3':old,'kapiliget.guide.v4':'seen','kapiliget.extra':'other app state','unrelated':'untouched'});
 const bytes=lib.exportLocalStorage(source),entries=lib.importLocalStorage(bytes);
 assert.deepEqual(entries,{'kapiliget.family.v3':old,'kapiliget.guide.v4':'seen','kapiliget.extra':'other app state'});
 const target=new MemoryStorage({'kapiliget.family.v3':'old','kapiliget.stale':'remove','unrelated':'keep'});
 lib.restoreLocalStorage(target,entries);
 assert.equal(target.getItem('kapiliget.family.v3'),old);assert.equal(target.getItem('kapiliget.guide.v4'),'seen');
 assert.equal(target.getItem('kapiliget.extra'),'other app state');assert.equal(target.getItem('kapiliget.stale'),null);assert.equal(target.getItem('unrelated'),'keep');
 assert.deepEqual(JSON.parse(target.getItem('kapiliget.family.v3')).pin,d.pin);assert.equal(JSON.parse(target.getItem('kapiliget.family.v3')).soundEnabled,false)
});
test('Hibás vagy ismeretlen mentés nem tölthető be, a régi v3 séma továbbra is érvényes',()=>{
 const old=startState();delete old.schedule;delete old.profiles[0].activityPeriod;assert.ok(lib.validFamily(old));
 const bytes=new TextEncoder().encode(JSON.stringify({format:'kapiliget-localstorage',version:1,entries:{'kapiliget.family.v3':JSON.stringify(old)}}));
 assert.deepEqual(lib.importLocalStorage(bytes),{'kapiliget.family.v3':JSON.stringify(old)});
 assert.throws(()=>lib.importLocalStorage(new TextEncoder().encode('bad')));
 assert.throws(()=>lib.importLocalStorage(new TextEncoder().encode(JSON.stringify({format:'other',version:1,entries:{}}))));
 assert.throws(()=>lib.importLocalStorage(new TextEncoder().encode(JSON.stringify({format:'kapiliget-localstorage',version:1,entries:{unrelated:'x'}}))));
 assert.equal(lib.validFamily({...old,schedule:{breakfast:600,lunch:500,dinner:960,sleep:1260}}),false)
});
test('A korábbi titkosított .kapi fájl továbbra is importálható és megőrzi a helyi PIN-t',async()=>{
 const d=startState(),bytesModel={ver:d.ver,profiles:d.profiles,who:d.who,custom:d.custom,hidden:d.hidden,requireApproval:d.requireApproval};
 const code=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 const key=await crypto.subtle.importKey('raw',new Uint8Array(code.match(/../g).map(x=>parseInt(x,16))),'AES-GCM',false,['encrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12)),body=new TextEncoder().encode(JSON.stringify(bytesModel));
 const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,body)),legacy=new Uint8Array(16+encrypted.length);
 legacy.set([75,65,80,2]);legacy.set(iv,4);legacy.set(encrypted,16);
 assert.equal(lib.isLegacyBackup(legacy),true);
 const family=await lib.importLegacyFamily(legacy,code),current=startState();current.schedule={breakfast:450,lunch:720,dinner:1020,sleep:1320};current.pin={salt:Array(16).fill(3),check:Array(32).fill(4)};
 const entries=lib.legacyStorage(family,new MemoryStorage({'kapiliget.guide.v4':'seen'}),current),restored=JSON.parse(entries['kapiliget.family.v3']);
 assert.deepEqual(restored.profiles,d.profiles);assert.deepEqual(restored.schedule,current.schedule);assert.deepEqual(restored.pin,current.pin);
 await assert.rejects(lib.importLegacyFamily(legacy,'wrong'))
});
test('A három étkezés minden időhatára télen és nyáron budapesti idő szerint',()=>{
 for(const [month,offset] of [['12','+01:00'],['07','+02:00']]){
  for(const [time,index] of Object.entries({'00:00':-1,'06:59':-1,'07:00':0,'10:59':0,'11:00':1,'15:59':1,'16:00':2,'20:59':2,'21:00':-1,'23:59':-1})){
   const d=clock(new Date('2026-'+month+'-01T'+time+':00'+offset));
   assert.equal(d.meal,index,time);assert.equal(d.late,time>='21:00')
  }
 }
});
test('A szülő által beállított napirend percnyi határidőkkel és régi v3 mentéssel működik',()=>{
 const schedule={breakfast:480,lunch:750,dinner:1050,sleep:1320};
 for(const [time,index,late] of [['07:59',-1,false],['08:00',0,false],['12:29',0,false],['12:30',1,false],['17:29',1,false],['17:30',2,false],['21:59',2,false],['22:00',-1,true]]){
  const result=clock(new Date('2026-12-28T'+time+':00+01:00'),schedule);
  assert.equal(result.meal,index,time);assert.equal(result.late,late,time)
 }
 assert.equal(lib.validSchedule(schedule),true);assert.equal(lib.validSchedule({...schedule,lunch:470}),false);
 const old=startState();delete old.schedule;assert.ok(lib.validFamily(old));assert.deepEqual(lib.scheduleOf(old),lib.defaultSchedule)
});
test('Az alvás kikapcsolva hagyja a vacsorát reggelig, régi napirendnél bekapcsolt marad',()=>{
 const schedule={...lib.defaultSchedule,sleepEnabled:false};
 for(const [time,index] of [['06:59',2],['07:00',0],['10:59',0],['11:00',1],['15:59',1],['16:00',2],['21:00',2],['23:59',2]]){
  const result=clock(new Date('2026-12-28T'+time+':00+01:00'),schedule);
  assert.equal(result.meal,index,time);assert.equal(result.late,false,time)
 }
 assert.equal(lib.validSchedule({...schedule,sleepEnabled:'false'}),false);
 const legacy={breakfast:420,lunch:660,dinner:960,sleep:1260};
 assert.equal(clock(new Date('2026-12-28T22:00:00+01:00'),legacy).meal,-1);
 assert.equal(lib.validSchedule(legacy),true)
});
test('Az alvás mód éjszakai témája és a kikapcsolt éjszakai kezelőszervek',()=>{
 assert.match(src('app.js'),/classList\.toggle\('night-mode',!!m&&state\(\)\.night\)/);
 assert.match(src('app.js'),/key==='chest'\|\|key==='hobbies'/);
 assert.match(src('journey.js'),/const sleepLocked=s\.night\?'disabled aria-disabled="true"':''/);
 assert.match(src('feedback.js'),/status==='future'\|\|s\.night\?' disabled':''/);
 assert.match(src('events.js'),/state\(\)\.night&&\['meal','menu','chest','hobbies','lesson','begin','restart','break','play'/);
 assert.match(src('parent.js'),/name="sleepEnabled"[\s\S]*Alvás bekapcsolása/);
 assert.match(src('parent.js'),/next\.sleepEnabled=values\.sleepEnabled==='on'/);
 assert.match(src('guide.js'),/sötét témára vált[\s\S]*kikapcsolhatod az alvást/);
 assert.match(src('app.js'),/navLabel[\s\S]*esc\(title\)/);
 assert.match(src('app.js'),/\['home','home',m\.pet\],\['book','book','Napló'\]/);
 assert.match(src('app.js'),/treasureBalance[\s\S]*icon\('star',32\)/);
 assert.match(src('first.css'),/\.night-mode\{[^}]*color-scheme:dark/);
 assert.match(src('first.css'),/\.night-mode \.sleepLocked\{filter:grayscale\(1\)/)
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
test('A tanulási bónusz nem naplózott nap, és jóváhagyott napokkal együtt befejezheti a tanulást',()=>{
 const p=p0();assert.equal(lib.grantLessonBonus(p,D,0),false);
 assert.ok(startLesson(p,'piano',D));assert.ok(lib.grantLessonBonus(p,D,0));
 assert.equal(progress(p,D).points,9);assert.equal(stats(p,D).streak,0);assert.deepEqual(p.entries,[]);
 p.entries.push(e(0,'c544',1,false));assert.equal(progress(p,D).points,9);
 assert.ok(approve(p,'s0',D,{day:D,meal:0}));assert.equal(p.learned.piano,D);assert.equal(p.course,null);
 assert.equal(stats(p,D).streak,1);assert.ok(p.activityPeriod.until-Date.now()<=lib.activityDuration);
 assert.ok(startLesson(p,'magic',D));assert.equal(progress(p,D).points,0)
});
test('A bónuszmezők érvényes 3-as mentésben opcionálisak, és átvihetők',()=>{
 const d=withSecondProfile(),[p,q]=d.profiles,key='kapiliget.family.v3';
 assert.ok(startLesson(p,'magic',D));assert.ok(lib.validFamily(d));
 p.bonusStars=10;assert.ok(lib.grantLessonBonus(p,D,1));
 const storage=new MemoryStorage({[key]:JSON.stringify(d)});
 const restored=JSON.parse(lib.importLocalStorage(lib.exportLocalStorage(storage))[key]);
 assert.equal(stats(restored.profiles[0],D).stars,20);
 assert.equal(progress(restored.profiles[0],D).points,9);assert.equal(stats(q,D).stars,10);
 assert.equal(progress(p,shift(D,2)).broken,true);
 assert.ok(startLesson(p,'magic',shift(D,2)));assert.equal(progress(p,shift(D,2)).points,0);
 p.bonusStars=-10;assert.equal(lib.validFamily(d),false);
 p.bonusStars=10;p.course.bonusDays=8;assert.equal(lib.validFamily(d),false)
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
test('Saját étel módosítása nem változtatja meg a napló mentett másolatát',()=>{
 const d=startState(),p=d.profiles[0],x={...lib.snapshot(foodById.c539),id:'u3',src:'family',reward:true,name:'Minta alma'};
 lib.editFood(d,x);p.entries=[{...e(),food:x.id,snapshot:lib.snapshot(x)}];
 lib.editFood(d,{...x,k:45});assert.equal(p.entries[0].snapshot.k,x.k);assert.ok(lib.validFamily(d));
});
test('Jutalmazhatóság módosítása nem írja át a régi napló csillagát és tápértékét',()=>{
 const d=startState(),p=d.profiles[0],f=foodById.c1185;
 assert.equal(lib.eligible(f),false);assert.equal(lib.eligible(foodById.c539),true);assert.equal(lib.eligible(foodById.water),true);
 p.entries=[{...e(0,f.id),id:'old',rewardStars:1,snapshot:lib.snapshot(f)}];
 const before=stats(p,D).stars,energy=summary(p.entries,id=>lib.extract(d,id)).kcal;
 const replacement={...lib.snapshot(f),src:'family',reward:true,k:999};
 lib.editFood(d,replacement);
 assert.equal(lib.eligible(lib.extract(d,f.id)),true);
 assert.equal(stats(p,D).stars,before);assert.equal(p.entries[0].noReward,false);
 assert.equal(p.entries[0].snapshot.k,f.k);assert.equal(summary(p.entries,id=>lib.extract(d,id)).kcal,energy);
 p.entries.push({...e(0,'snack-nutella',1,false),id:'new',noReward:!lib.eligible(foodById['snack-nutella'])});
 assert.equal(approve(p,'new'),true);assert.equal(stats(p,D).stars,before);assert.ok(lib.validFamily(d));
});
test('A kilenc nasi konkrét forrásértékei és jutalmazhatósága',()=>{
 const expected={
  'snack-chocolate':[597,9.9],'snack-nutella':[539,6.3],'snack-rudi':[339,11],
  'snack-chips':[518,4],'snack-cola':[45,0],'snack-icecream':[213,3.7],
  'snack-biscuit':[462,5.4],'snack-gummy':[379,2],'snack-pretzel':[373,10]
 };
 for(const [id,values] of Object.entries(expected)){
  const f=foodById[id];assert.deepEqual([f.k,f.pr],values);assert.equal(f.src,id);assert.equal(lib.eligible(f),false);
  assert.ok(src('diary.js').includes("'"+id+"':'https://"),id)
 }
 assert.equal(lib.eligible(foodById.c1227),true)
});
test('Új besorolások és víz: korábbi jutalom és szülői felülírás megmarad',()=>{
 const d=startState(),p=d.profiles[0];
 p.entries=[{...e(0,'water'),id:'old-water',noReward:true,rewardStars:0,snapshot:lib.snapshot(foodById.water)}];
 const before=stats(p,D).stars;
 p.entries.push({...e(0,'water',1,false),id:'new-water',meal:1,noReward:!lib.eligible(foodById.water)});
 assert.equal(approve(p,'new-water',D),true);
 assert.equal(stats(p,D).stars,before+1);
 assert.equal(p.entries[0].noReward,true);assert.equal(p.entries[0].rewardStars,0);
 lib.editFood(d,{...lib.snapshot(foodById.water),src:'family',reward:false});
 assert.equal(lib.eligible(lib.extract(d,'water')),false);
 assert.equal(p.entries[1].noReward,false);assert.equal(stats(p,D).stars,before+1);
 for(const id of ['c539','c635','c920','c1227','x-drink-yogurt','x-veg-soup'])assert.equal(lib.eligible(foodById[id]),true,id);
 for(const id of ['c190','x-cocoa','x-bacon','x-cornflakes','x-cake'])assert.equal(lib.eligible(foodById[id]),false,id);
 assert.ok(lib.validFamily(d))
});
test('Az új ételek azonosítója, hivatkozása és mintája rendelkezésre áll',()=>{
 const requested=['x-cocoa','x-honeybread','x-frenchtoast','x-bacon','x-cornflakes','x-croissant','x-cocoa-roll','x-curd-pastry','x-cinnamon-roll','x-hotdog','x-burger','x-fries','x-ketchup','x-mayo','x-shake','x-fried-cheese','x-schnitzel','x-pancake','x-semolina-milk','x-semolina-pasta','x-veg-soup','x-chicken-soup','x-fruit-soup','x-cake','x-drink-yogurt'];
 for(const id of requested){const f=foodById[id];assert.ok(f&&f.src==='example'&&f.example&&f.url.startsWith('https://'),id)}
 assert.equal(foodById['x-honeybread'].k,.8*265+.2*304);
 assert.equal(foodById['x-honeybread'].pr,.8*9+.2*.3);
 assert.equal(FOODS.filter(f=>f.name==='Főtt rizs').length,1)
});
test('Az ismeretlen növényi arány részadat marad a mentett naplóban is',()=>{
 const f=foodById['x-veg-soup'],entry={...e(0,f.id),snapshot:lib.snapshot(f)};
 const s=summary([entry],id=>foodById[id]);
 assert.equal(s.fv,0);assert.equal(s.fvMissing,1);
 assert.match(src('diary.js'),/s\.fvMissing.*tétel aránya ismeretlen/);
 assert.equal(summary([e(0,'water')],id=>foodById[id]).fvMissing,0)
});
test('A tanulási előnézet egyszer fut, a normál animáció és a csökkentett mozgás megmarad',()=>{
 const animateCode='function animate('+src('app.js').split('function animate(')[1].split('function stage(')[0];
 const run=Function('once','still',`
 let animId,frames=[],queue=[],now=0;
 const performance={now:()=>now},matchMedia=()=>({matches:still}),state=()=>({night:false}),previewState=()=>({mood:'happy',night:false,activity:'ball'}),meal=0,document={hidden:false};
 const cancelAnimationFrame=()=>{},requestAnimationFrame=cb=>(queue.push(cb),queue.length);
 const actor=(ctx,p,mood,act,t)=>frames.push(t),setScene=()=>{};
 ${animateCode}
 const canvas={isConnected:true,closest:()=>null,getContext:()=>({clearRect(){}})};
 animate(canvas,{},true,'ball',false,false,once);
 for(let i=1;i<=5&&queue.length;i++){now=i*600;queue.shift()(now)}
 return {frames,queued:queue.length};
 `);
 const single=run(true,false);assert.equal(single.frames.at(-1),2.4);assert.equal(single.queued,0);
 const normal=run(false,false);assert.equal(normal.queued,1);assert.ok(normal.frames.at(-1)>2.4);
 const reduced=run(true,true);assert.deepEqual(reduced.frames,[1.13]);assert.equal(reduced.queued,0);
 assert.match(src('journey.js'),/animate\(el,p,true,p\.course\.id,false,false,true\)/);
});
test('Az útmutató forrásai csak a szülői útvonalon jelennek meg',()=>{
 const code='function showReference('+src('diary.js').split('function showReference(')[1];
 const render=Function('showSources',`
 const me=()=>({year:null,entries:[],name:'Minta'}),ageAt=()=>null,viewDay='${D}',reference=()=>null,esc=x=>x;
 const summary=()=>({n:0}),food=()=>null,dateName=()=> 'Ma';
 const heading=x=>x,sub=x=>x,link=(x,y)=>y,back=()=>'';
 let output;const pop=x=>output=x;
 ${code}
 showReference('Egészségügyi útmutató',showSources);return output;
 `);
 assert.doesNotMatch(render(false),/Források és módszer|WHO · Healthy diet/);
 assert.match(render(true),/Források és módszer/);
 assert.match(src('events.js'),/protectedView\(\(\)=>showReference\('Egészségügyi útmutató',true\)\)/);
});
test('V2 állás, ovis jel, korábbi saját étel, tárgy, csillag és megtanult hobbi átvétele',()=>{
 const d=startState(),p=series(3);p.seed=3;p.wear=[1,21,null];p.owned=[1,21];p.learned={ball:D};
 d.profiles=[p];d.custom=[{...lib.snapshot(foodById.c544),ico:'banana',id:'u44',src:'family',reward:true}];d.ver=2;d.showSausage=false;
 const v=lib.upgrade(d);assert.ok(lib.validFamily(v));assert.equal(v.profiles[0].wear.length,6);assert.equal(v.custom[0].ico,'c544');
 assert.equal(stats(v.profiles[0],D).stars,12);assert.ok(v.profiles[0].learned.ball);assert.equal(v.profiles[0].entries[0].meal,-1)
});
test('Mind a 197 ételhez betölthető, különböző rajz, három paprikaszín',()=>{
 const colors=new Map(),draws=[];
 for(const f of FOODS){
  let a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},clearRect(){},save(){},restore(){},translate(...b){a.push(b)}};
  assert.equal(lib.artCode(f),f.id);lib.foodArt(ctx,f.id);assert.ok(a.length);draws.push(JSON.stringify(a));colors.set(f.id,a.map(t=>t[0]))
 }
 assert.equal(new Set(draws).size,197);
 assert.ok(colors.get('c471').includes('#ff4747'));assert.ok(colors.get('c469').includes('#44b947'));assert.ok(colors.get('c474').includes('#ffcc40'))
});
test('Hat felszerelési hely és a spórolást igénylő hat kiskedvenc',()=>{
 const p=series(30),d=startState();d.profiles=[p];for(let id of [1,22,60,66,79,85])assert.ok(buy(p,id,D));
 assert.deepEqual(p.wear,[1,22,60,66,79,85]);assert.ok(lib.validFamily(d));
 const pets=lib.shop.filter(i=>i.group===2&&i.i>=20&&i.i<=27);assert.equal(pets.length,8);assert.ok(pets.every(i=>i.price>=10));
 assert.ok(toggle(p,85));assert.equal(p.wear[5],null);assert.equal(p.wear[4],79);
});
test('Új játékos 10 csillaggal indul, régi 3.0-s és 1.0-s állás kezdőkerete érintetlen marad',()=>{
 const d=startState(),fresh=p0();
 assert.equal(d.profiles.length,1);assert.equal(d.profiles[0].name,'Én');assert.equal(d.profiles[0].pet,'Kapi');assert.equal(d.requireApproval,true);
 assert.equal(d.soundEnabled,true);
 assert.equal(stats(fresh,D).stars,10);
 assert.equal(stats(d.profiles[0],D).stars,10);assert.equal(d.profiles[0].wear[4],null);
 assert.ok(buy(fresh,40,D));assert.equal(stats(fresh,D).stars,5);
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
test('Felolvasás névvel, hangulattal és tanulással, haladási számok nélkül',()=>{
 const p=series(2);startLesson(p,'guitar',shift(D,-1),false,0);
 for(const [meal,word] of [[0,'boldog'],[1,'éhes'],[-1,'alszik']]){
  const copy=lib.narration(p,stats(p,D,meal),progress(p,D));
  for(const wordOrName of [p.name,p.pet,word,'Gitározás'])assert.ok(copy.includes(wordOrName),copy);
  assert.doesNotMatch(copy,/egészséges nap|Még \d|Egyél valami/)
 }
 assert.match(lib.narration(p,stats(p,D),null),/nem tanul új tevékenységet/);
 assert.doesNotMatch(lib.narration(p,stats(p,D),null),/választhatsz/)
 p.activity=null;p.activityPeriod=null;assert.doesNotThrow(()=>lib.narration(p,stats(p,D),null))
});
test('A 26 tanulási bemutató éjszaka és éhesen is a választott mozdulatot mutatja',()=>{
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
 assert.match(src('notice.js'),/firstVisit\(\)/);
 assert.match(src('guide.js'),/gameStore\.guideSeen\(\)/);
 assert.match(src('guide.js'),/setTimeout\(dismissNotice,ms\)/);
 assert.match(src('journey.js'),/preview\(p,true,id,true\)/);
 assert.match(src('parent.js'),/Jelem/);assert.match(src('parent.js'),/name="year"/);
 assert.doesNotMatch(src('parent.js'),/name="month"|name="date"|Ovis jel/);
 assert.match(src('parent.js'),/resetStep2/);assert.match(src('parent.js'),/gameStore\.reset\(\)/);assert.match(src('diary.js'),/Tényleg megettem!/);
 assert.match(src('guide.js'),/legfeljebb 5 perc/);assert.doesNotMatch(src('guide.js'),/következő napszakváltásig|Mai tanulás|Mai kaland|Gitározás 9 energia/)
 assert.doesNotMatch(src('journey.js'),/Már kaptál 3 csillagot/)
 const adult=src('parent.js').split('function adultHome(){')[1].split('function timeText')[0];
 assert.match(adult,/Egészségügyi útmutató/); assert.doesNotMatch(adult,/Képes bemutató újra|<h3>Ételek|Jóváhagyás|Felolvasás/);
 assert.match(adult,/<h3>Beállítások<\/h3>/);assert.doesNotMatch(adult,/action green/);
 const remove=src('events.js').split("case 'remove':")[1].split("case 'erase':")[0];
 assert.doesNotMatch(remove,/\bgate\s*\(/);assert.match(src('events.js'),/case 'erase':if\(e&&save\(p=>revise\(p,k,null\)\)\)/);
 assert.match(src('feedback.js'),/const dayparts=\['sunrise','noon','sunset'\]/);
 assert.match(src('journey.js'),/sunCount/);assert.match(src('guide.js'),/beam\.style\.pointerEvents=interactive\?'auto':'none'/);
 assert.match(src('guide.js'),/state\(\)\.awake,'',true/);
 assert.doesNotMatch(src('backup.js'),/savedkey|makeKey|Visszaállítási kulcs/);
 assert.match(src('backup.js'),/gameStore\.exportBackup\(\)/);assert.match(src('backup.js'),/gameStore\.restore\(entries\)/)
});
test('Letisztult címkék, ceruzás szerkesztés és szürke előnézetek',()=>{
 assert.doesNotMatch(src('journey.js'),/btn\('colors'/);
 assert.match(src('journey.js'),/<span class="tag">Tanulás<\/span>/);
 assert.match(src('journey.js'),/<h2>Mit tanuljak\?<\/h2>/);
 assert.doesNotMatch(src('diary.js'),/jóváhagyott ételek|Becsült (?:rész)?összeg/);
 assert.match(src('app.js'),/pop\(heading\(i\.name\)\+stage\(\)\+/);
 assert.match(src('journey.js'),/stage\(known\?'':'lockedActivityPreview'\)/);
 assert.match(src('first.css'),/\.lockedActivityPreview\{filter:grayscale\(1\)\}/);
 assert.match(src('journey.js'),/if\(known\)action=s\.night\?sub/);
 assert.match(src('events.js'),/case 'play':\s*if\(meal<0\)/)
});
test('Középre zárt állapotjelzések, alaptevékenység és új pixelgrafikás tartalmak',()=>{
 assert.match(src('journey.js'),/mood=s\.night\?'Alszik':s\.awake\?'Boldog':'Éhes'/);
 assert.match(src('journey.js'),/currentActivity=s\.night\?null:\(s\.awake\|\|active==='brush'\?act:null\)\|\|hobbies\.rest/);
 assert.match(src('first.css'),/\.home \.statusline\{[^}]*justify-content:flex-end/);
 assert.equal(lib.hobbyRows.length,27);
 assert.deepEqual(lib.shop.slice(86,97).map(i=>[i.id,i.name,i.group,i.i]),[
  [86,'Csíkos focimez',0,20],[87,'Focilabdás nyaklánc',1,20],
  [88,'Majom, az ugráló kedvenc',2,26],[89,'Repkedő kismadár',2,27],
  [90,'Karácsonyfa',2,28],[91,'Telefon',2,29],[92,'Laptop',2,30],
  [93,'Számítógép',2,31],[94,'Tablet',2,32],
  [95,'Videós baseballsapka',3,10],[96,'AI-sapka',3,11]
 ]);
 for(const [id,name,group,i] of [[0,'Matrózpóló',0,0],[20,'Szívmedál',1,0],[40,'Strandlabda',2,0],[60,'Pihe, a nyuszi',2,20],[65,'Panda, a kispanda',2,25],[66,'Alma',3,0],[75,'Cicafül',3,9],[76,'Virágváros',4,0],[79,'Gyerekszoba',4,3],[80,'Pillangó',5,0],[85,'Aranycsillám',5,5]])assert.deepEqual([lib.shop[id].name,lib.shop[id].group,lib.shop[id].i],[name,group,i]);
 for(const [id] of lib.hobbyRows.slice(-5))assert.ok(lib.icon(lib.hobbies[id].ico).includes('<path'),id);
 for(const id of ['ball','keepup','bouquet','boardgame','dollhouse','pancake','balloon','piano','goalcelebrate','space','brush']){
  const frame=t=>{const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(...b){a.push(b)},rotate(...b){a.push(b)},setTransform(...b){a.push(b)},scale(...b){a.push(b)}};lib.actor(ctx,p0(),'happy',id,t);return JSON.stringify(a)};
  assert.notEqual(frame(1),frame(1.42),id)
 }
});
test('Nyolckarakteres nevek, a főoldali hangszóró és tömör tanulási előnézetek',()=>{
 assert.match(src('parent.js'),/name="name" maxlength="8"/);
 assert.match(src('parent.js'),/name="pet" required maxlength="8"/);
 assert.match(src('parent.js'),/changes\.pet\.length>8/);
 assert.match(src('parent.js'),/name\.length>8/);
 assert.doesNotMatch(src('app.js'),/profileHead[\s\S]{0,250}sayBtn/);
 assert.match(src('journey.js'),/class="scene homeScene"[\s\S]*sceneTouch[\s\S]*sayBtn\(narration\(m,s,c\)\)/);
 assert.match(src('journey.js'),/sunCount\(h\.need\/3\)\+' egészséges nap kell'/);
 assert.doesNotMatch(src('journey.js'),/Bemutató ·/);
 assert.match(src('first.css'),/\.studying \.stage\{filter:grayscale\(1\)\}/);
 assert.match(src('first.css'),/@media\(max-width:430px\)[\s\S]*\.profileHead \.name>\.pix\{width:24px;height:24px\}/)
});
test('A hangok alapból be vannak kapcsolva, éjjel és szülői tiltáskor minden útvonal néma',()=>{
 const d=startState(),old={...d};delete old.soundEnabled;
 assert.equal(lib.soundAllowed(d,false),true);
 assert.equal(lib.soundAllowed(old,false),true);
 assert.equal(lib.soundAllowed(d,true),false);
 assert.equal(lib.soundAllowed({...d,soundEnabled:false},false),false);
 assert.equal(lib.soundAllowed({...d,soundEnabled:false},true),false);
 assert.equal(lib.validFamily(old),true);
 assert.equal(lib.validFamily({...d,soundEnabled:false}),true);
 assert.equal(lib.validFamily({...d,soundEnabled:'ki'}),false);
 const app=src('app.js'),voice=src('voice.js'),events=src('events.js');
 assert.match(src('parent.js'),/btn\('soundToggle',icon\('sound',24\)\+'Hangok · '\+\(data\.soundEnabled===false\?'ki':'be'\)/);
 assert.match(events,/case 'soundToggle':protectedView\(\(\)=>\{[\s\S]*d\.soundEnabled=d\.soundEnabled===false[\s\S]*speechSynthesis\?\.cancel\(\)/);
 assert.match(app,/const sayBtn=s=>\{[\s\S]*soundAllowed\(data,state\(\)\.night\)[\s\S]*disabled aria-disabled="true"/);
 assert.match(app,/function speak\(str,quiet=false\)\{\s*if\(!soundAllowed\(data,state\(\)\.night\)\)/);
 assert.match(app,/if\(!soundAllowed\(data,s\.night\)\)\{reading=false;window\.speechSynthesis\?\.cancel\(\)\}/);
 assert.match(voice,/if\(!soundAllowed\(data,state\(\)\.night\)\|\|!ev\.isPrimary/);
 assert.match(src('base.css'),/\.speak:disabled\{filter:grayscale\(1\);opacity:\.55/);
 for(const file of ['journey.js','diary.js','guide.js'])assert.match(src(file),/sayBtn\(/)
});
test('Kalandra fel felirat, tanulásikon és kért naplómagyarázat',()=>{
 assert.match(src('journey.js'),/const title=h\?h\.name:'Kalandra fel!'/);
 assert.match(src('journey.js'),/icon\(h\?\.ico\|\|'learn',41\)/);
 assert.match(src('guide.js'),/Itt tudod visszanézni miket ettél, mennyi tápértéket vittél be és módosíthatod is az egyes tételeket\./)
});
test('A főoldal az aktuális játék és a tanulás nevét egymástól függetlenül mutatja',()=>{
 const code='function homePage('+src('journey.js').split('function homePage(')[1].split('function interruption(')[0];
 const render=Function('p','progress','activeActivity','hobbies','stats',`
 const day='${D}',meal=0,meals=[{action:'Reggelizem'}],el={};
 const icon=(name)=>'['+name+']',aria=()=>'',esc=x=>x,sayBtn=()=>'',narration=()=>'',animate=()=>{},think=()=>{};
 const btn=(action,text)=>'<button data-go="'+action+'">'+text+'</button>',currentClock=()=>({late:false});
 const rewardInfo=()=>({remaining:3}),mealStrip=()=>'',sunCount=()=>'',progressBar=()=>'',interruption=()=> 'RESTART_INLINE';
 ${code}
 homePage(p,stats(p,day,meal),el);return el.innerHTML;
 `);
 const p=p0();p.learned.guitar=D;lib.activateActivity(p,'guitar',D,0);
 let html=render(p,progress,lib.activeActivity,lib.hobbies,stats);
 assert.match(html,/Lustálkodik/);assert.doesNotMatch(html,/Gitározik/);
 assert.match(html,/thinkLayer/,'éhes, lustálkodó Kapi gondolkodhat');
 p.entries.push(e(0,'c539'));html=render(p,progress,lib.activeActivity,lib.hobbies,stats);
 assert.match(html,/Gitározik/);assert.match(html,/<strong>Kalandra fel!<\/strong>/);
 assert.doesNotMatch(html,/thinkLayer/,'tevékenység közben nem unatkozik');
 {const fed=structuredClone(p);fed.activity='rest';fed.activityPeriod=null;assert.doesNotMatch(render(fed,progress,lib.activeActivity,lib.hobbies,stats),/thinkLayer/,'#3: jóllakott, pihenő Kapi nem gondol ételre')}
 assert.ok(startLesson(p,'ball',D));html=render(p,progress,lib.activeActivity,lib.hobbies,stats);
 assert.match(html,/Gitározik/);assert.match(html,/<strong>Labdázás<\/strong>/);
 p.course.start=shift(D,-2);html=render(p,progress,lib.activeActivity,lib.hobbies,stats);
 assert.match(html,/data-go="break"/);assert.match(html,/Kimaradt egy nap\. Újrakezded\?/);assert.doesNotMatch(html,/Megszakadt a sorozat|RESTART_INLINE/);
 assert.match(src('events.js'),/case 'break':pop\(heading\('Folytassuk\?'\)\+interruption\(state\(\)\)/);
});
test('PIN-ablak követi a mobil billentyűzet látható területét, a csillag éjjel színesen inaktív',()=>{
 assert.match(src('app.js'),/classList\.toggle\('pinGate',pinGate\)/);
 assert.match(src('app.js'),/visualViewport\?\.addEventListener\('resize',syncPinViewport\)/);
 assert.match(src('app.js'),/visualViewport\?\.addEventListener\('scroll',syncPinViewport\)/);
 assert.match(src('app.js'),/if\(pinGate\)requestAnimationFrame\(syncPinViewport\)/);
 assert.match(src('parent.js'),/requestAnimationFrame\(syncPinViewport\)/);
 assert.match(src('first.css'),/dialog\.pinGate\{[^}]*overflow-y:auto/);
 assert.match(src('first.css'),/\.pinGate #gate>\[type=submit\]\{position:sticky/);
 assert.match(src('first.css'),/\.profileHead\{[^}]*flex:0 0 auto/);
 const header=src('app.js').split('const s=state();')[1].split("$('nav').innerHTML=")[0];
 assert.match(header,/btn\('chest'[\s\S]*aria-disabled="true"/);
 assert.doesNotMatch(header,/sleepLocked|disabled aria-disabled/);
 assert.match(src('guide.js'),/Itt látszik a profilom, de ne aggódj, mindent meg tudtok változtatni\./);
 assert.match(src('guide.js'),/kép bal alsó sarkában lévő hangszóró/)
});
test('Az új PIN tömör mobilablakban két mezővel és elérhető megerősítéssel jelenik meg',()=>{
 const gate=src('parent.js').split('function adultHome(){')[0],toast=src('guide.js').split('function msg(')[1].split('function howItWorks')[0];
 assert.match(gate,/Válassz egy 4–6 jegyű PIN-t, majd írd be újra/);
 assert.match(gate,/class="pinClose" data-go="close"/);
 assert.doesNotMatch(gate,/Egy felnőtt válasszon saját/);
 assert.match(src('first.css'),/dialog\.pinGate\{[^}]*padding:10px 12px/);
 assert.match(src('first.css'),/\.pinGate #gate\{gap:12px\}/);
 assert.match(src('first.css'),/\.pinGate #gate label\{gap:4px/);
 assert.match(src('first.css'),/\.pinGate #gate input\{min-height:44px/);
 assert.match(src('first.css'),/\.pinGate #gate>\[type=submit\]\{position:sticky[^}]*min-height:48px/);
 assert.doesNotMatch(src('first.css'),/box-shadow:0 -8px 10px var\(--paper\)/);
 assert.match(src('guide.js'),/Itt tudsz új tevékenységeket tanítani nekem, ehhez több napi elhivatott egészséges életmódra van szükség\./);
 assert.match(src('guide.js'),/Minden egészséges étkezés után csillagokat kapsz, amiből tudsz nekem új dolgokat vásárolni\./);
 assert.match(src('guide.js'),/msg\('Részletes kézikönyv','book',14500,true\)/);
 assert.ok(toast.includes("<strong>'+esc(message)+'</strong>"));
 assert.doesNotMatch(toast,/Hogyan működik/)
});
test('A Jó éjszakát ablak Napirend gombja a szülői PIN-védett útvonalat használja',()=>{
 const events=src('events.js'),sleep=events.split("case 'sleep':")[1].split("case 'pet':")[0];
 assert.match(sleep,/btn\('schedule',icon\('lock',24\)\+'Napirend'\)/);
 assert.doesNotMatch(sleep,/btn\('book'/);
 assert.match(events,/case 'schedule':protectedView\(scheduleDialog\);break/);
 assert.match(src('parent.js'),/function protectedView\(fn\)\{[\s\S]*else gate\('Felnőtt jóváhagyása szükséges\.'/)
});
test('Az első bemutató képkoppintása alváskor is szíveket mutat ébresztés nélkül',()=>{
 const frame=petting=>{
  const out=[],ctx={fillRect(...args){out.push([this.fillStyle,...args])},save(){},restore(){},translate(){},rotate(){},setTransform(){},scale(){}};
  lib.actor(ctx,p0(),'sleep','',.8,petting);return out
 };
 assert.notDeepEqual(frame(false),frame(true));
 assert.match(src('guide.js'),/animate\(\$\('\.scene canvas'\),me\(\),state\(\)\.awake,'',true,true\)/);
 assert.match(src('app.js'),/petting&&t<1\.6&&\(!night\|\|petAtNight\)/)
});
test('A 2-es focimez zöld-fehér csíkjai és a dekázás labdaíve megjelenik',()=>{
 const pixels=render=>{const a=[],ctx={fillRect(...b){a.push([this.fillStyle,...b])},save(){},restore(){},translate(){},rotate(){},setTransform(){},scale(){}};render(ctx);return a};
 const jersey=pixels(ctx=>lib.itemArt({getContext:()=>ctx},86));
 assert.ok(jersey.some(([color])=>color==='#87dc72'));
 assert.ok(jersey.some(([color])=>color==='#fffbed'));
 assert.ok(jersey.some(([color,x,y])=>color==='#248966'&&x===49&&y===70));
 const ballBounds=t=>{
  const blue=pixels(ctx=>lib.actor(ctx,p0(),'happy','keepup',t)).filter(([color])=>color==='#69d9fc');
  assert.ok(blue.length>0);
  return [Math.min(...blue.map(([,x])=>x)),Math.min(...blue.map(([, ,y])=>y)),Math.max(...blue.map(([,x])=>x)),Math.max(...blue.map(([, ,y])=>y))];
 };
 assert.notDeepEqual(ballBounds(1),ballBounds(1.2));
});
test('Profilbeállítások külön blokkban, a naplóból PIN nélkül nyitható a mennyiségi útmutató',()=>{
 const parent=src('parent.js').split('function adultHome(){')[1].split('function timeText')[0];
 assert.ok(parent.indexOf('<h3>Profilok</h3>')<parent.indexOf('<h3>Beállítások</h3>'));
 assert.match(parent,/<h3>Profilok<\/h3>[\s\S]*btn\('addProfile'/);
 assert.match(parent,/btn\('installApp',icon\('home',24\)\+'Offline appként telepítés'/);
 const diary=src('diary.js').split('function journal(){')[1].split('function review')[0];
 assert.match(diary,/btn\('journalGuide',icon\('bulb',23\)\+'Ezt érdemes tudnod'/);
 assert.match(src('diary.js'),/function showChildInfo\(\)[\s\S]*esc\(text\)[\s\S]*sayBtn\(text\)/);
 assert.match(src('diary.js'),/function showReference\(title='Egészségügyi útmutató',showSources=false\)/);
 assert.match(src('events.js'),/case 'journalGuide':showChildInfo\(\);break/);
 assert.doesNotMatch(src('events.js').split("case 'journalGuide':")[1].split("case 'installApp':")[0],/protectedView|gate\(/)
 assert.match(src('events.js'),/case 'installApp':protectedView\(showInstallInstructions\)/)
});
test('A PWA manifest, ikonok és beépített erőforrások a GitHub Pages alútvonalára készülnek',()=>{
 const manifest=JSON.parse(src('manifest.json')),template=src('index.tpl'),build=src('build.cjs'),install=src('install.js');
 assert.equal(manifest.id,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
 assert.equal(manifest.display,'standalone');
 assert.deepEqual(manifest.icons.map(icon=>icon.sizes),['192x192','512x512','512x512']);
 assert.match(template,/href="\.\/manifest\.webmanifest"/);
 assert.match(template,/apple-mobile-web-app-capable/);
 assert.match(build,/['"]guide','install','voice'/);
 assert.match(build,/manifest\.webmanifest/);assert.match(build,/icon-512-maskable\.png/);
 const preview=src('preview.cjs');
 for(const asset of ['manifest.webmanifest','sw.js','icon.svg','icon-192.png','icon-512.png','icon-512-maskable.png','apple-touch-icon.png'])assert.ok(preview.includes(asset),asset);
 assert.match(preview,/application\/manifest\+json/);
 assert.match(install,/navigator\.serviceWorker\.register\('\.\/sw\.js',\{scope:'\.\/'\}\)/);
 assert.match(install,/registration\.update\(\)/);
 assert.match(install,/beforeinstallprompt/);
 assert.match(install,/Safari/);assert.match(install,/Főképernyőhöz adás/);
 assert.match(install,/Megnyitás webappként/);
 assert.match(install,/A telepítés nem módosítja a böngésző mentését/);
 assert.doesNotMatch(install,/localStorage\.setItem|localStorage\.removeItem/);
 const oldSave=startState();delete oldSave.schedule;delete oldSave.profiles[0].activityPeriod;
 assert.equal(oldSave.ver,3);assert.ok(lib.validFamily(oldSave));
 assert.match(src('guide.js'),/scheduleInstallNotice\(14800\)/);
 assert.match(src('guide.js'),/scheduleInstallNotice\(5300\)/);
 const svg=pwaIcon.svg(),png=pwaIcon.png(192),large=pwaIcon.png(512),maskable=pwaIcon.png(512,true);
 assert.match(svg,/<svg[^>]+shape-rendering="crispEdges"/);
 assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.equal(png.readUInt32BE(16),192);assert.equal(png.readUInt32BE(20),192);
 assert.equal(large.readUInt32BE(16),512);assert.equal(large.readUInt32BE(20),512);
 assert.notDeepEqual(maskable,large);
 // Közeli Kapi-fej: a játék rajzolójából, kitölti a négyzetet; a maskable változatban az arc a 80%-os biztonsági körön belül van.
 const any=pwaIcon.grid(),mk=pwaIcon.grid(true),bg=pwaIcon.background,flat=g=>g.flat();
 assert.equal(any.length,64);assert.equal(mk.length,96);assert.match(svg,/viewBox="0 0 64 64"/);
 assert.ok(flat(any).filter(c=>c!==bg).length/flat(any).length>.75,'a fej kitölti az ikont');
 assert.ok(flat(any).every(c=>/^#[0-9a-f]{6}$/i.test(c)),'átlátszatlan, iOS-en sem lesz fekete sarok');
 for(const color of ['#301d29','#ff9b88','#bf6337'])assert.ok(flat(any).includes(color),color);
 const inside=(g,color)=>g.every((row,y)=>row.every((c,x)=>c!==color||Math.hypot(x+.5-g.length/2,y+.5-g.length/2)<=g.length*.4));
 assert.ok(inside(mk,'#301d29')&&inside(mk,'#ff9b88'),'szem és pofapír a biztonsági körben');
 assert.ok(!flat(any).includes('#437943'),'a test árnyéka nem került az ikonra');
 assert.ok(mk[95].every(c=>c===bg),'a maskable ikon alján nincs test, csak a fej');
});
test('A service worker Pages-alútvonalon menti az appot, offline tartalmat ad és frissíti a gyorsítótárat',async()=>{
 const handlers={},scope='https://example.test/Kapi-liget/',stores=new Map();
 let online=true,networkCalls=0,claimed=false,skipped=false,lastFetchCache='';
 class FakeResponse{
  constructor(body,{status=200,type='basic'}={}){this.body=body;this.status=status;this.ok=status>=200&&status<300;this.type=type}
  clone(){return new FakeResponse(this.body,{status:this.status,type:this.type})}
  async text(){return this.body}
  static error(){return new FakeResponse('',{status:0,type:'error'})}
 }
 class FakeRequest{
  constructor(input,options={}){
   this.url=new URL(typeof input==='string'?input:input.url||input.href,scope).href;
   this.method=options.method||input.method||'GET';this.cache=options.cache||input.cache||'default';
   this.mode=options.mode||input.mode||'cors'
  }
 }
 const cacheKey=request=>new URL(typeof request==='string'?request:request.url,scope).href;
 class FakeCache{
  constructor(){this.values=new Map()}
  async addAll(requests){for(const request of requests){assert.equal(request.cache,'reload');const url=cacheKey(request);this.values.set(url,new FakeResponse('precache '+new URL(url).pathname))}}
  async match(request){return this.values.get(cacheKey(request))||null}
  async put(request,response){this.values.set(cacheKey(request),response)}
 }
 const caches={
  async open(name){if(!stores.has(name))stores.set(name,new FakeCache());return stores.get(name)},
  async keys(){return [...stores.keys()]},
  async delete(name){return stores.delete(name)}
 };
 const self={
  registration:{scope},clients:{async claim(){claimed=true}},
  addEventListener(name,handler){handlers[name]=handler},
  async skipWaiting(){skipped=true}
 };
 const fetch=async(request,options={})=>{
  networkCalls++;lastFetchCache=options.cache||'';
  if(!online)throw Error('offline');
  return new FakeResponse('network '+request.url)
 };
 vm.runInNewContext(src('sw.js').replace('__BUILD_ID__','test-build'),{self,caches,fetch,URL,Request:FakeRequest,Response:FakeResponse});
 const waitFor=async(name,detail={})=>{
  let task;handlers[name]({...detail,waitUntil(promise){task=promise}});
  await task
 };
 await waitFor('install');
 assert.ok(skipped);assert.ok(stores.has('kapiliget-shell-test-build'));
 const cachedShell=await stores.get('kapiliget-shell-test-build').match(scope);
 assert.match(await cachedShell.text(),/precache .*Kapi-liget/);
 stores.set('kapiliget-shell-old',new FakeCache());
 await waitFor('activate');assert.ok(claimed);assert.deepEqual(await caches.keys(),['kapiliget-shell-test-build']);
 const fetchRequest=async(url,mode='navigate')=>{
  let response;handlers.fetch({request:{method:'GET',mode,url},respondWith(promise){response=promise}});
  assert.ok(response,'in-scope GET should be handled');return response
 };
 online=false;
 assert.match(await (await fetchRequest(scope)).text(),/precache .*Kapi-liget/);
 const callsBefore=networkCalls;
 assert.match(await (await fetchRequest(new URL('./icon.svg',scope).href,'same-origin')).text(),/precache .*icon\.svg/);
 assert.equal(networkCalls,callsBefore);
 online=true;
 assert.equal(await (await fetchRequest(scope)).text(),'network '+scope);
 assert.equal(lastFetchCache,'no-cache');
 online=false;
 assert.equal(await (await fetchRequest(scope)).text(),'network '+scope);
 let intercepted=false;
 handlers.fetch({request:{method:'GET',mode:'navigate',url:'https://example.test/other/'},respondWith(){intercepted=true}});
 assert.equal(intercepted,false)
});
test('#3: a napló külön összegzi az egészséges és a nem egészséges kalóriát',()=>{
 const rows=[e(0,'c544'),e(1,'virsli'),{...e(2,'c539'),approved:false},{...e(3,'c544'),amount:null}].map((a,i)=>({...a,id:'n'+i}));
 const s=lib.summary(rows,id=>foodById[id]);
 assert.equal(s.n,2);assert.equal(s.missing,1);
 assert.ok(s.healthy>0&&s.other>0);assert.ok(Math.abs(s.healthy+s.other-s.kcal)<1e-9);
 assert.equal(s.healthy,lib.kcal(rows[0],foodById.c544));assert.equal(s.other,lib.kcal(rows[1],foodById.virsli));
 assert.match(src('diary.js'),/\$\{icon\('smile',16\)\}Egészséges · ≈ \$\{fmt\(s\.healthy,1\)\} kcal/,'mosoly a kapszulában');
 assert.match(src('diary.js'),/icon\('smile',14\)\+'Egészséges<\/span> · '/,'mosoly a bejegyzésben');
assert.doesNotMatch(src('diary.js'),/' tétel'\)/,'a tételszám nem külön sor');
 assert.match(src('diary.js'),/<div class="kcalHead"><span>\$\{rows\.length\} tétel<\/span>/,'a fejléc bal oldalán a tételszám, nem a „Ma”');
 assert.match(src('diary.js'),/'frame'\+\(e\.noReward\?'':' rewardFood'\)/);
 assert.match(src('first.css'),/\.list button\.frame\.rewardFood\{background:#e2f5df\}|\.list button\.frame\.rewardFood\{/);
});
test('#3: a régi mentésekben elrejtett virsli egyszer visszakerül, utána újra törölhető',()=>{
 const d=startState();delete d.virsliRestored;d.hidden=['virsli','c544'];
 assert.equal(lib.validateAndRepairFamily(d),true);
 assert.deepEqual(d.hidden,['c544']);assert.equal(d.virsliRestored,true);assert.ok(lib.validFamily(d));
 d.hidden.push('virsli');assert.equal(lib.validateAndRepairFamily(d),false);assert.deepEqual(d.hidden,['c544','virsli'],'a szülő újbóli törlése megmarad');
 assert.equal(lib.validFamily({...startState(),virsliRestored:false}),false);
 assert.deepEqual(lib.migrate({who:0,profiles:[]}).hidden,[]);
 const v2=lib.upgrade({ver:2,who:0,profiles:[],custom:[]});assert.deepEqual(v2.hidden,[]);assert.equal(v2.virsliRestored,true);
});
test('#3: nyolc bundaszín, a szín 24 óránként egyszer változhat',()=>{
 assert.deepEqual(lib.furs,['Barna','Szürke','Fehér','Fekete','Rózsa','Kék','Világos','Lila']);
 assert.deepEqual(lib.furTitles.slice(4),['Rózsaszín','Világoskék','Világosbarna','Világoslila']);
 assert.match(src('parent.js'),/<small>\$\{s\}<\/small>`,k===p\.fur,furTitles\[k\]/);
 assert.equal(lib.coats.length,lib.furs.length);assert.ok(lib.coats.every(c=>c.length===5&&c.every(x=>/^#[0-9a-f]{6}$/.test(x))));
 const d=startState(),p=d.profiles[0],now=1_800_000_000_000;
 assert.equal(lib.furWait(p,now),0,'új profilnál nincs várakozás');
 p.fur=7;p.furAt=now;assert.ok(lib.validFamily(d));
 assert.equal(lib.furWait(p,now+1000),86400000-1000);assert.equal(lib.furWait(p,now+86400000),0);
 assert.equal(lib.furWait({furAt:now+5*86400000},now),86400000,'jövőbeli időbélyeg legfeljebb egy napig zár');
 p.furAt=-1;assert.equal(lib.validFamily(d),false);p.furAt=now;p.fur=8;assert.equal(lib.validFamily(d),false);
 const parent=src('parent.js');
 assert.match(parent,/if\(furChanged&&furWait\(existing\)>0\)\{error\.textContent='A szőrszín legközelebb '/);
 assert.match(parent,/furChanged\?\{furAt:Date\.now\(\)\}:\{\}/);
 assert.doesNotMatch(parent,/petOnly[^\n]*furWait/,'a korlát a szülői szerkesztőre is vonatkozik');
});

test('A v1, v2 és többprofilos v3 mentés egy közös archívumban is visszaállítható',()=>{
 const d=startState();
 d.profiles.push(profile('Próba','Minta','flower'));d.who=1;
 d.pin={salt:Array(16).fill(3),check:Array(32).fill(4)};
 d.requireApproval=false;d.soundEnabled=false;d.rev=8;
 const food={id:'u1',name:'Mintafogás',src:'family',ico:'c544',group:'Házi receptek',unit:'adag',size:50,base:'g',k:99,pr:null,fv:0,reward:true};
 d.custom.push(food);
 d.profiles[1].entries.push({id:'minta',day:D,meal:1,approved:true,noReward:false,food:food.id,amount:1,mode:'count',snapshot:{...food,k:75}});
 const v2=startState();v2.ver=2;v2.profiles[0].wear.splice(-3);
 const entries={'kapiliget.prototype.v1':JSON.stringify({who:0,profiles:[{entries:[],best:0,learned:{}}]}),
  'kapiliget.family.v2':JSON.stringify(v2),'kapiliget.family.v3':JSON.stringify(d),'kapiliget.guide.v4':'seen'};
 const source=new MemoryStorage({...entries,'kapiliget-admin.requests.v1':'private'});
 const target=new MemoryStorage({'kapiliget-admin.requests.v1':'keep',other:'keep'});
 const imported=lib.importLocalStorage(lib.exportLocalStorage(source));
 assert.deepEqual(imported,entries);lib.restoreLocalStorage(target,imported);
 assert.deepEqual(Object.fromEntries(target.values),{...entries,'kapiliget-admin.requests.v1':'keep',other:'keep'})
});
test('Sikertelen visszaállítás után minden korábbi kulcs és érték megmarad',()=>{
 const initial={'kapiliget.family.v3':JSON.stringify(startState()),'kapiliget.guide.v4':'seen','kapiliget-admin.pin.v1':'keep',other:'keep'};
 const target=new MemoryStorage(initial);
 target.setItem=function(k,v){
  if(k==='kapiliget.extra')throw Error('Megtelt');
  MemoryStorage.prototype.setItem.call(this,k,v)
 };
 assert.throws(()=>lib.restoreLocalStorage(target,{'kapiliget.guide.v4':'new','kapiliget.extra':'test'}),/Megtelt/);
 assert.deepEqual(Object.fromEntries(target.values),initial)
});

test('A helyi tároló a legújabb mentést választja és az első íráskor v3-at ment',()=>{
 const first=JSON.stringify({who:0,profiles:[{entries:[],best:0,learned:{}}]});
 const memory=new MemoryStorage({'kapiliget.prototype.v1':first}),store=lib.localGameStore(()=>memory);
 assert.equal(store.load().state.profiles[0].seed,3);
 const old=startState();old.ver=2;old.profiles[0].wear.splice(-3);old.profiles[0].pet='Minta';
 memory.setItem('kapiliget.family.v2',JSON.stringify(old));
 const {state,token}=store.load();
 assert.equal(state.profiles[0].pet,'Minta');assert.equal(token,null);
 assert.equal(store.update(state,token,p=>{p.pet='Új'}).status,'saved');
 assert.equal(state.profiles[0].pet,'Minta');
 assert.equal(store.load().state.profiles[0].pet,'Új');
 assert.equal(store.load().state.rev,1);
 assert.equal(memory.getItem('kapiliget.prototype.v1'),first);
 assert.equal(memory.getItem('kapiliget.family.v2'),JSON.stringify(old))
});
test('Megszakított, hibás és ütköző mentés nem ír felül játékállást',()=>{
 const memory=new MemoryStorage(),store=lib.localGameStore(()=>memory),{state,token}=store.load();
 assert.equal(store.update(state,token,()=>false).status,'cancelled');
 assert.throws(()=>store.update(state,token,p=>{p.name=''}));
 assert.equal(memory.length,0);
 const saved=store.update(state,token,p=>{p.pet='Próba'});
 assert.equal(store.update(state,token,()=>true).status,'conflict');
 memory.setItem=()=>{throw Error('Megtelt')};
 assert.throws(()=>store.update(saved.state,saved.token,p=>{p.pet='Másik'}),/Megtelt/);
 assert.equal(saved.state.profiles[0].pet,'Próba');assert.deepEqual(store.load().state,saved.state);
 assert.throws(()=>lib.localGameStore(()=>{throw Error('Tiltott')}).load(),/Tiltott/)
});
test('Hibás v3 esetén nincs visszalépés régebbi adatra, hibás PIN és rev importja írás előtt megáll',async()=>{
 const key='kapiliget.family.v3',memory=new MemoryStorage({[key]:'{','kapiliget.family.v2':JSON.stringify(startState())});
 const store=lib.localGameStore(()=>memory);
 assert.throws(()=>store.load());assert.throws(()=>store.update(startState(),undefined,()=>true));
 for(const bad of [{pin:{salt:[],check:[]}},{rev:'hibás'}]){
  const bytes=lib.exportLocalStorage(new MemoryStorage({[key]:JSON.stringify({...startState(),...bad})}));
  await assert.rejects(store.prepareRestore(bytes,null,startState()))
 }
 assert.equal(memory.getItem(key),'{')
});
test('Útmutató, mentés, alaphelyzet és visszatöltés az admin és idegen kulcsok nélkül',async()=>{
 const keep={'kapiliget-admin.requests.v1':'keep',other:'keep'};
 const memory=new MemoryStorage(keep),store=lib.localGameStore(()=>memory);
 assert.equal(store.guideSeen(),false);store.finishGuide();
 store.update(startState(),null,p=>{p.pet='Próba'});
 const bytes=store.exportBackup();store.reset();
 assert.deepEqual(Object.fromEntries(memory.values),keep);
 store.restore(await store.prepareRestore(bytes,null,startState()));
 assert.equal(store.guideSeen(),true);assert.equal(store.load().state.profiles[0].pet,'Próba');
 assert.equal(store.affectsGame('kapiliget-admin.requests.v1'),false);
 assert.equal(store.affectsGame(null),true);assert.equal(store.affectsGame('kapiliget.family.v3'),true)
});
