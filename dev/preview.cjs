// A lefordított appot és a telepíthető változat offline erőforrásait adja vissza.
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const docs=path.join(__dirname,'..','docs');
const files=new Map([
 ['/','index.html'],['/index.html','index.html'],
 ['/admin','admin/index.html'],['/admin/','admin/index.html'],['/admin/index.html','admin/index.html'],
 ['/manifest.webmanifest','manifest.webmanifest'],['/sw.js','sw.js'],
 ['/icon.svg','icon.svg'],['/icon-192.png','icon-192.png'],['/icon-512.png','icon-512.png'],
 ['/icon-512-maskable.png','icon-512-maskable.png'],['/apple-touch-icon.png','apple-touch-icon.png']
]);
const types={'.html':'text/html; charset=utf-8','.webmanifest':'application/manifest+json','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const file=files.get(new URL(req.url,'http://127.0.0.1').pathname);
 if(!file){
  res.writeHead(404);res.end();return
 }
 try{
  const body=fs.readFileSync(path.join(docs,file));
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':body.length});res.end(body)
 }catch{res.writeHead(503);res.end('Futtasd a node dev/build.cjs parancsot.')}
});
server.on('error',e=>{console.error(e.message);process.exitCode=1});
server.listen(5500,'127.0.0.1',()=>console.log('Kapi-liget • http://127.0.0.1:5500/ • Leállítás Ctrl+C'));
