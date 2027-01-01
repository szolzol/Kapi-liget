const byId=id=>document.getElementById(id);
function element(tag,text){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 return node
}
function button(text,action){
 const node=element('button',text);
 node.type='button';node.addEventListener('click',action);
 return node
}
const editor=byId('editor'),controls=new Map();
// A katalógus képei a játék saját rajzolóival készülnek, azonosítónként egyszer.
const artCache=new Map();
function drawn(key,size,draw){
 if(!artCache.has(key)){
  const canvas=element('canvas');canvas.width=canvas.height=size;
  draw(canvas);artCache.set(key,canvas.toDataURL())
 }
 const picture=element('img');picture.src=artCache.get(key);picture.alt='';picture.width=picture.height=size;
 return picture
}
function thumb(kind,item,large=false){
 const frame=element('span');frame.className='thumb'+(large?' large':'');frame.setAttribute('aria-hidden','true');
 if(kind==='food'&&Object.hasOwn(foodById,item?.id)){
  frame.append(drawn('food:'+item.id,32,canvas=>foodArt(canvas.getContext('2d'),item.id)));
  // Ugyanaz a szabály és jelölés, mint a játék ételcsempéjén: zöld háttér és mosolygó jelvény.
  if(eligible(item)){frame.classList.add('healthy');frame.insertAdjacentHTML('beforeend','<span class="healthMark">'+icon('smile',large?22:16)+'</span>')}
 }
 else if(kind==='treasure'&&shop[item?.id]){
  const treasure=shop[item.id];
  if(treasure.group===4){const sample=element('span');sample.className='sample bg'+treasure.i;frame.append(sample)}
  else frame.append(drawn('treasure:'+item.id,64,canvas=>itemArt(canvas,item.id)))
 }else if(kind==='activity'&&Object.hasOwn(hobbies,item?.id)){
  // Az icon() a játék beépített, felhasználói szöveget nem tartalmazó SVG-jét adja.
  frame.innerHTML=icon(hobbies[item.id].ico,large?72:40)
 }else return null;
 return frame
}
const byName=(a,b)=>a.name.localeCompare(b.name,'hu');
const foods=[...FOODS].sort(byName);
const itemLists={
 treasure:{list:[...ADMIN_CATALOG.treasures].sort((a,b)=>a.group-b.group||byName(a,b)),title:'Kincsek',
  add:'Új kincset javaslok',search:'Kincs keresése',unit:'kincs',
  intro:'A kincseket a gyerek csillagért veszi meg. Az ár csillagban értendő.',
  groups:ADMIN_CATALOG.kinds.map((kind,index)=>[String(index),kind]),
  group:item=>String(item.group),
  meta:item=>`${ADMIN_CATALOG.kinds[item.group]} · ${item.price} csillag · #${item.id}${item.retired?' · kivezetett':''}`},
 activity:{list:[...ADMIN_CATALOG.activities].sort((a,b)=>a.days-b.days||byName(a,b)),title:'Tanulás',
  add:'Új tanulást javaslok',search:'Tanulás keresése',unit:'tanulás',
  intro:'Egy tanulás ennyi egymást követő egészséges nap alatt sajátítható el. Az alap tevékenységek 0 naposak.',
  groups:[['basic','Alap tevékenység'],['learn','Tanulható'],['retired','Kivezetett']],
  group:item=>item.retired?'retired':item.days?'learn':'basic',
  meta:item=>`${item.days} nap · ${item.now} · ${item.id}${item.retired?' · kivezetett':''}`}
};
let itemKind='treasure';
let unlocked=false,setup=false,drafts=[],active=null,deleteId=null,editorDirty=false,sent=[],sentReadable=true,awaiting=null,recovering=false;
const views=['general','catalog','items','drafts'],viewButtons={general:'show-general',catalog:'show-catalog',items:'show-items',drafts:'show-drafts'};

