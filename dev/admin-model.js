// A kincs- és tanuláslista a buildben a játék szabályaiból készül (ADMIN_CATALOG).
const adminAreas=['Főképernyő','Étkezés és jóváhagyás','Napló','Kincsek','Tanulás','Szülői sarok','Telepítés és mentés','Egyéb'];
const itemActions={add:'Felvétel',edit:'Módosítás',remove:'Törlés'};
const adminKinds={
 general:{
  label:'Általános',
  actions:{bug:'Hibajelzés',idea:'Kérés'},
  title:item=>item.title,
  fields:[
   ['title','Rövid cím','text',true],
   ['area','Melyik részt érinti?','choice',true,{options:adminAreas.map(area=>[area,area])}],
   ['text','Leírás','long',true],
   ['device','Eszköz és böngésző','text']
  ],
  value:(item,key)=>item[key]
 },
 food:{
  label:'Étel',
  actions:itemActions,
  title:item=>item.name,
  basic:9,
  fields:[
   ['name','Név','text',true],
   ['group','Kategória','choice',false,{options:[...new Set(FOODS.map(food=>food.group))].sort((a,b)=>a.localeCompare(b,'hu')).map(group=>[group,group]),empty:'Nincs megadva'}],
   ['reward','Egészséges (a játékban jutalmazható)','boolean'],
   ['k','Energia (kcal / 100 g vagy ml)','number'],
   ['pr','Fehérje (g / 100 g vagy ml)','number'],
   ['fv','Zöldség és gyümölcs aránya (0–1)','ratio'],
   ['unit','Adag egysége','text'],['size','Egy adag tömege vagy térfogata','positive'],
   ['base','Alapegység','base'],['example','Termék- vagy receptpélda','text'],
   ['url','Forráshivatkozás','url'],['url2','Második forráshivatkozás','url'],['sizeUrl','Darabtömeg forrása','url'],
   ['src','Forráskód','text'],['ref','Referenciaadag (mennyiség, kcal, fehérje)','reference'],
   ['recipe','Recept (ételazonosító és gramm / 100 g)','recipe'],
   ['replaced','Alapból rejtett (történeti tétel)','boolean'],
   ['ico','Kép azonosítója','text'],['previousIcon','Korábbi képjel','text']
  ],
  value:(item,key)=>key==='reward'?(item.reward??item.id!=='virsli'):
   key==='replaced'?item.replaced===true:item[key]
 },
 treasure:{
  label:'Kincs',
  actions:itemActions,
  title:item=>item.name,
  fields:[
   ['name','Név','text',true],
   ['group','Kincsfajta','choice',true,{options:ADMIN_CATALOG.kinds.map((kind,index)=>[index,kind])}],
   ['price','Ár (csillag)','integer',true,{min:1,unit:'csillag'}],
   ['anim','Kép és animáció','describe']
  ],
  value:(item,key)=>key==='anim'?(item.anim??(item.id===undefined?undefined:'A jelenlegi játékbeli rajz')):item[key]
 },
 activity:{
  label:'Tanulás',
  actions:itemActions,
  title:item=>item.name,
  fields:[
   ['name','Név','text',true],
   ['days','Megtanulásához szükséges napok','integer',true,{min:0,unit:'nap'}],
   ['now','Kapi állapota a kapszulában','text'],
   ['tip','Buzdító mondat','text'],
   ['anim','Animáció','describe']
  ],
  value:(item,key)=>key==='anim'?(item.anim??(item.id===undefined?undefined:'A jelenlegi játékbeli animáció')):item[key]
 }
};
const adminStorage={pin:'kapiliget-admin.pin.v1',requests:'kapiliget-admin.requests.v1',sent:'kapiliget-admin.sent.v1'};
const adminUrlLimit=6000;
const sameValue=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const adminCreates=request=>!['edit','remove'].includes(request.action);

