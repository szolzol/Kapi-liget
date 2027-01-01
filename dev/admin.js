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
const foods=[...FOODS].sort((a,b)=>a.name.localeCompare(b.name,'hu'));
let unlocked=false,setup=false,drafts=[],active=null,deleteId=null;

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
 const item=x=>x&&typeof x==='object'&&typeof x.name==='string';
 if(!Array.isArray(values)||values.some(r=>!r||typeof r.id!=='string'||typeof r.note!=='string'||
  !Object.hasOwn(adminKinds,r.kind)||!Object.hasOwn(adminActions,r.action)||
  (r.action==='add'?r.before!==null:!item(r.before)||typeof r.before.id!=='string')||
  (r.action==='remove'?r.after!==null:!item(r.after))))throw Error('A mentett kérések nem olvashatók.');
 return values
}
function writeDrafts(next){
 localStorage.setItem(adminStorage.requests,JSON.stringify(next));
 drafts=next;
 renderDrafts()
}
function showGate(){
 unlocked=false;active=null;deleteId=null;drafts=[];
 for(const dialog of [editor,byId('delete-dialog')])if(dialog.open)dialog.close();
 byId('request-form').reset();byId('fields').replaceChildren();byId('editor-title').textContent='';
 byId('draft-list').replaceChildren();byId('all-actions').replaceChildren();byId('foods').replaceChildren();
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
  drafts=readDrafts();
  if(!saved)localStorage.setItem(adminStorage.pin,JSON.stringify({salt,check}));
  byId('pin-form').reset();
  unlocked=true;byId('gate').hidden=true;byId('desk').hidden=false;byId('lock').hidden=false;
  renderCatalog();renderDrafts();switchView(false);
  byId('show-catalog').focus()
 }catch{
  hint.textContent='Nem olvasható vagy nem menthető a helyi beállítás. Ellenőrizd a böngésző helyi tárhelyét.'
 }finally{submit.disabled=false}
});
byId('lock').addEventListener('click',()=>{showGate();byId('pin').focus()});
window.addEventListener('storage',event=>{
 if(event.key===adminStorage.pin||event.key===null){showGate();return}
 if(!unlocked||event.key!==adminStorage.requests)return;
 try{drafts=readDrafts();renderDrafts()}catch{announce('A mentett kérések nem olvashatók.')}
});

function announce(text){byId('status').textContent=text}
function switchView(showDrafts){
 byId('catalog').hidden=showDrafts;byId('drafts').hidden=!showDrafts;
 byId('show-catalog').setAttribute('aria-pressed',String(!showDrafts));
 byId('show-drafts').setAttribute('aria-pressed',String(showDrafts));
 announce('')
}
byId('show-catalog').addEventListener('click',()=>switchView(false));
byId('show-drafts').addEventListener('click',()=>switchView(true));
for(const group of [...new Set(foods.map(item=>item.group))].sort((a,b)=>a.localeCompare(b,'hu'))){
 byId('category').add(new Option(group,group))
}
function renderCatalog(){
 const query=adminSearch(byId('search').value),group=byId('category').value;
 const results=foods.filter(item=>(!group||item.group===group)&&adminSearch(`${item.name} ${item.id}`).includes(query));
 byId('result-count').textContent=results.length?`${results.length} étel`:'Nincs találat. Próbálj más keresést vagy kategóriát.';
 byId('foods').replaceChildren(...results.map(item=>{
  const row=element('li'),main=element('div');
  main.append(element('strong',item.name),element('span',`${item.group} · ${item.id}${item.replaced?' · történeti tétel':''}`));
  const open=button('Megnézem',()=>openEditor({kind:'food',action:'edit',before:item,after:item,note:''}));
  open.setAttribute('aria-label',`Megnézem: ${item.name}`);
  row.append(main,open);
  return row
 }))
}
byId('search').addEventListener('input',renderCatalog);
byId('category').addEventListener('change',renderCatalog);
byId('add-food').addEventListener('click',()=>openEditor({kind:'food',action:'add',before:null,after:{},note:''}));