function pinRecord(){
 const raw=localStorage.getItem(adminStorage.pin);
 if(raw===null)return null;
 const record=JSON.parse(raw);
 const bytes=(array,length)=>Array.isArray(array)&&array.length===length&&
  array.every(x=>Number.isInteger(x)&&x>=0&&x<=255);
 if(!bytes(record?.salt,16)||!bytes(record.check,32))throw Error('A helyi PIN-beállítás nem olvasható.');
 return record
}
function readDrafts(){
 const raw=localStorage.getItem(adminStorage.requests),values=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(values)||!values.every(validAdminRequest))throw Error('A mentett kérések nem olvashatók.');
 return values
}
// A saját beküldési jelölések külön kulcson vannak; a régi kéréslista és a JSON-export változatlan marad.
function readSent(){
 try{
  const raw=localStorage.getItem(adminStorage.sent),list=raw===null?[]:JSON.parse(raw);
  if(!validAdminSent(list))throw Error();
  sentReadable=true;return list
 }catch{sentReadable=false;return []}
}
function markSent(texts){
 const current=readSent();
 if(!sentReadable){announce('A beküldési jelölések nem olvashatók, ezért nem írom felül őket. Ellenőrizd a böngésző helyi tárhelyét.');return false}
 const at=new Date().toISOString(),known=new Set(current.map(item=>item.text));
 const next=[...current,...[...new Set(texts)].filter(text=>!known.has(text)).map(text=>({text,at}))];
 try{localStorage.setItem(adminStorage.sent,JSON.stringify(next))}catch{announce('Nem sikerült menteni a jelölést.');return false}
 sent=next;return true
}
function unmarkSent(text){
 const current=readSent();
 if(!sentReadable){announce('A beküldési jelölések nem olvashatók.');return}
 try{localStorage.setItem(adminStorage.sent,JSON.stringify(current.filter(item=>item.text!==text)))}catch{announce('Nem sikerült menteni a változást.');return}
 sent=readSent();renderDrafts();announce('A saját beküldési jelölés visszavonva. A kérés újra a beküldésre várók között van.')
}
function writeDrafts(next){
 localStorage.setItem(adminStorage.requests,JSON.stringify(next));
 drafts=next;
 renderDrafts()
}
function showGate(){
 unlocked=false;active=null;deleteId=null;recovering=false;drafts=[];sent=[];awaiting=null;byId('send-check').hidden=true;
 for(const dialog of [editor,byId('delete-dialog'),byId('sent-dialog')])if(dialog.open)dialog.close('cancel');
 byId('request-form').reset();byId('fields').replaceChildren();byId('editor-title').textContent='';
 byId('draft-list').replaceChildren();byId('all-actions').replaceChildren();byId('foods').replaceChildren();byId('items-list').replaceChildren();
 byId('status').textContent='';byId('desk').hidden=true;byId('lock').hidden=true;byId('gate').hidden=false;
 byId('pin-form').reset();byId('pin-form').hidden=true;
 byId('gate-error').textContent='';
 try{
  if(!crypto.subtle)throw Error('Az admin PIN HTTPS-en vagy helyi előnézetben állítható be.');
  setup=pinRecord()===null;
  byId('gate-intro').textContent=setup?
   'Első megnyitás: válassz egy 4–8 számjegyű PIN-t ehhez a böngészőhöz.':
   'Add meg a szerkesztőhöz beállított PIN-t.';
  byId('pin').autocomplete=setup?'new-password':'current-password';
  byId('confirm-label').hidden=!setup;byId('confirm-pin').required=setup;
  byId('pin-submit').textContent=setup?'PIN beállítása':'Megnyitás';
  byId('pin-form').hidden=false
 }catch(error){
  byId('gate-intro').textContent='A szerkesztő zárolva van.';
  byId('gate-error').textContent=error.message+' Ellenőrizd, hogy a böngésző engedi-e a helyi tárolást.'
 }
}
byId('pin-form').addEventListener('submit',async event=>{
 event.preventDefault();
 const submit=byId('pin-submit'),pin=byId('pin').value;
 const hint=byId('gate-error');hint.textContent='';
 if(submit.disabled)return;
 if(setup&&pin!==byId('confirm-pin').value){hint.textContent='A két PIN nem egyezik.';return}
 submit.disabled=true;
 try{
  const saved=pinRecord();
  if(setup!==!saved){showGate();hint.textContent='A PIN-beállítás megváltozott. Add meg a jelenlegi PIN-t.';return}
  const salt=saved?.salt||Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const check=await verifier(pin,salt);
  if(!sameValue(pinRecord(),saved)){showGate();hint.textContent='A PIN-beállítás megváltozott.';return}
  if(saved&&!sameCheck(check,saved.check)){hint.textContent='A PIN nem egyezik.';return}
  drafts=readDrafts();sent=readSent();
  if(!saved)localStorage.setItem(adminStorage.pin,JSON.stringify({salt,check}));
  byId('pin-form').reset();
  unlocked=true;byId('gate').hidden=true;byId('desk').hidden=false;byId('lock').hidden=false;
  renderCatalog();renderItems();renderDrafts();switchView('general');
  byId('show-general').focus()
 }catch{
  hint.textContent='Nem olvasható vagy nem menthető a helyi beállítás. Ellenőrizd a böngésző helyi tárhelyét.'
 }finally{submit.disabled=false}
});
byId('lock').addEventListener('click',()=>{showGate();byId('pin').focus()});
// /admin és /admin/ alól is a játék gyökerére lép vissza, a Pages /Kapi-liget/ alútvonalán is.
const gameUrl=new URL(location.pathname.replace(/\/admin(?:\/(?:index\.html)?)?$/,'/'),location.href).href;
byId('back-to-game').href=gameUrl;
// Ha a játékból jöttünk, az előzményben lépünk vissza, így nem halmozódnak a játék- és admin-bejegyzések.
byId('back-to-game').addEventListener('click',event=>{
 let from=null;try{from=new URL(document.referrer)}catch{}
 const fromGame=from&&from.origin===location.origin&&from.pathname.replace(/index\.html$/,'')===new URL(gameUrl).pathname;
 if(!fromGame||history.length<2||event.button||event.metaKey||event.ctrlKey||event.shiftKey)return;
 event.preventDefault();
 if(editor.open&&editorDirty)return;
 let left=false;
 addEventListener('pagehide',()=>{left=true},{once:true});
 history.back();
 setTimeout(()=>{if(!left)location.assign(gameUrl)},800)
});
window.addEventListener('beforeunload',event=>{if(editor.open&&editorDirty){event.preventDefault();event.returnValue=''}});
window.addEventListener('storage',event=>{
 if(event.key===adminStorage.pin||event.key===null){showGate();return}
 if(!unlocked)return;
 if(event.key===adminStorage.sent){const dialog=byId('sent-dialog');if(dialog.open)dialog.close('cancel');sent=readSent();renderDrafts();return}
 if(event.key!==adminStorage.requests)return;
 try{drafts=readDrafts();renderDrafts()}catch{announce('A mentett kérések nem olvashatók.')}
});

