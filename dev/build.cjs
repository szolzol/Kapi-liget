const fs=require('node:fs'),path=require('node:path');
const base=__dirname,src=(file,encoding='utf8')=>fs.readFileSync(path.join(base,file),encoding);
const out=path.join(base,'..','docs');
const data=JSON.parse(src('foods.json'));
const css=src('base.css')+src('styles.css')+src('first.css');
const script='const FOODS='+JSON.stringify(data)+';\n'+['icons','pin','rules','backup','pixel','wardrobe','actor','foodart','feedback','app','journey','diary','parent','pantry','guide','voice','events'].map(mod=>'\n// '+mod+'.js\n'+src(mod+'.js')).join('\n');
const parts={OFL:src('Nunito-OFL.txt').replaceAll('--','‐‐'),CODE:script,STYLE:css,FONT:src('font.woff','base64'),BG:src('liget.webp','base64'),SCENES:src('scenes.webp','base64')};
const html=src('index.tpl').replace(/__(STYLE|CODE|OFL)__/g,(_,k)=>parts[k]).replace(/__(FONT|BG|SCENES)__/g,(_,k)=>parts[k]);
new Function(html.split('<script>')[1].split('</script>')[0]);
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),html);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
console.log(data.length+' étel, '+Buffer.byteLength(html)+' bájt.');

// A magyar táblázatkezelőknek szánt ellenőrző kivonat a forrásból készül.
const sources={ca:'Health Canada',pick:'PICK',mizo:'Mizo',water:'Víz',r:'Mintarecept'};
const cell=x=>'"'+(typeof x==='number'?String(x).replace('.',','):String(x??'')).replaceAll('"','""')+'"';
const rows=[['Azonosító','Étel','Csoport','Egység','Egységenként','Alapegység','kcal / 100 g vagy ml','Fehérje g / 100 g vagy ml','Zöldség és gyümölcs aránya','Forrás','Eredeti mennyiség g vagy ml','Eredeti kcal','Eredeti fehérje g','Összetevők 100 g ételben','Alapból látható','Kalandnapot adhat']];
for(const f of data){
 const parts=f.recipe?.map(([id,w])=>data.find(x=>x.id===id).name+' '+w+' g').join(' + ');
 rows.push([f.id,f.name,f.group,f.unit,f.size,f.base,f.k,f.pr,f.fv,sources[f.src],...(f.ref||[null,null,null]),parts,f.id==='virsli'?'nem':'igen',['virsli','water'].includes(f.id)?'nem':'igen'])
}
fs.writeFileSync(path.join(base,'..','Eteltar.csv'),'\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')+'\r\n');
