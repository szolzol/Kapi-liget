// Kizárólag a privát próbahely fájljai. A repo docs/ változatába nem kerül kapcsolat vagy kulcs.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),out=path.join(root,'dist/csaladi-liget/dist');
const {KAPI_CONTACT:contact,KAPI_PUBLIC_KEY:key='',KAPI_ORIGIN:origin}=process.env;
if(!contact||!origin||new URL(origin).origin!==origin||!origin.startsWith('https://')||
 (key&&!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)))throw Error('Hiányos vagy hibás privát próbakonfiguráció');
const code=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'client.js')],bundle:true,
 define:{KAPI_CONFIG:JSON.stringify({contact,key,origin})},minify:true,write:false,format:'iife'}).outputFiles[0].text;
fs.cpSync(path.join(root,'docs'),out,{recursive:true});
const index=path.join(out,'index.html');
const html=fs.readFileSync(index,'utf8').replace('<script>',()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script><script>');
fs.writeFileSync(index,html);
const sw=path.join(out,'sw.js');
const digest=require('node:crypto').createHash('sha256').update(html).digest('hex').slice(0,16);
fs.writeFileSync(sw,fs.readFileSync(sw,'utf8').replace('kapiliget-shell-','kapiliget-shell-'+digest+'-'));