function announce(text){byId('status').textContent=text}
function switchView(name){
 for(const view of views){
  byId(view).hidden=view!==name;
  byId(viewButtons[view]).setAttribute('aria-pressed',String(view===name))
 }
 announce('')
}
for(const view of views)byId(viewButtons[view]).addEventListener('click',()=>switchView(view));
byId('report-bug').addEventListener('click',()=>openEditor({kind:'general',action:'bug',before:null,after:{},note:''}));
byId('request-idea').addEventListener('click',()=>openEditor({kind:'general',action:'idea',before:null,after:{},note:''}));
for(const group of [...new Set(foods.map(item=>item.group))].sort((a,b)=>a.localeCompare(b,'hu'))){
 byId('category').add(new Option(group,group))
}
function renderCatalog(){
 const query=adminSearch(byId('search').value),group=byId('category').value,health=byId('health').value;
 const results=foods.filter(item=>(!group||item.group===group)&&(!health||eligible(item)===(health==='healthy'))&&
  adminSearch(`${item.name} ${item.id}`).includes(query));
 byId('result-count').textContent=results.length?`${results.length} étel`:'Nincs találat. Próbálj más keresést, kategóriát vagy besorolást.';
 byId('foods').replaceChildren(...results.map(item=>{
  const row=element('li'),main=element('div');
  main.append(element('strong',item.name),element('span',`${eligible(item)?'Egészséges':'Nem egészséges'} · ${item.group} · ${item.id}${item.replaced?' · történeti tétel':''}`));
  const open=button('Megnézem',()=>openEditor({kind:'food',action:'edit',before:item,after:item,note:''}));
  open.setAttribute('aria-label',`Megnézem: ${item.name}`);
  row.append(thumb('food',item),main,open);
  return row
 }))
}
byId('search').addEventListener('input',renderCatalog);
byId('category').addEventListener('change',renderCatalog);
byId('health').addEventListener('change',renderCatalog);
byId('add-food').addEventListener('click',()=>openEditor({kind:'food',action:'add',before:null,after:{},note:''}));

