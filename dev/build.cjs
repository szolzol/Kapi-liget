const fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto');
const base=__dirname,src=(file,encoding='utf8')=>fs.readFileSync(path.join(base,file),encoding);
const out=path.join(base,'..','docs');
const version=require('../package.json').version;
const data=JSON.parse(src('foods.json'));
const css=src('base.css')+src('styles.css')+src('first.css');
const catalog='const FOODS='+JSON.stringify(data).replaceAll('<','\\u003c')+';\n';
const modules=names=>names.map(mod=>'\n// '+mod+'.js\n'+src(mod+'.js')).join('\n');
const script=catalog+modules(['icons','pin','rules','backup','storage','pixel','wardrobe','actor','foodart','feedback','app','journey','diary','parent','pantry','guide','install','voice','notice','household','events']);
const parts={VERSION:version,OFL:src('Nunito-OFL.txt').replaceAll('--','‐‐'),CODE:script,STYLE:css,FONT:src('font.woff','base64'),BG:src('liget.webp','base64'),SCENES:src('scenes.webp','base64')};
const html=src('index.tpl').replace(/__(STYLE|CODE|OFL|VERSION)__/g,(_,k)=>parts[k]).replace(/__(FONT|BG|SCENES)__/g,(_,k)=>parts[k]);
new Function(html.split('<script>')[1].split('</script>')[0]);
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),html);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
const icon=require('./pwa-icon.cjs'),manifest=JSON.parse(src('manifest.json')),worker=src('sw.js');
const adminStatus=JSON.parse(src('admin-status.json'));
const adminCode=catalog+'const ADMIN_CATALOG='+JSON.stringify(require('./admin-catalog.cjs')()).replaceAll('<','\\u003c')+';\nconst ADMIN_STATUS='+JSON.stringify(adminStatus).replaceAll('<','\\u003c')+';\n'+modules(['icons','pin','rules','pixel','wardrobe','actor','foodart','admin-model','admin']);
new Function(adminCode);
if(!Function('ADMIN_CATALOG','FOODS','ADMIN_STATUS',src('admin-model.js')+';return validAdminStatus(ADMIN_STATUS)')(require('./admin-catalog.cjs')(),JSON.parse(src('foods.json')),adminStatus))throw Error('Hibás dev/admin-status.json: futtasd a node dev/admin-status.cjs list parancsot.');
// A kincshátterek mintái ugyanazokból a játékbeli CSS-szabályokból készülnek.
const sampleCss=src('styles.css').split('\n').filter(line=>/^(:is\(\.scene,\.stage,\.sample\)|\.bg0\{)/.test(line)).join('\n').replace('__SCENES__',parts.SCENES);
const adminParts={VERSION:version,OFL:parts.OFL.replace(/[ \t]+$/gm,''),CODE:adminCode,STYLE:src('admin.css').replace('__FONT__',parts.FONT)+'\n'+sampleCss,ICON:Buffer.from(icon.svg()).toString('base64')};
const admin=src('admin.tpl').replace(/__(STYLE|CODE|OFL|ICON|VERSION)__/g,(_,key)=>adminParts[key]);
fs.mkdirSync(path.join(out,'admin'),{recursive:true});
fs.writeFileSync(path.join(out,'admin','index.html'),admin);
const buildId=crypto.createHash('sha256').update(html).update(src('manifest.json')).update(icon.svg()).update(icon.png(512)).update(icon.png(512,true)).update(worker).digest('hex').slice(0,16);
fs.writeFileSync(path.join(out,'manifest.webmanifest'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(out,'icon.svg'),icon.svg());
fs.writeFileSync(path.join(out,'icon-192.png'),icon.png(192));
fs.writeFileSync(path.join(out,'icon-512.png'),icon.png(512));
fs.writeFileSync(path.join(out,'icon-512-maskable.png'),icon.png(512,true));
fs.writeFileSync(path.join(out,'apple-touch-icon.png'),icon.png(180));
fs.writeFileSync(path.join(out,'sw.js'),worker.replace('__BUILD_ID__',buildId));
console.log(data.length+' étel, '+Buffer.byteLength(html)+' bájt; verzió '+version+', PWA build '+buildId+'.');

// A magyar táblázatkezelőknek szánt ellenőrző kivonat a forrásból készül.
const sources={ca:'Health Canada',pick:'PICK',mizo:'Mizo',water:'Víz',r:'Mintarecept',
 'snack-chocolate':'Tesco Finest tejcsokoládé','snack-nutella':'Nutella','snack-rudi':'Pöttyös',
 'snack-chips':'Tesco sós chips','snack-cola':'Coca-Cola Original','snack-icecream':'Tesco vaníliás jégkrém',
 'snack-biscuit':'Tempo kakaós keksz','snack-gummy':'Tesco gumicukor','snack-pretzel':'Csipet Ropi'};
const cell=x=>'"'+(typeof x==='number'?String(x).replace('.',','):String(x??'')).replaceAll('"','""')+'"';
const rows=[['Azonosító','Étel','Csoport','Egység','Egységenként','Alapegység','kcal / 100 g vagy ml','Fehérje g / 100 g vagy ml','Zöldség és gyümölcs aránya','Forrás','Eredeti mennyiség g vagy ml','Eredeti kcal','Eredeti fehérje g','Összetevők 100 g ételben','Alapból látható','Kalandnapot adhat']];
for(const f of data){
 const parts=f.recipe?.map(([id,w])=>data.find(x=>x.id===id).name+' '+w+' g').join(' + ');
 rows.push([f.id,f.name,f.group,f.unit,f.size,f.base,f.k,f.pr,f.fv,f.src==='example'?f.example+' · '+f.url+(f.url2?' · '+f.url2:'')+(f.sizeUrl?' · darabtömeg: '+f.sizeUrl:''):sources[f.src],...(f.ref||[null,null,null]),parts,f.replaced?'nem':'igen',f.reward===false?'nem':'igen'])
}
fs.writeFileSync(path.join(base,'..','Eteltar.csv'),'\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')+'\r\n');