function parseAdminField(field,raw,{adding=false,keep}={}){
 const [,label,type,required,options={}]=field;
 const value=raw.trim(),invalid=()=>{throw Error(`${label}: ellenőrizd a megadott értéket.`)};
 // A korábbi, szabad szöveggel megadott érték megtartható.
 if(keep!==undefined&&keep!==null&&value===String(keep))return keep;
 if(!value){
  if(required)invalid();
  if(options.empty)return null;
  if(adding||['text','long','describe','choice'].includes(type))return undefined;
  return ['number','ratio','positive','integer'].includes(type)?null:undefined
 }
 if(type==='boolean'){
  if(value!=='true'&&value!=='false')invalid();
  return value==='true'
 }
 if(type==='base'){
  if(value!=='g'&&value!=='ml')invalid();
  return value
 }
 if(type==='choice'){
  const match=options.options.find(([option])=>String(option)===value);
  if(!match)invalid();
  return match[0]
 }
 if(type==='integer'){
  if(!/^\d{1,4}$/.test(value)||Number(value)<(options.min??0))invalid();
  return Number(value)
 }
 if(['number','ratio','positive'].includes(type)){
  if(!/^\d+(?:[.,]\d+)?$/.test(value))invalid();
  const n=Number(value.replace(',','.'));
  if(!Number.isFinite(n)||(type==='positive'&&n===0)||(type==='ratio'&&n>1))invalid();
  return n
 }
 if(type==='url'){
  if(!URL.canParse(value)||!['https:','http:'].includes(new URL(value).protocol))invalid()
 }
 if(type==='reference'||type==='recipe'){
  let data;
  try{data=JSON.parse(value)}catch{invalid()}
  const number=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
  if(type==='reference'){
   if(!Array.isArray(data)||data.length!==3||!number(data[0])||data[0]===0||
    !number(data[1])||(data[2]!==null&&!number(data[2])))invalid()
  }else if(!Array.isArray(data)||!data.length||!data.every(row=>Array.isArray(row)&&row.length===2&&
   typeof row[0]==='string'&&row[0].trim()&&number(row[1])&&row[1]>0))invalid();
  return data
 }
 return value
}