function setItemKind(kind){
 itemKind=kind;const config=itemLists[kind];
 for(const name of Object.keys(itemLists))byId('items-'+name).setAttribute('aria-pressed',String(name===kind));
 byId('items-title').textContent=config.title;byId('add-item').textContent=config.add;
 byId('item-search-label').textContent=config.search;byId('items-intro').textContent=config.intro;
 byId('item-search').value='';
 byId('item-group').replaceChildren(new Option('Mind',''),...config.groups.map(([value,label])=>new Option(label,value)));
 renderItems()
}
function renderItems(){
 const config=itemLists[itemKind],query=adminSearch(byId('item-search').value),group=byId('item-group').value;
 const results=config.list.filter(item=>(!group||config.group(item)===group)&&adminSearch(`${item.name} ${item.id}`).includes(query));
 byId('item-count').textContent=results.length?`${results.length} ${config.unit}`:'Nincs találat. Próbálj más keresést vagy csoportot.';
 byId('items-list').replaceChildren(...results.map(item=>{
  const row=element('li'),main=element('div');
  main.append(element('strong',item.name),element('span',config.meta(item)));
  const open=button('Megnézem',()=>openEditor({kind:itemKind,action:'edit',before:item,after:item,note:''}));
  open.setAttribute('aria-label',`Megnézem: ${item.name}`);
  row.append(thumb(itemKind,item),main,open);
  return row
 }))
}
for(const kind of Object.keys(itemLists))byId('items-'+kind).addEventListener('click',()=>setItemKind(kind));
byId('item-search').addEventListener('input',renderItems);
byId('item-group').addEventListener('change',renderItems);
byId('add-item').addEventListener('click',()=>openEditor({kind:itemKind,action:'add',before:null,after:{},note:''}));
setItemKind('treasure');

