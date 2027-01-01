const adminKinds={
 food:{
  label:'Étel',
  fields:[
   ['name','Név','text',true],['group','Kategória','text',true],
   ['reward','Egészséges (a játékban jutalmazható)','boolean'],
   ['k','Energia (kcal / 100 g vagy ml)','number'],
   ['pr','Fehérje (g / 100 g vagy ml)','number'],
   ['fv','Zöldség és gyümölcs aránya (0–1)','ratio'],
   ['unit','Adag egysége','text'],['size','Egy adag tömege vagy térfogata','positive'],
   ['base','Alapegység','base'],['example','Termék- vagy receptpélda','text'],
   ['url','Forráshivatkozás','url'],['url2','Második forráshivatkozás','url'],
   ['src','Forráskód','text'],['ref','Referenciaadag (mennyiség, kcal, fehérje)','reference'],
   ['recipe','Recept (ételazonosító és gramm / 100 g)','recipe'],
   ['replaced','Alapból rejtett (történeti tétel)','boolean'],
   ['ico','Kép azonosítója','text'],['previousIcon','Korábbi képjel','text']
  ],
  value:(item,key)=>key==='reward'?(item.reward??item.id!=='virsli'):
   key==='replaced'?item.replaced===true:item[key]
 }
};
const adminActions={add:'Felvétel',edit:'Módosítás',remove:'Törlés'};
const adminStorage={pin:'kapiliget-admin.pin.v1',requests:'kapiliget-admin.requests.v1'};
const adminUrlLimit=6000;
const sameValue=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function parseAdminField(field,raw,{adding=false}={}){
 const [key,label,type,required]=field;
 const value=raw.trim(),invalid=()=>{throw Error(`${label}: ellenőrizd a megadott értéket.`)};
 if(!value){
  if(required)invalid();
  if(adding)return undefined;
  return ['number','ratio','positive'].includes(type)?null:undefined
 }
 if(type==='boolean'){
  if(value!=='true'&&value!=='false')invalid();
  return value==='true'
 }
 if(type==='base'){
  if(value!=='g'&&value!=='ml')invalid();
  return value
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
 const {fields,value}=adminKinds[request.kind];
 return fields.flatMap(([key,label])=>{
  const before=request.before?value(request.before,key):undefined;
  const after=request.after?value(request.after,key):undefined;
  // A hiányzó új jelölés nem javasol alapértéket.
  const desired=request.action==='add'?request.after[key]:after;
  return sameValue(before,desired)?[]:[{key,label,before,after:desired}]
 })
}
function displayAdminValue(value){
 if(value===undefined)return '—';
 if(value===null)return 'Ismeretlen';
 if(typeof value==='boolean')return value?'Igen':'Nem';
 if(typeof value==='number')return String(value).replace('.',',');
 return typeof value==='string'?value:JSON.stringify(value)
}
function adminTitle(request){
 return `${adminKinds[request.kind].label} · ${adminActions[request.action]}: ${(request.after||request.before).name}`
}
function adminText(requests){
 const indent=value=>String(value).split(/\r\n?|\n/).map(line=>'    '+line).join('\n');
 return requests.map(request=>{
  const lines=[indent(adminTitle(request))];
  if(request.before)lines.push(indent(`Azonosító: ${request.before.id}`));
  for(const {label,before,after} of adminChanges(request)){
   lines.push(indent(`${label}: ${displayAdminValue(before)} → ${displayAdminValue(after)}`))
  }
  if(request.note)lines.push(indent(`Megjegyzés: ${request.note}`));
  return lines.join('\n')
 }).join('\n\n')
}
function adminIssueUrl(requests){
 if(!requests.length)return null;
 const url=new URL('https://github.com/szolzol/Kapi-liget/issues/new');
 url.searchParams.set('title',requests.length===1?adminTitle(requests[0]):`Katalógusjavaslatok (${requests.length})`);
 url.searchParams.set('body',`Változtatási javaslat a Kapi-liget szerkesztőjéből:\n\n${adminText(requests)}`);
 return url.href.length<=adminUrlLimit?url.href:null
}
function adminSearch(value){
 return value.toLocaleLowerCase('hu').normalize('NFD').replace(/\p{M}/gu,'').trim()
}
