// Kizárólag a lefordított HTML-t adja vissza a helyi gépen.
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const filename=path.join(__dirname,'..','docs','index.html');
const server=http.createServer((req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0])){
  res.writeHead(404);res.end();return
 }
 try{
  const body=fs.readFileSync(filename);
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':body.length});res.end(body)
 }catch{res.writeHead(503);res.end('Futtasd a node dev/build.cjs parancsot.')}
});
server.on('error',e=>{console.error(e.message);process.exitCode=1});
server.listen(5500,'127.0.0.1',()=>console.log('Kapi-liget • http://127.0.0.1:5500/ • Leállítás Ctrl+C'));