function inputValue(value){
 if(value===undefined||value===null)return '';
 if(typeof value==='number')return displayAdminValue(value);
 return typeof value==='object'?JSON.stringify(value):String(value)
}
const newTitles={food:'Új étel javaslata',treasure:'Új kincs javaslata',activity:'Új tanulás javaslata'};
function openEditor(request){
 active={...request};controls.clear();byId('request-error').textContent='';
 const kind=adminKinds[request.kind],general=request.kind==='general';
 byId('note').value=request.note;byId('note-label').hidden=general;
 const picture=request.before&&thumb(request.kind,request.before,true);
 byId('editor-picture').replaceChildren(...(picture?[picture,element('span','Így látszik most a játékban.')]:[]));
 byId('editor-picture').hidden=!picture;
 const choices=request.before?{edit:'Módosítás',remove:'Törlés kérése'}:general?{bug:'Hibát jelzek',idea:'Kérést írok'}:{};
 byId('request-type').replaceChildren(...Object.entries(choices).map(([action,text])=>{
  const choice=button(text,()=>setEditorAction(action));choice.id='type-'+action;return choice
 }));
 byId('request-type').hidden=!Object.keys(choices).length;
 const {fields,value}=kind,creating=adminCreates(request);
 const groups={basic:element('div'),advanced:element('details')};
 groups.advanced.append(element('summary','Forrás, recept és technikai mezők'));
 fields.forEach((field,index)=>{
  const [key,label,type,required,options]=field;
  const before=request.before?value(request.before,key):undefined;
  const desired=request.after?value(request.after,key):before;
  const initial=creating||type==='describe'?request.after?.[key]:desired;
  const row=element('div');row.className='field';
  const name=element('strong',label);row.append(name);
  if(request.before){
   const current=element('span',displayAdminValue(before,field));current.className='current';
   current.prepend(element('small','Eredeti'));
   row.append(current)
  }
  const wrapper=element('label',request.before?'Javasolt':label);
  if(!request.before)name.hidden=true;
  const input=element(['boolean','base','choice'].includes(type)?'select':['recipe','long','describe'].includes(type)?'textarea':'input');
  input.id='proposal-'+key;
  if(input.tagName==='SELECT'){
   if(!request.before)input.add(new Option(required?'Válassz…':options?.empty||'Nincs javaslat',''));
   if(type==='choice'){
    for(const [option,text] of options.options)input.add(new Option(text,String(option)));
    if(initial!==undefined&&initial!==null&&!options.options.some(([option])=>option===initial)){
     input.add(new Option(`${initial} (korábbi megadás)`,String(initial)))
    }
   }
   else if(type==='boolean'){
   input.add(new Option('Igen','true'));input.add(new Option('Nem','false'))
   }
   else{
    input.add(new Option('Gramm (g)','g'));input.add(new Option('Milliliter (ml)','ml'));
    if(request.before)input.add(new Option('Nincs megadva',''))
   }
  }else{
   input.maxLength=['long','describe'].includes(type)?2000:type==='recipe'||type==='url'?1000:200;
   if(['number','ratio','positive'].includes(type)){input.inputMode='decimal';input.placeholder='Ismeretlen'}
   if(type==='integer'){input.inputMode='numeric';input.placeholder=options.unit}
   if(type==='reference')input.placeholder='Pl. [100, 45, 3.2]';
   if(type==='recipe'){input.rows=2;input.placeholder='Pl. [["c440", 100]]'}
   if(type==='long')input.rows=5;
   if(type==='describe'){input.rows=3;input.placeholder=request.before?'Hagyd üresen, ha maradjon a mostani. Ha változtatnál, írd le, mit látnál szívesen.':'Írd le, hogyan nézzen ki, és mit csináljon.'}
  }
  input.value=inputValue(initial);
  if(required)input.setAttribute('aria-required','true');
  input.setAttribute('aria-label',`${label}${request.before?' – javasolt':''}`);
  wrapper.append(input);row.append(wrapper);
  (index<(kind.basic??fields.length)?groups.basic:groups.advanced).append(row);
  controls.set(key,{field,input,before,initial:input.value,raw:initial})
 });
 byId('fields').replaceChildren(groups.basic,...(kind.basic?[groups.advanced]:[]));
 editor.showModal();
 setEditorAction(request.action);editorDirty=false
}
const itemNames={food:'az ételt',treasure:'a kincset',activity:'a tanulást'};
function setEditorAction(action){
 active.action=action;
 const kind=adminKinds[active.kind];
 byId('fields').hidden=action==='remove';
 for(const choice of byId('request-type').children)choice.setAttribute('aria-pressed',String(choice.id==='type-'+action));
 byId('editor-title').textContent=active.before?.name||newTitles[active.kind]||(action==='bug'?'Hibajelzés':'Általános kérés');
 const required=kind.fields.filter(field=>field[3]).map(field=>field[1].toLocaleLowerCase('hu'));
 byId('editor-intro').textContent=action==='remove'?
  `Azonosító: ${active.before.id}. A törlési kérés nem törli ${itemNames[active.kind]} a játékból.`:
  active.before?`Azonosító: ${active.before.id}. A bal oldali érték a kérés alapja.`:
  action==='bug'?'Írd le, mit csináltál, mi történt, és mit vártál helyette.':
  action==='idea'?'Írd le, mit változtatnál vagy mit látnál szívesen a játékban.':
   `Kötelező: ${required.join(', ')}. A hiányzó adatokat hagyd üresen.`;
 byId('request-error').textContent=''
}
byId('close-editor').addEventListener('click',()=>editor.close());
for(const type of ['input','change'])byId('request-form').addEventListener(type,()=>{editorDirty=true});
byId('request-type').addEventListener('click',event=>{if(event.target.closest('button'))editorDirty=true});
editor.addEventListener('cancel',event=>{
 if(!editorDirty)return;
 event.preventDefault();
 byId('request-error').textContent='Van mentetlen változás. Mentsd a kérést, vagy zárd be a Bezárás gombbal.'
});
editor.addEventListener('close',()=>{if(!editor.open){active=null;controls.clear();editorDirty=false}});
byId('request-form').addEventListener('submit',event=>{
 event.preventDefault();
 if(!unlocked||!active)return;
 const {id,kind,before,action}=active,adding=adminCreates(active);
 const after=action==='remove'?null:adding?{}:{...(active.after||before)};
 const error=byId('request-error');
 if(after)for(const [key,{field,input,before:original,initial,raw}] of controls){
  try{
   if(!adding&&input.value===initial)continue;
   const parsed=parseAdminField(field,input.value,{adding,keep:field[2]==='choice'?raw:undefined});
   const value=!adding&&sameValue(parsed,original)?before[key]:parsed;
   if(value===undefined)delete after[key];
   else after[key]=value
  }catch(problem){
   const details=input.closest('details');if(details)details.open=true;
   error.textContent=problem.message;input.focus();return
  }
 }
 const request={id:id||crypto.randomUUID(),kind,action,before,after,note:kind==='general'?'':byId('note').value.trim()};
 if(action==='edit'&&!request.note&&!adminChanges(request).length){
  error.textContent='Adj meg legalább egy változtatást vagy egy megjegyzést.';return
 }
 try{
  const latest=readDrafts();
  if(id&&!latest.some(item=>item.id===id)){error.textContent='A kérést időközben törölték egy másik lapon.';return}
  writeDrafts(id?latest.map(item=>item.id===id?request:item):[request,...latest])
 }catch{error.textContent='A kérés nem menthető. Ellenőrizd a böngésző helyi tárhelyét.';return}
 editor.close();switchView('drafts');byId('show-drafts').focus();announce('Kérés mentve ezen a böngészőn.')
});

