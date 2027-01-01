// A beküldött szerkesztői kérések közös állapota. Csak a fejlesztő futtatja; a build beégeti az admin oldalba.
//   node dev/admin-status.cjs import <issue> [--file törzs.txt --title "Cím"]
//   node dev/admin-status.cjs set <issue> <sorszám,sorszám|all> <applied|reviewed|pending> [--note "Indoklás"]
//   node dev/admin-status.cjs list [issue]
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const file=process.env.KAPI_ADMIN_STATUS||path.join(__dirname,'admin-status.json');
const src=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const model=Function('ADMIN_CATALOG','FOODS',src('admin-model.js')+';return {adminIssueBlocks,adminStates,validAdminStatus}')(
 require('./admin-catalog.cjs')(),JSON.parse(src('foods.json')));

function read(){
 const status=JSON.parse(fs.readFileSync(file,'utf8'));
 if(!model.validAdminStatus(status))throw Error('Hibás dev/admin-status.json.');
 return status
}
function write(status){
 if(!model.validAdminStatus(status))throw Error('A módosított állapot nem érvényes, nem mentettem.');
 fs.writeFileSync(file,JSON.stringify(status,null,1)+'\n')
}
function option(args,name){
 const i=args.indexOf(name);
 if(i<0)return undefined;
 if(i+1>=args.length)throw Error(`Hiányzik az érték: ${name}`);
 return args.splice(i,2)[1]
}
function show(issue){
 console.log(`#${issue.number} ${issue.title}`);
 issue.items.forEach((item,i)=>console.log(`${String(i+1).padStart(3)}. [${item.state}] ${item.text.split('\n')[0]}${item.note?' · '+item.note:''}`))
}
function run(argv){
 const args=[...argv],command=args.shift();
 if(command==='import'){
  const bodyFile=option(args,'--file'),givenTitle=option(args,'--title'),number=Number(args[0]);
  if(!Number.isInteger(number)||number<1)throw Error('Adj meg issue-számot.');
  const issue=bodyFile?{title:givenTitle||`#${number}`,body:fs.readFileSync(bodyFile,'utf8')}:
   JSON.parse(execFileSync('gh',['issue','view',String(number),'--repo','szolzol/Kapi-liget','--json','title,body'],{encoding:'utf8'}));
  const blocks=model.adminIssueBlocks(issue.body);
  if(!blocks.length)throw Error('Az issue nem a szerkesztőből küldött kérést tartalmaz.');
  const status=read();
  let entry=status.issues.find(item=>item.number===number);
  if(!entry){entry={number,title:issue.title,items:[]};status.issues.push(entry);status.issues.sort((a,b)=>a.number-b.number)}
  const known=new Set(entry.items.map(item=>item.text));
  const added=blocks.filter(text=>!known.has(text));
  entry.items.push(...added.map(text=>({text,state:'pending'})));
  write(status);console.log(`${added.length} új tétel pending állapotban.`);show(entry);return
 }
 if(command==='set'){
  const note=option(args,'--note'),[rawNumber,which,state]=args,status=read();
  const entry=status.issues.find(item=>item.number===Number(rawNumber));
  if(!entry)throw Error('Ez az issue még nincs importálva.');
  if(!Object.hasOwn(model.adminStates,state))throw Error('Állapot: applied, reviewed vagy pending.');
  const indexes=which==='all'?entry.items.map((_,i)=>i):String(which).split(',').map(n=>Number(n)-1);
  if(!indexes.length||indexes.some(i=>!Number.isInteger(i)||!entry.items[i]))throw Error('Érvénytelen sorszám.');
  for(const i of indexes){
   entry.items[i].state=state;
   if(note!==undefined){if(note.trim())entry.items[i].note=note.trim();else delete entry.items[i].note}
  }
  write(status);show(entry);return
 }
 if(command==='list'){
  const status=read();
  for(const issue of status.issues)if(!args[0]||issue.number===Number(args[0]))show(issue);return
 }
 throw Error('Használat: import | set | list (lásd a fájl elejét).')
}
if(require.main===module){
 try{run(process.argv.slice(2))}catch(error){console.error(error.message);process.exitCode=1}
}
module.exports={run};