function adminChanges(request){
 const {fields,value}=adminKinds[request.kind],creating=adminCreates(request);
 return fields.flatMap(field=>{
  const [key,label]=field;
  const before=request.before?value(request.before,key):undefined;
  // A hiányzó új jelölés nem javasol alapértéket.
  const after=creating?request.after[key]:request.after?value(request.after,key):undefined;
  return sameValue(before,after)?[]:[{key,label,field,before,after}]
 })
}
function displayAdminValue(value,field){
 if(value===undefined)return '—';
 if(value===null)return field?.[4]?.empty||'Ismeretlen';
 const choice=field?.[4]?.options?.find(([option])=>option===value);
 if(choice)return choice[1];
 if(typeof value==='boolean')return value?'Igen':'Nem';
 if(typeof value==='number')return String(value).replace('.',',')+(field?.[4]?.unit?' '+field[4].unit:'');
 return typeof value==='string'?value:JSON.stringify(value)
}
function adminLines(request){
 const creating=adminCreates(request);
 return adminChanges(request).map(({label,field,before,after})=>({label,
  text:creating?displayAdminValue(after,field):request.action==='remove'?displayAdminValue(before,field):`${displayAdminValue(before,field)} → ${displayAdminValue(after,field)}`}))
}
function adminTitle(request){
 const kind=adminKinds[request.kind];
 return `${kind.label} · ${kind.actions[request.action]}: ${kind.title(request.after||request.before)}`
}
function adminText(requests){
 const indent=value=>String(value).split(/\r\n?|\n/).map(line=>'    '+line).join('\n');
 return requests.map(request=>{
  const lines=[indent(adminTitle(request))];
  if(request.before)lines.push(indent(`Azonosító: ${request.before.id}`));
  for(const {label,text} of adminLines(request))lines.push(indent(`${label}: ${text}`));
  if(request.note)lines.push(indent(`Megjegyzés: ${request.note}`));
  return lines.join('\n')
 }).join('\n\n')
}
// Közös állapot: a fejlesztő a dev/admin-status.json fájlban rögzíti, a build beégeti (ADMIN_STATUS).
// A párosítás a kérés teljes, beküldött szövegén alapul; egy betű eltérés már nem számít azonos kérésnek.
const adminIssueHead='Javaslat a Kapi-liget szerkesztőjéből:';
const adminStates={
 applied:{label:'Átvezetve',hint:'A kérés bekerült a játékba.',mark:'✓'},
 reviewed:{label:'Átnézve, nem átvezetve',hint:'A fejlesztő átnézte, de nem így került a játékba.',mark:'–'},
 pending:{label:'Pending',hint:'Beküldve, átnézésre vár.',mark:'?'}
};
function adminNormalizeBlock(text){
 return String(text).replace(/\r\n?/g,'\n').split('\n').map(line=>line.replace(/^ {4}/,'').trimEnd()).join('\n').replace(/^\n+|\n+$/g,'')
}
function adminBlock(request){return adminNormalizeBlock(adminText([request]))}
function adminIssueBlocks(body){
 const text=String(body).replace(/\r\n?/g,'\n'),start=text.indexOf(adminIssueHead);
 if(start<0)return [];
 // Új blokk csak üres sor után, egy ismert kérésfajta címsorával kezdődik; a megjegyzés belső üres sora nem vág.
 const titles=Object.values(adminKinds).map(kind=>kind.label).join('|');
 return text.slice(start+adminIssueHead.length).split(new RegExp(`\\n[ \\t]*\\n(?= {4}(?:${titles}) · )`)).map(adminNormalizeBlock).filter(Boolean)
}
function validAdminStatus(status){
 const text=x=>typeof x==='string'&&x.trim().length>0;
 return !!status&&status.version===1&&Array.isArray(status.issues)&&status.issues.every(issue=>
  Number.isInteger(issue.number)&&issue.number>0&&text(issue.title)&&Array.isArray(issue.items)&&issue.items.length>0&&
  issue.items.every(item=>text(item.text)&&Object.hasOwn(adminStates,item.state)&&(item.note===undefined||text(item.note))))
}
function adminStatusOf(request,status){
 const block=adminBlock(request);let found=null;
 for(const issue of status.issues)for(const item of issue.items)if(item.text===block)found={...item,issue:issue.number};
 return found
}
// Beküldött-e a kérés: a fejlesztő közös rögzítése, vagy a felhasználó saját, ezen a böngészőn tett visszaigazolása.
// Mindkettő a kérés pontos szövegére vonatkozik: a beküldés után szerkesztett változat új, be nem küldött kérés.
// Ha a saját jelölések nem olvashatók (sent===null), a közösen nem rögzített kérés állapota ismeretlen, nem „be nem küldött”.
function validAdminSent(list){
 return Array.isArray(list)&&list.every(item=>!!item&&typeof item.text==='string'&&item.text.length>0&&typeof item.at==='string'&&!Number.isNaN(Date.parse(item.at)))
}
function adminSubmission(request,status,sent){
 const shared=adminStatusOf(request,status);
 if(shared)return {source:'shared',...shared};
 const block=adminBlock(request);
 // Olvashatatlan saját jelölések mellett (sent===null) nem állítható, hogy a kérés nincs beküldve.
 if(sent===null)return {source:'unknown',text:block};
 const own=sent.find(item=>item.text===block);
 return own?{source:'self',at:own.at,text:block}:null
}
function adminUnsent(requests,status,sent){return requests.filter(request=>!adminSubmission(request,status,sent))}
function adminIssueUrl(requests){
 if(!requests.length)return null;
 const url=new URL('https://github.com/szolzol/Kapi-liget/issues/new');
 url.searchParams.set('title',requests.length===1?adminTitle(requests[0]):`Kapi-liget javaslatok (${requests.length})`);
 url.searchParams.set('body',`${adminIssueHead}\n\n${adminText(requests)}`);
 return url.href.length<=adminUrlLimit?url.href:null
}
function validAdminRequest(r){
 const kind=r&&typeof r==='object'&&Object.hasOwn(adminKinds,r.kind)?adminKinds[r.kind]:null;
 if(!kind||typeof r.id!=='string'||typeof r.note!=='string'||!Object.hasOwn(kind.actions,r.action))return false;
 const item=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&typeof kind.title(x)==='string';
 const known=x=>item(x)&&(typeof x.id==='string'||Number.isInteger(x.id));
 if(adminCreates(r)?r.before!==null:!known(r.before))return false;
 return r.action==='remove'?r.after===null:item(r.after)
}
function adminSearch(value){
 return value.toLocaleLowerCase('hu').normalize('NFD').replace(/\p{M}/gu,'').trim()
}