function exportActions(requests,backup=requests,github=true){
 const actions=element('div');actions.className='actions';
 actions.append(button('Szöveg másolása',async()=>{
  try{await navigator.clipboard.writeText(adminText(requests));announce('A kérések szövege a vágólapra került.');if(github)askSent(requests,true)}
  catch{announce('Nem sikerült másolni. Töltsd le a JSON-fájlt, vagy engedélyezd a vágólapot.')}
 }),button('JSON letöltése',()=>{
  const blob=new Blob([JSON.stringify({version:1,requests:backup},null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=element('a');
  link.href=url;link.download='kapi-liget-keresek.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }));
 if(!github)return actions;
 const url=adminIssueUrl(requests);
 if(url){
  const link=element('a','GitHub-űrlap megnyitása');
  link.className='button primary';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  link.addEventListener('click',()=>askSent(requests));
  actions.append(link)
 }else{
  const hint=element('p',requests.length>1?
   'A csomag túl hosszú a GitHub-linkhez. Nyisd meg egyenként az űrlapokat, vagy másold ki a szöveget.':
   'A kérés túl hosszú a GitHub-linkhez. Másold ki a szöveget az üres űrlapra.');
  hint.className='muted';actions.append(hint);
  const link=element('a','Üres GitHub-űrlap');link.className='button';
  link.href='https://github.com/szolzol/Kapi-liget/issues/new';link.target='_blank';link.rel='noopener noreferrer';
  actions.append(link)
 }
 return actions
}
// Közös állapot a buildbe égetett ADMIN_STATUS-ból: minden eszközön ugyanaz, helyi adat nélkül is.
const sharedStatus=validAdminStatus(ADMIN_STATUS)?ADMIN_STATUS:{version:1,issues:[]};
const issueLink=number=>`https://github.com/szolzol/Kapi-liget/issues/${number}`;
function stateBadge(state,source){
 const badge=element('span');
 if(source==='unknown'){
  const mark=element('span','?');mark.className='mark';mark.setAttribute('aria-hidden','true');
  badge.className='state unknown';badge.append(mark,'Ismeretlen beküldés');
  badge.title='A saját beküldési jelölések nem olvashatók, ezért nem tudni, beküldted-e.';
  return badge
 }
 const self=source==='self',mark=element('span',state?adminStates[state].mark:'');
 badge.className='state '+(state||'local');mark.className='mark';mark.setAttribute('aria-hidden','true');
 badge.append(mark,self?'Pending · saját jelölés':state?adminStates[state].label:'Helyi piszkozat');
 badge.title=self?'Saját jelölésed szerint beküldve; a fejlesztő még nem rögzítette.':state?adminStates[state].hint:'Nincs visszaigazolt beküldés.';
 return badge
}
const shortDate=at=>new Date(at).toLocaleString('hu-HU',{timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
// A GitHub-űrlap megnyitása nem beküldés: a felhasználó maga erősíti meg, ha az issue valóban létrejött.
function askSent(requests,copied=false){
 awaiting=requests.map(adminBlock);
 byId('send-check-text').textContent=`${copied?'Kimásoltad':'Megnyitottad a GitHub-űrlapot'} ${requests.length===1?'egy kéréssel':requests.length+' kéréssel'}. Csak akkor jelöld beküldöttnek, ha a GitHubon megnyomtad a „Create” gombot, és látod az új issue számát. Az űrlap megnyitása vagy a másolás még nem beküldés.`;
 byId('send-check').hidden=false
}
function statusDetails(found){
 const box=element('p');box.className='state-note';
 if(!found){
  box.textContent='Még nincs beküldve, ezért a következő GitHub-űrlapra felkerül. A GitHub-űrlap megnyitása még nem beküldés: ha már elküldted, jelöld beküldöttnek. Ha beküldés után módosítod a kérést, az már új kérésnek számít.';
  return box
 }
 if(found.source==='unknown'){
  box.textContent='Nem tudni, beküldted-e: a saját beküldési jelölések ezen a böngészőn nem olvashatók, a fejlesztő pedig még nem rögzítette ezt a kérést. Ezért most nem kerül GitHub-űrlapra. Nézd meg a GitHubon, majd a „Jelölések helyreállítása” gombbal döntsd el.';
  return box
 }
 if(found.source==='self'){
  box.textContent=`Saját jelölésed szerint beküldted (${shortDate(found.at)}, ezen a böngészőn). A fejlesztő még nem rögzítette, ezért más eszközön nem látszik. Új GitHub-űrlapra nem kerül fel.`;
  return box
 }
 const link=element('a',`#${found.issue}`);link.href=issueLink(found.issue);link.target='_blank';link.rel='noopener noreferrer';
 box.append(`${adminStates[found.state].hint} Beküldve: `,link,found.note?`. Fejlesztői megjegyzés: ${found.note}`:'.',' Új GitHub-űrlapra nem kerül fel.');
 return box
}
function renderShared(){
 const list=byId('shared-list');
 byId('shared-empty').hidden=sharedStatus.issues.length>0;
 list.replaceChildren(...[...sharedStatus.issues].reverse().map(issue=>{
  const row=element('li'),head=element('h3'),link=element('a',`#${issue.number} ${issue.title}`);
  link.href=issueLink(issue.number);link.target='_blank';link.rel='noopener noreferrer';head.append(link);
  const count=state=>issue.items.filter(item=>item.state===state).length;
  const summary=element('p',`${issue.items.length} tétel: ${count('applied')} átvezetve, ${count('reviewed')} átnézve, nem átvezetve, ${count('pending')} pending.`);
  summary.className='muted';
  const items=element('ul');items.className='rows shared-items';
  items.append(...issue.items.map(item=>{
   const li=element('li'),details=element('details'),title=element('summary');
   const [first,...rest]=item.text.split('\n');
   title.append(stateBadge(item.state),element('span',first));details.append(title);
   const body=element('p',rest.join('\n')||first);body.className='draft-note';details.append(body);
   if(item.note){const note=element('p',`Fejlesztői megjegyzés: ${item.note}`);note.className='state-note';details.append(note)}
   li.append(details);return li
  }));
  row.append(head,summary,items);return row
 }))
}
function renderDrafts(){
 byId('draft-count').textContent=String(drafts.length);
 byId('empty-drafts').hidden=drafts.length>0;
 const known=sentReadable?sent:null,unsent=adminUnsent(drafts,sharedStatus,known),group=[];
 const unknown=unknownRequests(),submitted=drafts.length-unsent.length-unknown.length;
 if(unknown.length)group.push(sentWarning(unknown.length));
 if(unsent.length){
  group.push(element('strong',`Beküldésre vár: ${unsent.length} kérés`),exportActions(unsent,drafts));
  if(submitted||unknown.length){
   const parts=[submitted?`A már beküldött ${submitted} kérés`:'',unknown.length?`${submitted?'és az':'Az'} ismeretlen állapotú ${unknown.length} kérés`:''].filter(Boolean).join(' ');
   const note=element('p',`${parts} nem kerül az űrlapra és a másolt szövegbe. A JSON-mentés minden kérést tartalmaz.`);note.className='muted';group.push(note)
  }
 }else if(drafts.length){
  const done=element('p',unknown.length?'Nincs olyan kérés, amelyről biztosan tudni, hogy még nem küldted be. Előbb állítsd helyre a jelöléseket. A JSON-mentés továbbra is minden kérést tartalmaz.':'Minden mentett kérés beküldve, új GitHub-űrlapra nincs mit tenni. A JSON-mentés továbbra is minden kérést tartalmaz.');done.className='muted';
  const backup=exportActions(drafts,drafts,false);backup.firstChild.remove();
  group.push(element('strong',unknown.length?'Nincs biztosan beküldésre váró kérés':'Nincs beküldésre váró kérés'),done,backup)
 }
 byId('all-actions').replaceChildren(...group);
 byId('draft-list').replaceChildren(...drafts.map(request=>{
  const found=adminSubmission(request,sharedStatus,known);
  const row=element('li'),details=element('details'),summary=element('summary');
  summary.append(stateBadge(found?(found.state||'pending'):undefined,found?.source),element('span',adminTitle(request)));
  details.append(summary,statusDetails(found));
  if(request.before)details.append(element('p',`Azonosító: ${request.before.id}`));
  const changes=element('dl');
  for(const {label,text} of adminLines(request))changes.append(element('dt',label),element('dd',text));
  details.append(changes);
  if(request.note){const note=element('p',request.note);note.className='draft-note';details.append(note)}
  const own=exportActions([request],[request],!found);
  if(!found)own.append(button('Beküldöttnek jelölöm',()=>{if(markSent([adminBlock(request)])){renderDrafts();announce('Saját jelölés mentve: a kérés nem kerül új GitHub-űrlapra.')}}));
  else if(found.source==='self')own.append(button('Mégsem küldtem be',()=>unmarkSent(found.text)));
  details.append(own);
  const actions=element('div');actions.className='actions';
  actions.append(button('Szerkesztés',()=>openEditor(request)),button('Kérés törlése',()=>{
   deleteId=request.id;const dialog=byId('delete-dialog');dialog.returnValue='cancel';dialog.showModal()
  }));
  details.append(actions);row.append(details);return row
 }))
}
byId('delete-dialog').addEventListener('close',event=>{
 const id=deleteId;deleteId=null;
 if(!unlocked||!id||event.target.returnValue!=='delete')return;
 try{
  writeDrafts(readDrafts().filter(item=>item.id!==id));
  byId('show-drafts').focus();announce('A helyi kérés törölve.')
 }catch{announce('A kérés nem törölhető. Ellenőrizd a böngésző helyi tárhelyét.')}
});
byId('send-yes').addEventListener('click',()=>{
 if(!awaiting||!markSent(awaiting))return;
 awaiting=null;byId('send-check').hidden=true;renderDrafts();
 announce('Saját jelölés mentve: ezek a kérések nem kerülnek új GitHub-űrlapra.');byId('show-drafts').focus()
});
byId('send-no').addEventListener('click',()=>{
 awaiting=null;byId('send-check').hidden=true;announce('Rendben, a kérések továbbra is beküldésre várnak.');byId('show-drafts').focus()
});
// Sérült saját jelölések: a kérések állapota ismeretlen, amíg a felhasználó kérésenként nem dönt.
function unknownRequests(){
 if(sentReadable)return [];
 const seen=new Set();
 return drafts.filter(request=>{
  const found=adminSubmission(request,sharedStatus,null),block=adminBlock(request);
  if(found.source!=='unknown'||seen.has(block))return false;
  seen.add(block);return true
 })
}
function rawSent(){try{return localStorage.getItem(adminStorage.sent)}catch{return null}}
function sentWarning(count){
 const box=element('div');box.className='sent-warning';box.setAttribute('role','alert');
 const title=element('strong','A beküldési jelölések nem olvashatók');
 const text=element('p',`${count===1?'Egy kérésről':count+' kérésről'} nem tudni, beküldted-e, ezért nem kerül${count===1?'':'nek'} a GitHub-űrlapra és a másolt szövegbe. Nézd meg a GitHubon a beküldött issue-kat, majd állítsd helyre a jelöléseket.`);
 const actions=element('div');actions.className='actions';
 actions.append(button('Jelölések helyreállítása',openSentDialog));actions.firstChild.classList.add('primary');
 const raw=rawSent();
 if(raw!==null)actions.append(button('Sérült jelölések letöltése',()=>{
  const url=URL.createObjectURL(new Blob([raw],{type:'text/plain'})),link=element('a');
  link.href=url;link.download='kapi-liget-bekuldesi-jelolesek-serult.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }));
 box.append(title,text,actions);return box
}
function openSentDialog(){
 const list=unknownRequests();
 if(!list.length){renderDrafts();return}
 byId('sent-choices').replaceChildren(...list.map(request=>{
  const label=element('label'),box=element('input');
  box.type='checkbox';box.name='sent';box.value=adminBlock(request);
  const text=element('span'),detail=element('small',[...adminLines(request).slice(0,2).map(line=>`${line.label}: ${line.text}`),request.note].filter(Boolean).join(' · '));
  text.append(element('strong',adminTitle(request)),detail);label.append(box,text);return label
 }));
 const dialog=byId('sent-dialog');dialog.returnValue='cancel';recovering=true;dialog.showModal();dialog.scrollTop=0
}
byId('sent-dialog').addEventListener('close',event=>{
 const dialog=event.target,list=unknownRequests(),open=new Set(list.map(adminBlock));
 const chosen=[...new Set([...byId('sent-choices').querySelectorAll('input:checked')].map(box=>box.value))].filter(text=>open.has(text));
 const wanted=recovering;recovering=false;byId('sent-choices').replaceChildren();
 if(!wanted||!unlocked||dialog.returnValue!=='save')return;
 readSent();
 // Közben egy másik lap megjavíthatta: akkor nem írjuk felül.
 if(sentReadable){sent=readSent();renderDrafts();announce('A beküldési jelölések közben újra olvashatók lettek, ezért nem írtam felül őket.');return}
 const at=new Date().toISOString(),next=chosen.map(text=>({text,at}));
 try{localStorage.setItem(adminStorage.sent,JSON.stringify(next))}catch{announce('Nem sikerült menteni a jelöléseket.');return}
 sent=readSent();renderDrafts();byId('show-drafts').focus();
 announce(`Jelölések helyreállítva: ${next.length} kérés beküldött, ${list.length-next.length} beküldésre vár.`)
});
renderShared();
showGate();