function inputValue(value){
 if(value===undefined||value===null)return '';
 if(typeof value==='number')return displayAdminValue(value);
 return typeof value==='object'?JSON.stringify(value):String(value)
}
function openEditor(request){
 active={...request};controls.clear();byId('request-error').textContent='';
 byId('editor-title').textContent=request.before?.name||'Új étel javaslata';
 byId('note').value=request.note;byId('request-type').hidden=!request.before;
 const {fields,value}=adminKinds[request.kind];
 const groups={basic:element('div'),advanced:element('details')};
 groups.advanced.append(element('summary','Forrás, recept és technikai mezők'));
 fields.forEach((field,index)=>{
  const [key,label,type,required]=field;
  const before=request.before?value(request.before,key):undefined;
  const desired=request.after?value(request.after,key):before;
  const initial=request.action==='add'?request.after[key]:desired;
  const row=element('div');row.className='field';
  const name=element('strong',label);row.append(name);
  if(request.before){
   const current=element('span',displayAdminValue(before));current.className='current';
   current.prepend(element('small','Eredeti'));
   row.append(current)
  }
  const wrapper=element('label',request.before?'Javasolt':label);
  if(!request.before)name.hidden=true;
  const input=element(['boolean','base'].includes(type)?'select':type==='recipe'?'textarea':'input');
  input.id='proposal-'+key;
  if(input.tagName==='SELECT'){
   if(!request.before)input.add(new Option('Nincs javaslat',''));
   if(type==='boolean'){
   input.add(new Option('Igen','true'));input.add(new Option('Nem','false'))
   }
   else{
    input.add(new Option('Gramm (g)','g'));input.add(new Option('Milliliter (ml)','ml'));
    if(request.before)input.add(new Option('Nincs megadva',''))
   }
  }else{
   input.maxLength=type==='recipe'||type==='url'?1000:200;
   if(['number','ratio','positive'].includes(type)){input.inputMode='decimal';input.placeholder='Ismeretlen'}
   if(type==='reference')input.placeholder='Pl. [100, 45, 3.2]';
   if(type==='recipe'){input.rows=2;input.placeholder='Pl. [["c440", 100]]'}
  }
  input.value=inputValue(initial);
  if(required)input.setAttribute('aria-required','true');
  input.setAttribute('aria-label',`${label}${request.before?' – javasolt':''}`);
  wrapper.append(input);row.append(wrapper);
  (index<9?groups.basic:groups.advanced).append(row);
  controls.set(key,{field,input,before,initial:input.value})
 });
 byId('fields').replaceChildren(groups.basic,groups.advanced);
 editor.showModal();
 setEditorAction(request.action)
}
function setEditorAction(action){
 active.action=action;
 byId('fields').hidden=action==='remove';
 byId('type-edit').setAttribute('aria-pressed',String(action==='edit'));
 byId('type-remove').setAttribute('aria-pressed',String(action==='remove'));
 byId('editor-intro').textContent=action==='remove'?
  `Azonosító: ${active.before.id}. A törlési kérés nem törli az ételt a játékból.`:
  active.before?`Azonosító: ${active.before.id}. A bal oldali érték a kérés alapja.`:
   'A név és a kategória kötelező. A hiányzó adatokat hagyd üresen.';
 byId('request-error').textContent=''
}
byId('type-edit').addEventListener('click',()=>setEditorAction('edit'));
byId('type-remove').addEventListener('click',()=>setEditorAction('remove'));
byId('close-editor').addEventListener('click',()=>editor.close());
editor.addEventListener('close',()=>{if(!editor.open){active=null;controls.clear()}});
byId('request-form').addEventListener('submit',event=>{
 event.preventDefault();
 if(!unlocked||!active)return;
 const {id,kind,before,action}=active,adding=action==='add';
 const after=action==='remove'?null:adding?{}:{...(active.after||before)};
 const error=byId('request-error');
 if(after)for(const [key,{field,input,before:original,initial}] of controls){
  try{
   if(!adding&&input.value===initial)continue;
   const parsed=parseAdminField(field,input.value,{adding});
   const value=!adding&&sameValue(parsed,original)?before[key]:parsed;
   if(value===undefined)delete after[key];
   else after[key]=value
  }catch(problem){
   const details=input.closest('details');if(details)details.open=true;
   error.textContent=problem.message;input.focus();return
  }
 }
 const request={id:id||crypto.randomUUID(),kind,action,before,after,note:byId('note').value.trim()};
 if(action==='edit'&&!request.note&&!adminChanges(request).length){
  error.textContent='Adj meg legalább egy változtatást vagy egy megjegyzést.';return
 }
 try{
  const latest=readDrafts();
  if(id&&!latest.some(item=>item.id===id)){error.textContent='A kérést időközben törölték egy másik lapon.';return}
  writeDrafts(id?latest.map(item=>item.id===id?request:item):[request,...latest])
 }catch{error.textContent='A kérés nem menthető. Ellenőrizd a böngésző helyi tárhelyét.';return}
 editor.close();switchView(true);byId('show-drafts').focus();announce('Kérés mentve ezen a böngészőn.')
});

function exportActions(requests){
 const actions=element('div');actions.className='actions';
 actions.append(button('Szöveg másolása',async()=>{
  try{await navigator.clipboard.writeText(adminText(requests));announce('A kérések szövege a vágólapra került.')}
  catch{announce('Nem sikerült másolni. Töltsd le a JSON-fájlt, vagy engedélyezd a vágólapot.')}
 }),button('JSON letöltése',()=>{
  const blob=new Blob([JSON.stringify({version:1,requests},null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=element('a');
  link.href=url;link.download='kapi-liget-keresek.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }));
 const url=adminIssueUrl(requests);
 if(url){
  const link=element('a','GitHub-űrlap megnyitása');
  link.className='button primary';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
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
function renderDrafts(){
 byId('draft-count').textContent=String(drafts.length);
 byId('empty-drafts').hidden=drafts.length>0;
 byId('all-actions').replaceChildren(...(drafts.length?[element('strong','Minden mentett kérés'),exportActions(drafts)]:[]));
 byId('draft-list').replaceChildren(...drafts.map(request=>{
  const row=element('li'),details=element('details'),summary=element('summary',adminTitle(request));
  details.append(summary);
  if(request.before)details.append(element('p',`Azonosító: ${request.before.id}`));
  const changes=element('dl');
  for(const {label,before,after} of adminChanges(request)){
   changes.append(element('dt',label),element('dd',`${displayAdminValue(before)} → ${displayAdminValue(after)}`))
  }
  details.append(changes);
  if(request.note){const note=element('p',request.note);note.className='draft-note';details.append(note)}
  details.append(exportActions([request]));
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
showGate();
