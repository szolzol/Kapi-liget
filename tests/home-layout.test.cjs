const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const http=require('node:http'),{spawn}=require('node:child_process'),{once}=require('node:events');
const candidates=[process.env.CHROME_BIN,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean);
const chrome=candidates.find(file=>fs.existsSync(file));

test('A főoldal minden állapota elfér a telefon látható területén',{skip:!chrome,timeout:90000},async()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','docs','index.html'));
 const server=http.createServer((request,response)=>{
  if(request.url==='/'||request.url.startsWith('/?')){response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});response.end(html)}
  else{response.writeHead(404);response.end()}
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kapi-layout-'));
 const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--disable-extensions','--remote-debugging-port=0',`--user-data-dir=${dir}`,'about:blank'],{stdio:'ignore'});
 let ws;
 try{
  const portFile=path.join(dir,'DevToolsActivePort');
  for(let i=0;i<100&&!fs.existsSync(portFile);i++)await new Promise(r=>setTimeout(r,100));
  assert.ok(fs.existsSync(portFile),'A Chrome hibakereső portja nem indult el');
  const [port,browserPath]=fs.readFileSync(portFile,'utf8').trim().split('\n');
  ws=new WebSocket(`ws://127.0.0.1:${port}${browserPath}`);await once(ws,'open');
  let next=0;const waiting=new Map();
  ws.addEventListener('message',event=>{
   const msg=JSON.parse(event.data),resolve=waiting.get(msg.id);
   if(resolve){waiting.delete(msg.id);msg.error?resolve.reject(Error(msg.error.message)):resolve.ok(msg.result)}
  });
  const send=(method,params={},sessionId)=>new Promise((ok,reject)=>{
   const id=++next;waiting.set(id,{ok,reject});ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}))
  });
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  const call=(method,params={})=>send(method,params,sessionId);
  const evaluate=async expression=>{
   const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
   return result.result.value
  };
  await call('Page.enable');await call('Runtime.enable');
  await call('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/`});
  let loaded=false;
  for(let i=0;i<100&&!loaded;i++){
   loaded=await evaluate("typeof draw==='function' && !!document.querySelector('#screen')");
   if(!loaded)await new Promise(r=>setTimeout(r,50))
  }
  assert.ok(loaded,'Az alkalmazás nem töltődött be');
  for(const width of [320,390,430])for(const height of [568,640,700,780]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   for(const state of ['fresh','course','pending','broken','broken-pending','night']){
    const layout=await evaluate(`(()=>{
     if(tour.open)tour.close();document.documentElement.classList.remove('touring');data=startState();meal=${state==='night'?-1:0};entryMeal=meal;tab='home';
     if('${state}'==='course')startLesson(me(),'guitar',day);
     if('${state}'.includes('broken'))me().course={id:'guitar',start:shift(day,-2)};
     if('${state}'.includes('pending'))me().entries.push({id:'minta',day,meal:0,food:'c539',amount:1,mode:'count',noReward:false,approved:false});
     draw();
     const last=document.querySelector('.home').lastElementChild,nav=document.querySelector('nav');
     const controls=[...document.querySelectorAll('.home button')].map(b=>b.getBoundingClientRect().height);
     return {height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,
      bottom:last.getBoundingClientRect().bottom,nav:nav.getBoundingClientRect().top,controls};
    })()`);
    const label=`${width}×${height} ${state}`;
    assert.ok(layout.height<=height+1,`${label}: a főoldal függőlegesen túlcsordul: ${layout.height}`);
    assert.ok(layout.width<=width,`${label}: vízszintes túlcsordulás`);
    assert.ok(layout.bottom<=layout.nav+1,`${label}: a navigáció eltakarja a tartalmat (${layout.bottom} > ${layout.nav})`);
    assert.ok(layout.controls.every(size=>size>=47),`${label}: túl kicsi érintési cél`);
   }
  }
  const popup=await evaluate(`(()=>{data.schedule.sleepEnabled=false;meal=currentClock().meal;me().course={id:'guitar',start:shift(day,-2)};draw();document.querySelector('[data-go="break"]').click();return {
   open:document.querySelector('dialog').open,restart:!!document.querySelector('dialog [data-go="restart"]'),
   choose:!!document.querySelector('dialog [data-go="hobbies"]')};})()`);
  assert.deepEqual(popup,{open:true,restart:true,choose:true});
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:400,deviceScaleFactor:1,mobile:true});
  const short=await evaluate(`(()=>{closePop();draw();window.scrollTo(0,document.documentElement.scrollHeight);
   const last=document.querySelector('.home').lastElementChild.getBoundingClientRect(),nav=document.querySelector('nav').getBoundingClientRect();
   return {scroll:document.documentElement.scrollHeight>innerHeight,visible:last.bottom<=nav.top};})()`);
  assert.deepEqual(short,{scroll:true,visible:true});
  const other=await evaluate(`(()=>{tab='book';draw();return document.querySelector('main').classList.contains('homeView')})()`);
  assert.equal(other,false);
  for(const width of [320,390,430]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
   const result=await evaluate(`(()=>{
    data=startState();meal=currentClock().meal;entryMeal=0;adultUntil=Date.now()+120000;pantry(true);
    const filter=document.querySelector('#pantryHealth');filter.value='healthy';filter.dispatchEvent(new Event('change'));
    const healthy=[...document.querySelectorAll('#pantryRows button')].every(b=>eligible(food(b.dataset.go.split(':')[1])));
    modal.scrollTop=modal.scrollHeight;
    const close=document.querySelector('#close').getBoundingClientRect(),box=modal.getBoundingClientRect();
    const sticky=close.top>=box.top&&close.bottom<=box.bottom;
    filter.value='other';filter.dispatchEvent(new Event('change'));
    const other=[...document.querySelectorAll('#pantryRows button')].every(b=>!eligible(food(b.dataset.go.split(':')[1])));
    filter.value='healthy';filter.dispatchEvent(new Event('change'));
    const query=document.querySelector('#pantryQuery');query.value=${JSON.stringify(width===390?'pirított':'')};query.dispatchEvent(new Event('input'));
    document.querySelector('[data-go="custom:c857"]').click();
    modal.scrollTop=modal.scrollHeight;
    const editClose=document.querySelector('#close').getBoundingClientRect(),editBounds=modal.getBoundingClientRect();
    const editSticky=editClose.top>=editBounds.top&&editClose.bottom<=editBounds.bottom;
    document.querySelector('#customForm [name=reward]').checked=false;
    document.querySelector('#customForm').requestSubmit();
    const row=document.querySelector('[data-go="custom:c857"]').getBoundingClientRect(),bounds=modal.getBoundingClientRect();
    const t=document.querySelector('#toast'),notice=t.getBoundingClientRect();
    const hit=document.elementFromPoint(notice.left+notice.width/2,notice.top+notice.height/2);
    return {healthy,other,sticky,editSticky,filter:document.querySelector('#pantryHealth').value,query:document.querySelector('#pantryQuery').value,scrolled:modal.scrollTop>0,visible:row.top>=bounds.top&&row.bottom<=bounds.bottom,
     toast:t.parentElement===modal&&t.textContent.includes('elmentettük')&&t.contains(hit),
     overflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   assert.deepEqual(result,{healthy:true,other:true,sticky:true,editSticky:true,filter:'all',query:width===390?'pirított':'',scrolled:width!==390,visible:true,toast:true,overflow:false},width+' px ételtár');
   await evaluate('closePop()');
  }
  const direct=await evaluate(`(async()=>{
   data=startState();meal=currentClock().meal;entryMeal=0;
   const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));
   const pin=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);
   const check=await verifier(pin,salt);save((p,d)=>{d.pin={salt,check}});
   portion('c539');const input=document.querySelector('#quantity input');input.value='1,5';
   document.querySelector('[data-go="portionCatalog"]').click();
   const gateShown=!!document.querySelector('#gate');
   const field=document.querySelector('#gate input');field.value=String(Number(pin)%9000+1000);
   if(field.value===pin)field.value=String(Number(pin)%8999+1001);
   document.querySelector('#gate').requestSubmit();
   for(let i=0;i<200&&!document.querySelector('#gate .error')?.textContent;i++)await new Promise(r=>setTimeout(r,10));
   const wrongRejected=!!document.querySelector('#gate .error')?.textContent&&!document.querySelector('#customForm');
   document.querySelector('#gate input').value=pin;document.querySelector('#gate').requestSubmit();
   for(let i=0;i<200&&!document.querySelector('#customForm');i++)await new Promise(r=>setTimeout(r,10));
   const unlocked=!!document.querySelector('#customForm');
   if(unlocked)document.querySelector('#customForm').requestSubmit();
   return {gateShown,wrongRejected,unlocked,returned:!!document.querySelector('#quantity'),
    amount:document.querySelector('#quantity input')?.value,notice:document.querySelector('#toast').parentElement===modal&&document.querySelector('#toast').textContent.includes('elmentettük')};
  })()`);
  assert.deepEqual(direct,{gateShown:true,wrongRejected:true,unlocked:true,returned:true,amount:'1,5',notice:true});
 }finally{
  ws?.close();proc.kill('SIGTERM');
  if(proc.exitCode===null&&proc.signalCode===null)await once(proc,'exit');
  server.close();await once(server,'close');
  fs.rmSync(dir,{recursive:true,force:true})
 }
});
