const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const http=require('node:http'),{spawn}=require('node:child_process'),{once}=require('node:events');
const candidates=[process.env.CHROME_BIN,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean);
const chrome=candidates.find(file=>fs.existsSync(file));

const liveCheatUrl=process.env.KAPI_CHEAT_URL;
test(liveCheatUrl?'Főoldali elrendezés és érintéses csalókódok az éles oldalon':'Mobil elrendezés, érintéses csalókódok és felületi folyamatok',{skip:!chrome,timeout:90000},async()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','docs','index.html'));
 const server=http.createServer((request,response)=>{
  if(request.url==='/'||request.url.startsWith('/?')){response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});response.end(html)}
  else if(request.url==='/icon-192.png')response.end(fs.readFileSync(path.join(__dirname,'..','docs','icon-192.png')));
  else if(request.url==='/outside'){response.writeHead(200,{'Content-Type':'text/html'});response.end('<!doctype html><title>Másik oldal</title>')}
  else if(['/Kapi-liget/admin','/Kapi-liget/admin/'].includes(request.url)){response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});response.end(fs.readFileSync(path.join(__dirname,'..','docs','admin','index.html')))}
  else if(request.url==='/admin/'){response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});response.end(fs.readFileSync(path.join(__dirname,'..','docs','admin','index.html')))}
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
  await call('Page.navigate',{url:liveCheatUrl||`http://127.0.0.1:${server.address().port}/`});
  let loaded=false;
  for(let i=0;i<100&&!loaded;i++){
   loaded=await evaluate("typeof draw==='function' && !!document.querySelector('#screen')");
   if(!loaded)await new Promise(r=>setTimeout(r,50))
  }
  assert.ok(loaded,'Az alkalmazás nem töltődött be');
  if(!liveCheatUrl){
   for(const width of [320,390,430]){
    await call('Emulation.setDeviceMetricsOverride',{width,height:width===320?568:844,deviceScaleFactor:1,mobile:true});
    assert.ok(await evaluate("document.fonts.ready.then(()=>welcome.scrollWidth<=innerWidth&&$('main').hidden)"));
    if(process.env.KAPI_SCREENSHOTS){
     const shot=await call('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'szulo-'+width+'.png'),Buffer.from(shot.data,'base64'))
    }
    await require('./household.cjs')(evaluate,call,width);
   }
   await require('./notice.cjs')(evaluate);
   // A külön Chrome-profilban hálózat nélkül is menjen a mentés és a visszaolvasás.
   await call('Network.enable');
   await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
   try{
    const result=await evaluate(`(async()=>{
     const before=gameStore.exportBackup();
     try{
      const changed=save(p=>{p.pet='Próba'});
      const backup=gameStore.exportBackup();
      localStorage.setItem(KEY,'{');read();
      const protectedSave=!save(()=>true)&&localStorage.getItem(KEY)==='{';
      gameStore.restore(await gameStore.prepareRestore(backup,null,startState()));read();
      return {changed,protectedSave,pet:me().pet,version:data.ver}
     }finally{
      gameStore.restore(await gameStore.prepareRestore(before,null,startState()));read();dismissNotice();draw()
     }
    })()`);
    assert.deepEqual(result,{changed:true,protectedSave:true,pet:'Próba',version:3})
   }finally{
    await call('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})
   }
  }
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const notice=()=>evaluate("document.querySelector('#toast .grow')?.textContent");
  const tap=async(key,count)=>{
   const point=await evaluate(`(()=>{const b=document.querySelector('nav [data-go="${key}"]'),r=b.getBoundingClientRect();
    return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),width:r.width,height:r.height,touch:getComputedStyle(b).touchAction}
   })()`);
   assert.ok(point.width>=44&&point.height>=44);
   if(['chest','hobbies'].includes(key))assert.equal(point.touch,'manipulation');
   for(let i=0;i<count;i++){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x,y:point.y}]});
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }
  };
  for(const width of [320,390,430]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
   await evaluate(`(()=>{
    if(tour.open)finishTour(false);data=startState();data.schedule.sleepEnabled=false;
    raw=localStorage.getItem(KEY);day=today();meal=currentClock().meal;move('home');
    window.tapTrace??=[];window.tapTrace.length=0;
    if(!window.tapObserver){window.tapObserver=true;
     for(const type of ['touchend','pointerup','click'])document.addEventListener(type,e=>{
      if(e.isTrusted&&e.target.closest('nav button'))window.tapTrace.push(type);
     },true);
    }
   })()`);
   const started=performance.now();
   await tap('chest',7);
   assert.equal(await notice(),'Még 3 koppintás…',width+' px visszaszámlálás');
   await tap('chest',2);
   assert.equal(await notice(),'Még 1 koppintás…');
   assert.equal(await evaluate('state().stars'),10);
   await tap('chest',1);
   assert.ok(performance.now()-started<3000);
   assert.equal(await notice(),'+10 csillag!');
   assert.deepEqual(await evaluate(`({
    stars:state().stars,scale:visualViewport.scale,overflow:document.documentElement.scrollWidth>innerWidth,
    clicks:tapTrace.filter(t=>t==='click').length,touches:tapTrace.filter(t=>t==='touchend').length,pointers:tapTrace.filter(t=>t==='pointerup').length
   })`),{stars:20,scale:1,overflow:false,clicks:10,touches:10,pointers:10},width+' px Kincsek');
   if(width===390){
    await tap('chest',5);
    await new Promise(r=>setTimeout(r,3050));
    await tap('chest',5);
    assert.equal(await evaluate('state().stars'),20,'A lejárt koppintások nem adódnak össze');
    await tap('book',1);await tap('chest',5);
    assert.equal(await evaluate('state().stars'),20,'A fülváltás nullázza a sorozatot');
   }
   await tap('hobbies',10);
   assert.match(await notice(),/^Nincs aktív tanulás/);
   await evaluate("save(p=>startLesson(p,'magic',day));draw()");
   await tap('hobbies',10);
   assert.equal(await notice(),'+3 bónusznap a tanuláshoz!');
   assert.deepEqual(await evaluate(`({
    meter:document.querySelector('.studying [role=progressbar]').getAttribute('aria-valuenow'),
    streak:state().streak,entries:me().entries.length,ver:data.ver
   })`),{meter:'3',streak:0,entries:0,ver:3},width+' px Tanulás');
   await evaluate("read();draw()");
   assert.deepEqual(await evaluate('[state().stars,progress(me(),day).points]'),[20,9]);
   await tap('hobbies',10);await tap('hobbies',10);
   assert.match(await notice(),/megtanultad a tevékenységet/);
   assert.deepEqual(await evaluate('[!!me().learned.magic,me().course,state().streak,me().entries.length]'),[true,null,0,0]);
  }
  await call('Emulation.setTouchEmulationEnabled',{enabled:false});
  for(const width of [320,390,430])for(const height of [500,568,915]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenWidth:width,screenHeight:Math.max(height,568)});
   const top=height===500?0:47,bottom=height===500?0:34;
   await call('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom}});
   const result=await evaluate(`(()=>{
    data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;tab='home';
    const p=me();p.pet='Fagyi';p.learned.dance=day;activateActivity(p,'dance',day,meal);
    p.entries.push({id:'minta',day,meal,food:'c539',amount:1,mode:'count',noReward:false,approved:true},
     {id:'varakozo',day,meal,food:'c544',amount:1,mode:'count',noReward:false,approved:false});
    p.course={id:'magic',start:shift(day,-2)};draw();window.scrollTo(0,1000);
    const box=q=>document.querySelector(q).getBoundingClientRect();
    const name=$('.petname .trunc'),badge=$('.activityBadge'),pix=badge.querySelector('.pix'),label=badge.querySelector('span');
    const css=getComputedStyle(badge),wanted=pix.getBoundingClientRect().width+label.scrollWidth+
     ['columnGap','paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((n,k)=>n+parseFloat(css[k]),0);
    return {fits:document.documentElement.scrollHeight<=visualViewport.height+1&&scrollY===0&&
     box('.home .adventure').bottom<=box('nav').top&&box('nav').bottom<=visualViewport.height+1,
     safe:parseFloat(getComputedStyle($('nav')).paddingBottom)>${bottom}&&parseFloat(getComputedStyle($('header')).paddingTop)>${top},
     name:name.textContent==='Fagyi'&&name.scrollWidth<=name.clientWidth&&parseFloat(getComputedStyle(name).fontSize)>=28,
     compact:badge.textContent==='Táncol'&&box('.activityBadge').width<=wanted+1,
     targets:[...document.querySelectorAll('header button,.home button,nav button,.homeScene>.speak')].every(b=>b.getBoundingClientRect().height>=44),
     scene:box('.homeScene').height>=box('.homeScene>.speak').height+2,
     dimensions:[document.documentElement.scrollHeight,visualViewport.height,scrollY,box('header').height,box('.home .adventure').bottom,box('nav').top,box('nav').bottom,box('.homeScene').height,...[...$('.home').children].map(el=>el.getBoundingClientRect().height)]};
   })()`);
   const {dimensions,...checks}=result;
   assert.deepEqual(checks,{fits:true,safe:true,name:true,compact:true,targets:true,scene:true},width+'×'+height+' px biztonsági peremmel: '+dimensions);
  }
  // A bónuszteszt értesítése ne takarja el a következő képernyőképen a tanulást.
  await evaluate('dismissNotice()');
  // Éhes Kapi gondolatbuboréka: a jeleneten belül marad, a pöttyök nem lógnak Kapi feje elé, nem takarja a felolvasás gombot, nem okoz görgetést.
  for(const [width,height] of [[320,568],[390,844],[430,915]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenWidth:width,screenHeight:height});
   const bubble={ready:await evaluate(`(()=>{
    data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;tab='home';
    const p=me();p.activity='rest';p.activityPeriod=null;draw();window.scrollTo(0,1000);
    thinkState=()=>'c593';think();return true})()`)};
   await new Promise(r=>setTimeout(r,700));
   Object.assign(bubble,await evaluate(`(()=>{
    const el=$('.homeScene .thought'),r=el.getBoundingClientRect(),sc=$('.homeScene').getBoundingClientRect(),sp=$('.homeScene>.speak').getBoundingClientRect();
    const img=el.querySelector('img').getBoundingClientRect(),L=$('.thinkLayer').getBoundingClientRect();
    const head={left:L.left+L.width*51/192,right:L.left+L.width*130/192,top:L.top+L.height*33/144,bottom:L.top+L.height*97/144};
    const apart=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
    return {shown:!el.hidden,dots:[...el.querySelectorAll('i')].every(d=>apart(d.getBoundingClientRect(),head)),label:el.getAttribute('aria-label'),inside:r.left>=sc.left&&r.right<=sc.right&&r.top>=sc.top&&r.bottom<=sc.bottom,
     clear:r.right<=sp.left||r.left>=sp.right||r.bottom<=sp.top||r.top>=sp.bottom,big:img.width>=28||img.width,
     fits:document.documentElement.scrollHeight<=visualViewport.height+1&&scrollY===0,touch:getComputedStyle($('.thinkLayer')).pointerEvents};
   })()`));
   delete bubble.ready;
   assert.deepEqual(bubble,{shown:true,dots:true,label:'Kapi erre gondol: Eper',inside:true,clear:true,big:true,fits:true,touch:'none'},width+'×'+height+' px gondolatbuborék');
   if(process.env.KAPI_SCREENSHOTS){
    fs.mkdirSync(process.env.KAPI_SCREENSHOTS,{recursive:true});
    const shot=await call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,`gondolat-${width}.png`),Buffer.from(shot.data,'base64'))
   }
  }
  assert.equal(await evaluate(`(()=>{const p=me();p.entries.push({id:'gondolat',day,meal,food:'c539',amount:1,mode:'count',noReward:false,approved:true});p.activity='rest';p.activityPeriod=null;draw();return !!$('.thinkLayer')})()`),false,'jóllakott Kapi nem gondol ételre');
  assert.equal(await evaluate(`(()=>{const p=me();p.learned.dance=day;activateActivity(p,'dance',day,meal);draw();return !!$('.thinkLayer')})()`),false,'tevékenység közben nincs gondolat');
  // #3: a napló külön összegzi az egészséges és nem egészséges kalóriát, az egészséges sor zöld; nyolc bundaszín, napi egy csere.
  for(const [width,height] of [[320,568],[390,844],[430,915]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenWidth:width,screenHeight:height});
   const diary=await evaluate(`(()=>{exitModal();if(!('__prevKey' in window)){window.__prevKey=localStorage.getItem(KEY);window.__prevRaw=raw}data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;
    const p=me();p.entries=[{id:'h1',day,meal:0,food:'c544',amount:1,mode:'count',noReward:false,approved:true},{id:'h2',day,meal:0,food:'virsli',amount:1,mode:'count',noReward:true,approved:true}];
    localStorage.setItem(KEY,JSON.stringify(data));raw=localStorage.getItem(KEY);viewDay=day;move('book');window.scrollTo(0,0);
    const split=[...document.querySelectorAll('.kcalSplit span')],green=document.querySelectorAll('.list button.frame.rewardFood');
    return {head:[...document.querySelectorAll('.kcalHead > *')].map(x=>x.textContent.replace(/[0-9,.]+/g,'N')),split:split.map(x=>x.textContent.replace(/[0-9,.]+/g,'N')),green:green.length,bg:green[0]&&getComputedStyle(green[0]).backgroundColor,label:green[0]?.textContent.includes('Egészséges ·'),smiles:!!document.querySelector('.kcalSplit .healthy svg')&&!!green[0]?.querySelector('.healthyMark svg'),baseline:(()=>{const m=green[0].querySelector('.healthyMark'),r=document.createRange();r.selectNodeContents(m.lastChild);const a=r.getBoundingClientRect();r.setStart(m.nextSibling,0);r.setEnd(m.nextSibling,3);const b=r.getBoundingClientRect();return Math.abs(a.bottom-b.bottom)<=1&&Math.abs(a.top-b.top)<=1})(),
     wide:document.documentElement.scrollWidth>innerWidth,wrap:split.every(x=>x.getBoundingClientRect().right<=innerWidth)}})()`);
   assert.deepEqual(diary,{head:['N tétel','≈ N kcal'],split:['Egészséges · ≈ N kcal','Nem egészséges · ≈ N kcal'],green:1,bg:'rgb(226, 245, 223)',label:true,smiles:true,baseline:true,wide:false,wrap:true},width+' px napló');
   if(process.env.KAPI_SCREENSHOTS){const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,`naplo-egeszseges-${width}.png`),Buffer.from(shot.data,'base64'))}
   const fur=await evaluate(`(async()=>{const wait=()=>new Promise(r=>setTimeout(r,80));
    editProfile(data.who,true);await wait();const radios=[...document.querySelectorAll('#profileForm input[name=fur]')];
    const first={labels:[...document.querySelectorAll('.colors small')].map(x=>x.textContent).join(),aria:radios.map(r=>r.getAttribute('aria-label')).slice(4).join(),count:radios.length,disabled:radios.filter(r=>r.disabled).length,fits:[...document.querySelectorAll('.colors .pick')].every(x=>{const t=x.querySelector('small').getBoundingClientRect(),b=x.getBoundingClientRect();return t.left>=b.left&&t.right<=b.right&&b.height>=48}),note:$('.furNote').textContent};
    radios[5].checked=true;$('#profileForm').requestSubmit();await wait();
    const after={fur:me().fur,stamped:Number.isSafeInteger(me().furAt)};
    editProfile(data.who,true);await wait();const again=[...document.querySelectorAll('#profileForm input[name=fur]')];
    const locked={disabled:again.filter(r=>r.disabled).length,checked:again.findIndex(r=>r.checked),note:$('.furNote').textContent.startsWith('A szőrszín legközelebb ')};
    again[6].disabled=false;again[6].checked=true;$('#profileForm').requestSubmit();await wait();
    const blocked={error:$('#profileForm .error').textContent.startsWith('A szőrszín legközelebb '),fur:me().fur};
    return {first,after,locked,blocked}})()`);
   assert.deepEqual(fur,{first:{labels:'Barna,Szürke,Fehér,Fekete,Rózsa,Kék,Világos,Lila',aria:'Rózsaszín,Világoskék,Világosbarna,Világoslila',count:8,disabled:0,fits:true,note:'A szőrszín 24 óránként egyszer változtatható.'},after:{fur:5,stamped:true},
    locked:{disabled:7,checked:5,note:true},blocked:{error:true,fur:5}},width+' px bundaszín');
   if(process.env.KAPI_SCREENSHOTS){await evaluate(`exitModal();editProfile(data.who,true);true`);await new Promise(r=>setTimeout(r,300));const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,`bunda-${width}.png`),Buffer.from(shot.data,'base64'))}
  }
  await evaluate(`exitModal();if(__prevKey===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,__prevKey);raw=__prevRaw;delete window.__prevKey;true`);
  await call('Emulation.setSafeAreaInsetsOverride',{insets:{}});
  const repaired=await evaluate(`(()=>{
   const d=startState(),p=d.profiles[0];p.pet='Minta';p.owned=[0];p.wear[0]=0;p.spent=40;p.bonusStars=-10;
   p.course={id:'magic',start:today(),bonusDays:-3};
   localStorage.setItem(KEY,JSON.stringify(d));read();
   const saved=JSON.parse(localStorage.getItem(KEY)).profiles[0];
   return [me().pet,state().stars,progress(me(),today()).points,saved.spent,saved.creditStars,saved.bonusStars,saved.course.bonusDays,saved.owned[0]];
  })()`);
  assert.deepEqual(repaired,['Minta',0,0,40,30,0,0,0]);
  const foodNotices=await evaluate(`(()=>{
   data.schedule.sleepEnabled=false;meal=currentClock().meal;move('menu');
   const result=[];
   const noWarning=()=>!inside.textContent.includes('aránya ennél az ételnél nem ismert');
   for(const parent of [false,true]){
    data.requireApproval=!parent;
    if(parent)adultUntil=Date.now()+120000;
    portion('x-veg-soup');result.push(noWarning()&&!!$('#quantity'));closePop();
   }
   adultUntil=Date.now()+120000;customDialog();result.push(noWarning()&&!!$('#customForm'));exitModal();
   return result;
  })()`);
  assert.deepEqual(foodNotices,[true,true,true],'Új ételnél nincs külön figyelmeztetés az ismeretlen arányról');
  await checkStatusLayout();
  if(liveCheatUrl)return;
  for(const width of [320,390,430]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
   const initial=await evaluate(`(async()=>{
    if(tour.open)tour.close();data=startState();data.schedule={breakfast:0,lunch:1,dinner:2,sleep:1439,sleepEnabled:false};
    day=today();meal=currentClock().meal;entryMeal=meal;entryDay=day;tab='menu';raw=localStorage.getItem(KEY);
    const salt=Array.from({length:16},(_,i)=>i+1);data.pin={salt,check:await verifier('2468',salt)};
    menuPage();portion('c539');document.querySelector('#quantity').requestSubmit();
    return {book:tab==='book',pending:!me().entries[0].approved,review:modal.open};
   })()`);
   assert.deepEqual(initial,{book:true,pending:true,review:true},width+' px első étel');
   await evaluate(`(()=>{inside.querySelector('[data-go^="approve:"]').click();
    document.querySelector('#gate input').value='2468';document.querySelector('#gate').requestSubmit()})()`);
   for(let i=0;i<100&&!await evaluate("!!inside.querySelector('[data-go=moreFood]')");i++)await new Promise(r=>setTimeout(r,20));
   const first=await evaluate(`(()=>{
    const heading=inside.querySelector('h2'),range=document.createRange();range.selectNodeContents(heading);
    const close=document.querySelector('#close').getBoundingClientRect();
    const headingClear=[...range.getClientRects()].every(r=>r.right<=close.left||r.left>=close.right||r.bottom<=close.top||r.top>=close.bottom);
    return {approved:me().entries[0].approved,book:tab==='book',more:!!inside.querySelector('[data-go=moreFood]'),headingClear};
   })()`);
   assert.deepEqual(first,{approved:true,book:true,more:true,headingClear:true},width+' px első PIN');
   if(process.env.KAPI_SCREENSHOTS){
    const shot=await call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'etkezes-'+width+'.png'),Buffer.from(shot.data,'base64'));
   }
   const boundaries=await evaluate(`(()=>{
    const g=mealGrant, valid=validMealGrant(g),expired=!validMealGrant({...g,until:Date.now()-1});
    data.profiles.push(profile('Minta','Kapi','berry'));data.who=1;const other=!validMealGrant(g);data.who=0;
    return {valid,expired,other};
   })()`);
   assert.deepEqual(boundaries,{valid:true,expired:true,other:true},width+' px feloldás határai');
   const second=await evaluate(`(()=>{
    inside.querySelector('[data-go=moreFood]').click();portion('c544');document.querySelector('#quantity').requestSubmit();
    return {approved:me().entries[0].approved,same:me().entries[0].meal===me().entries[1].meal,
     book:tab==='book',more:!!inside.querySelector('[data-go=moreFood]'),pin:!!document.querySelector('#gate')};
   })()`);
   assert.deepEqual(second,{approved:true,same:true,book:true,more:true,pin:false},width+' px folytatás');
   const editProtected=await evaluate(`(()=>{
    inside.querySelector('[data-go=moreFood]').click();const old=me().entries.find(e=>e.food==='c539');
    portion(old.food,old.id,true);document.querySelector('#quantity').requestSubmit();
    return {pin:!!document.querySelector('#gate'),approved:old.approved};
   })()`);
   assert.deepEqual(editProtected,{pin:true,approved:true},width+' px régi tétel javítása');
   const ended=await evaluate(`(()=>{
    exitModal();move('menu');portion('c593');document.querySelector('#quantity').requestSubmit();
    return {pending:!me().entries[0].approved,approval:!!inside.querySelector('[data-go^="approve:"]')};
   })()`);
   assert.deepEqual(ended,{pending:true,approval:true},width+' px lezárt folyamat');
   const protectedProfile=await evaluate(`(()=>{
    closePop();move('home');document.querySelector('[data-go=profiles]').click();
    inside.querySelector('[data-go=addProfile]').click();
    return {pin:!!document.querySelector('#gate'),notEditing:!inside.querySelector('#profileForm')};
   })()`);
   assert.deepEqual(protectedProfile,{pin:true,notEditing:true},width+' px új profil védelme');
   const retiredFoods=await evaluate(`(()=>{
    closePop();pantry(true);document.querySelector('#pantryQuery').value='Tej 2%';document.querySelector('#pantryQuery').dispatchEvent(new Event('input'));
    return {marked:inside.textContent.includes('Korábbi, szerkesztés után választható'),overflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   assert.deepEqual(retiredFoods,{marked:true,overflow:false},width+' px korábbi étel');
   const background=await evaluate(`(()=>{
    mealGrant={who:data.who,day,meal,until:Date.now()+120000};
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;
    return {cleared:mealGrant===null};
   })()`);
   assert.deepEqual(background,{cleared:true},width+' px alkalmazásváltás');
   const modalCheck=await evaluate(`(()=>{
    closePop();pop(heading('Próba')+'<form><input value="régi"></form>');let confirms=0;
    const originalConfirm=window.confirm;window.confirm=()=>{confirms++;return false};const input=inside.querySelector('input');input.value='új';input.dispatchEvent(new Event('input',{bubbles:true}));
    const outside=()=>{modal.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0}));modal.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:0,clientY:0}))};
    outside();const retained=modal.open&&input.value==='új'&&confirms===1;
    const selectable=getComputedStyle(input).userSelect;
    window.confirm=()=>true;outside();const closed=!modal.open;window.confirm=originalConfirm;
    return {retained,closed,selectable};
   })()`);
   assert.deepEqual(modalCheck,{retained:true,closed:true,selectable:'text'},width+' px modál');
  }
  for(const width of [320,360,390,430,460,499])for(const height of [568,640,700,780]){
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
  for(const width of [320,390,430]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
   for(let group=0;group<6;group++){
    const treasure=await evaluate(`(()=>{
     if(tour.open)tour.close();data=startState();data.schedule.sleepEnabled=false;meal=currentClock().meal;entryMeal=meal;category=${group};tab='chest';shopPage();
     const first=document.querySelector('.grid button'),rect=first.getBoundingClientRect();
     return {id:first.dataset.go,width:document.documentElement.scrollWidth,large:rect.width>=44&&rect.height>=44};
    })()`);
    assert.deepEqual(treasure,{id:'item:'+(97+group),width,large:true},width+' px kincs '+group);
    await evaluate(`itemDialog(${97+group})`);
    const detail=await evaluate(`(()=>({open:modal.open,name:inside.textContent.includes(shop[${97+group}].name),price:inside.textContent.includes('3'),overflow:document.documentElement.scrollWidth>innerWidth}))()`);
    assert.deepEqual(detail,{open:true,name:true,price:true,overflow:false});
    if(width===390&&process.env.KAPI_SCREENSHOTS){
     const shot=await call('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'kincs-'+group+'.png'),Buffer.from(shot.data,'base64'));
    }
    const purchased=await evaluate(`(()=>{
     inside.querySelector('[data-go="buy:${97+group}"]').click();
     return {owned:me().owned.includes(${97+group}),wear:me().wear[${group}],stars:state().stars};
    })()`);
    assert.deepEqual(purchased,{owned:true,wear:97+group,stars:7},width+' px vásárlás');
   }
   const lesson=await evaluate(`(()=>{
    data=startState();data.schedule.sleepEnabled=false;meal=currentClock().meal;entryMeal=meal;tab='hobbies';me().entries.push({id:'pelda',day,meal,food:'c539',amount:1,mode:'count',noReward:false,approved:true});
    hobbyPage();const first=[...document.querySelectorAll('.poster button')].find(b=>b.dataset.go==='lesson:shower');
    first.click();return {open:modal.open,one:inside.textContent.includes('1'),overflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   assert.deepEqual(lesson,{open:true,one:true,overflow:false},width+' px zuhanyzás');
   if(width===390&&process.env.KAPI_SCREENSHOTS){
    const shot=await call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'zuhany.png'),Buffer.from(shot.data,'base64'));
   }
   const learned=await evaluate(`(()=>{
    inside.querySelector('[data-go="begin:shower"]').click();
    return {learned:!!me().learned.shower,course:me().course,active:activeActivity(me(),day,meal),night:activeActivity(me(),day,-1)};
   })()`);
   assert.deepEqual(learned,{learned:true,course:null,active:'shower',night:''},width+' px tanulás');
   const frames=await evaluate(`(()=>{const c=document.createElement('canvas');c.width=192;c.height=144;
    const ctx=c.getContext('2d');actor(ctx,me(),'happy','shower',.3);const first=c.toDataURL();
    ctx.clearRect(0,0,192,144);actor(ctx,me(),'happy','shower',1.1);return first!==c.toDataURL()})()`);
   assert.equal(frames,true,width+' px zuhany mozgás');
   if(width===390&&process.env.KAPI_SCREENSHOTS){
    const shot=await call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'zuhany-aktiv.png'),Buffer.from(shot.data,'base64'));
   }
   const icons=await evaluate(`(()=>{
    data=startState();tab='home';meal=0;entryMeal=0;draw();
    const matches=type=>{const template=document.createElement('template');template.innerHTML=icon(type,35);return document.querySelector('.feed .big svg')?.outerHTML===template.content.firstElementChild.outerHTML};
    const fresh=matches('cutlery');
    me().entries.push({id:'minta',day,meal:0,food:'c539',amount:1,mode:'count',noReward:false,approved:true});draw();
    const logged=matches('check');
    meal=-1;draw();const night=matches('moon');
    return {fresh,logged,night};
   })()`);
   assert.deepEqual(icons,{fresh:true,logged:true,night:true},width+' px étkezésikon');
   for(const id of ['magic','space']){
    const lessonLayout=await evaluate(`(()=>{
     data=startState();tab='home';meal=0;entryMeal=0;me().course={id:'${id}',start:day};draw();
     const meter=document.querySelector('.home .meter'),rect=meter.getBoundingClientRect(),parent=meter.parentElement.getBoundingClientRect();
     const home={steps:meter.children.length,max:meter.getAttribute('aria-valuemax'),fits:rect.left>=parent.left&&rect.right<=parent.right,overflow:document.documentElement.scrollWidth>innerWidth};
     lesson('${id}');const detail=inside.textContent.includes('7')&&inside.textContent.includes('egészséges nap kell');closePop();return {home,detail};
    })()`);
    assert.deepEqual(lessonLayout,{home:{steps:7,max:'7',fits:true,overflow:false},detail:true},width+' px '+id+' hét nap');
   }
  }
  const popup=await evaluate(`(()=>{data.schedule.sleepEnabled=false;meal=currentClock().meal;me().course={id:'guitar',start:shift(day,-2)};draw();document.querySelector('[data-go="break"]').click();return {
   open:document.querySelector('dialog').open,restart:!!document.querySelector('dialog [data-go="restart"]'),
   choose:!!document.querySelector('dialog [data-go="hobbies"]')};})()`);
  assert.deepEqual(popup,{open:true,restart:true,choose:true});
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:400,deviceScaleFactor:1,mobile:true});
  const short=await evaluate(`(()=>{closePop();draw();window.scrollTo(0,document.documentElement.scrollHeight);
   const last=document.querySelector('.home').lastElementChild.getBoundingClientRect(),nav=document.querySelector('nav').getBoundingClientRect();
   return {scroll:document.documentElement.scrollHeight>innerHeight,visible:last.bottom<=nav.top,header:scrollY>0&&Math.abs(document.querySelector('header').getBoundingClientRect().top)<1};})()`);
  assert.deepEqual(short,{scroll:true,visible:true,header:true},'görgetéskor a fejléc fent marad');
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  const desk=await evaluate(`(()=>{tab='hobbies';draw();window.scrollTo(0,document.documentElement.scrollHeight);
   const h=document.querySelector('header').getBoundingClientRect();return {scroll:scrollY>0,top:Math.abs(h.top)<1,name:!!document.querySelector('header').textContent.trim()}})()`);
  assert.deepEqual(desk,{scroll:true,top:true,name:true},'asztali nézetben is rögzített fejléc');
  await evaluate("tab='home';draw();true");
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:400,deviceScaleFactor:1,mobile:true});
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
    const origin=document.querySelector('#pantryFilter');origin.value='factory';origin.dispatchEvent(new Event('change'));
    const query=document.querySelector('#pantryQuery');query.value=${JSON.stringify(width===390?'pirított':'')};query.dispatchEvent(new Event('input'));
    document.querySelector('[data-go="custom:c857"]').click();
    modal.scrollTop=modal.scrollHeight;
    const editClose=document.querySelector('#close').getBoundingClientRect(),editBounds=modal.getBoundingClientRect();
    const editSticky=editClose.top>=editBounds.top&&editClose.bottom<=editBounds.bottom;
    document.querySelector('#customForm').requestSubmit();
    const row=document.querySelector('[data-go="custom:c857"]').getBoundingClientRect(),bounds=modal.getBoundingClientRect();
    const scrolled=modal.scrollTop>0,visible=row.top>=bounds.top&&row.bottom<=bounds.bottom;
    document.querySelector('[data-go="custom:c857"]').click();
    document.querySelector('#customForm [name=reward]').checked=false;
    document.querySelector('#customForm').requestSubmit();
    const t=document.querySelector('#toast'),notice=t.getBoundingClientRect();
    const hit=document.elementFromPoint(notice.left+notice.width/2,notice.top+notice.height/2);
    const preserved=document.querySelector('#pantryHealth').value==='healthy'&&document.querySelector('#pantryFilter').value==='factory'&&
     document.querySelector('#pantryQuery').value===${JSON.stringify(width===390?'pirított':'')}&&!document.querySelector('[data-go="custom:c857"]');
    const toast=t.parentElement===modal&&t.textContent.includes('jelenlegi szűrésben nem látható')&&t.contains(hit);
    document.querySelector('#pantryHealth').value='other';document.querySelector('#pantryHealth').dispatchEvent(new Event('change'));
    document.querySelector('#pantryQuery').value='pirított';document.querySelector('#pantryQuery').dispatchEvent(new Event('input'));
    document.querySelector('[data-go="custom:c857"]').click();
    document.querySelector('#customForm [name=title]').value='Minta módosítás';document.querySelector('#customForm').requestSubmit();
    const renamed=document.querySelector('#pantryHealth').value==='other'&&document.querySelector('#pantryFilter').value==='factory'&&
     document.querySelector('#pantryQuery').value==='pirított'&&!document.querySelector('[data-go="custom:c857"]');
    document.querySelector('#pantryQuery').value='Minta';document.querySelector('#pantryQuery').dispatchEvent(new Event('input'));
    document.querySelector('[data-go="custom:c857"]').click();document.querySelector('#customForm [name=reward]').checked=true;
    document.querySelector('#customForm').requestSubmit();
    const toHealthy=document.querySelector('#pantryHealth').value==='other'&&document.querySelector('#pantryFilter').value==='factory'&&
     document.querySelector('#pantryQuery').value==='Minta'&&!document.querySelector('[data-go="custom:c857"]')&&eligible(food('c857'));
    return {healthy,other,sticky,editSticky,scrolled,visible,preserved,toast,renamed,toHealthy,overflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   assert.deepEqual(result,{healthy:true,other:true,sticky:true,editSticky:true,scrolled:width!==390,visible:true,preserved:true,toast:true,renamed:true,toHealthy:true,overflow:false},width+' px ételtár');
   await evaluate('closePop()');
   const foodChoices=await evaluate(`(()=>{
    data=startState();meal=0;entryMeal=0;editId='';query='';group='';sort='az';tab='menu';menuPage();
    const banana=!!document.querySelector('[data-go="food:c544"]');
    const filter=document.querySelector('#group');filter.value='@healthy';filter.dispatchEvent(new Event('change'));
    const cards=[...document.querySelectorAll('.foodTile')];
    const healthy=cards.length>0&&cards.every(b=>eligible(food(b.dataset.go.slice(5)))&&b.classList.contains('rewardFood')&&b.querySelector('.foodBadge[aria-hidden="true"]')&&b.getAttribute('aria-label').includes('egészséges'));
    const badgeFits=cards.every(b=>{const badge=b.querySelector('.foodBadge').getBoundingClientRect(),label=b.lastElementChild.getBoundingClientRect(),image=b.querySelector('.icon').getBoundingClientRect(),tile=b.getBoundingClientRect();
     const apart=(a,c)=>a.right<=c.left||c.right<=a.left||a.bottom<=c.top||c.bottom<=a.top;
     return badge.left>=tile.left&&badge.right<=tile.right&&apart(badge,label)&&apart(badge,image)});
    filter.value='@other';filter.dispatchEvent(new Event('change'));
    const others=[...document.querySelectorAll('.foodTile')];
    const other=others.length>0&&others.every(b=>!eligible(food(b.dataset.go.slice(5)))&&!b.querySelector('.foodBadge')&&b.getAttribute('aria-label').includes('nem egészséges'));
    const search=document.querySelector('#query');search.value='paradicsomleves';search.dispatchEvent(new Event('input'));
    const noResult=document.querySelector('#foods').textContent.includes('Nincs találat');
    filter.value='@healthy';filter.dispatchEvent(new Event('change'));
    const soup=!!document.querySelector('[data-go="food:c1234"] .foodBadge');
    return {banana,healthy,badgeFits,other,noResult,soup,overflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   assert.deepEqual(foodChoices,{banana:true,healthy:true,badgeFits:true,other:true,noResult:true,soup:true,overflow:false},width+' px ételválasztó');
   const backfill=await evaluate(`(()=>{
    day=today();data=startState();
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Budapest',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const minute=+parts.find(p=>p.type==='hour').value*60 + +parts.find(p=>p.type==='minute').value;
    data.schedule=minute>=2?{breakfast:0,lunch:1,dinner:2,sleep:1439,sleepEnabled:false}:{breakfast:2,lunch:3,dinner:4,sleep:5,sleepEnabled:false};
    data.requireApproval=false;raw=localStorage.getItem(KEY);meal=2;entryMeal=2;tab='home';sort='az';
    me().entries=[
     {id:'later-apple',day,meal:2,food:'c539',amount:1,mode:'count',noReward:false,approved:true,rewardStars:1},
     {id:'same-banana',day,meal:0,food:'c544',amount:1,mode:'count',noReward:false,approved:true,rewardStars:1},
     {id:'same-pending',day,meal:0,food:'c440',amount:1,mode:'count',noReward:false,approved:false}
    ];query='szűkített';group='@other';pageLimit=1;draw();
    document.querySelector('[data-go="meal:0"]').click();
    const cleared=document.querySelector('#query').value===''&&document.querySelector('#group').value===''&&pageLimit===18;
    const apple=!!document.querySelector('[data-go="food:c539"]');
    const banana=document.querySelector('[data-go="review:same-banana"]');
    const recorded=!!banana&&banana.textContent.includes('Már a naplóban')&&banana.getAttribute('aria-label').includes('Már a naplóban');
    const tile=banana?.getBoundingClientRect(),label=banana?.querySelector('.foodLogged')?.getBoundingClientRect();
    const labelFits=!!tile&&!!label&&label.left>=tile.left&&label.right<=tile.right&&label.top>=tile.top&&label.bottom<=tile.bottom;
    if(banana)banana.click();
    const canReview=modal.open&&inside.textContent.includes('Jóváhagyva')&&!!inside.querySelector('[data-go="adjust:same-banana"]');
    if(modal.open)closePop();
    let pages=0;while(document.querySelector('[data-go="more"]')&&pages++<20)document.querySelector('[data-go="more"]').click();
    const allVisible=document.querySelectorAll('.foodTile').length===selectFoods(data,'','','az',me()).length&&
     !!document.querySelector('[data-go="food:virsli"]')&&!!document.querySelector('[data-go="review:same-pending"]');
    document.querySelector('[data-go="review:same-pending"]').click();
    const pending=!!inside.querySelector('[data-go="approve:same-pending"]');closePop();
    const count=me().entries.length;portion('c544');document.querySelector('#quantity').requestSubmit();
    const duplicateBlocked=me().entries.length===count&&toast.textContent.includes('már felvitted');closePop();
    const search=document.querySelector('#query');search.value='alma';search.dispatchEvent(new Event('input'));
    const choose=document.querySelector('[data-go="food:c539"]');if(choose)choose.click();
    if(document.querySelector('#quantity'))document.querySelector('#quantity').requestSubmit();
    const apples=me().entries.filter(e=>e.day===day&&e.meal===0&&e.food==='c539');
    const saved=apples.length===1&&apples[0].approved&&apples[0].rewardStars===1&&me().entries.some(e=>e.id==='later-apple'&&e.meal===2);
    if(modal.open)closePop();move('home');document.querySelector('[data-go="meal:0"]').click();
    const input=document.querySelector('#query');input.value='alma';input.dispatchEvent(new Event('input'));
    const existing=apples.length===1&&!!document.querySelector('[data-go="review:'+apples[0].id+'"]');
    editId=apples[0]?.id||'';menuPage();const editing=!!document.querySelector('[data-go="food:c539"]');
    return {cleared,apple,recorded,labelFits,canReview,allVisible,pending,duplicateBlocked,saved,existing,editing,overflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   assert.deepEqual(backfill,{cleared:true,apple:true,recorded:true,labelFits:true,canReview:true,allVisible:true,pending:true,duplicateBlocked:true,saved:true,existing:true,editing:true,overflow:false},width+' px korábbi étkezés');
   const date=await evaluate(`(()=>{
    data=startState();day=today();meal=currentClock().meal;viewDay='2024-12-26';tab='book';journal();
    const weekday=document.querySelector('#weekday'),picker=document.querySelector('#day'),capsule=document.querySelector('.diaryDateValue');
    const r=weekday.getBoundingClientRect(),p=picker.getBoundingClientRect(),c=capsule.getBoundingClientRect(),prev=document.querySelector('[data-go="prev"]').getBoundingClientRect(),next=document.querySelector('[data-go="next"]').getBoundingClientRect();
    const lineFits=()=>{const h=document.querySelector('.kcalHead'),a=h.querySelector('span').getBoundingClientRect(),b=h.querySelector('strong').getBoundingClientRect(),line=parseFloat(getComputedStyle(h.querySelector('strong')).lineHeight);return a.right<=b.left&&b.height<=line*1.1};
    const result={label:weekday.textContent,described:picker.getAttribute('aria-describedby'),fits:c.left>=prev.right&&c.right<=next.left&&p.left>=c.left&&p.right<=r.left+1&&r.right<=c.right&&document.documentElement.scrollWidth<=innerWidth,
     aligned:Math.abs(c.height-prev.height)<1&&Math.abs(c.height-next.height)<1&&Math.abs(c.top-prev.top)<1&&Math.abs(c.top-next.top)<1,
     emptyLine:lineFits(),dateVisible:picker.scrollWidth<=picker.clientWidth};
    document.querySelector('[data-go="prev"]').click();result.previous=document.querySelector('#weekday').textContent;
    document.querySelector('[data-go="next"]').click();result.next=document.querySelector('#weekday').textContent;
    document.querySelector('#day').value='2024-12-23';document.querySelector('#day').dispatchEvent(new Event('change'));result.changed=document.querySelector('#weekday').textContent;
    me().entries.push({id:'minta',day:'2024-12-23',meal:0,food:'c544',amount:1,mode:'count',noReward:false,approved:true},
     {id:'hiányos',day:'2024-12-23',meal:0,food:'c539',amount:null,mode:'count',noReward:false,approved:true});
    journal();result.totalLine=lineFits()&&document.querySelector('.kcalHead strong').textContent.includes('kcal');
    result.partial=document.querySelector('.kcal').textContent.includes('Részösszeg')&&document.querySelector('.kcal').textContent.includes('adag nélkül');
    me().entries[0].amount=100000;me().entries[0].snapshot={...food('c544'),size:5000,k:1000};journal();
    result.largeTotalLine=lineFits();
    day=today();return result;
   })()`);
   assert.deepEqual(date,{label:'csütörtök',described:'weekday',fits:true,aligned:true,emptyLine:true,dateVisible:true,previous:'szerda',next:'csütörtök',changed:'hétfő',totalLine:true,partial:true,largeTotalLine:true},width+' px napló dátuma és összegzése');
   const info=await evaluate(`(()=>{
    data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;tab='book';journal();
    const button=document.querySelector('[data-go="journalGuide"]'),template=document.createElement('template');template.innerHTML=icon('bulb',23);
    const bulb=button.querySelector('svg').outerHTML===template.content.firstElementChild.outerHTML;
    button.click();let sound=document.querySelector('dialog [data-go="speak"]');
    const text=document.querySelector('dialog p')?.textContent;
    const title=document.querySelector('#modalHeading')?.textContent;
    const fits=()=>{const r=sound.getBoundingClientRect(),b=modal.getBoundingClientRect(),close=document.querySelector('#close').getBoundingClientRect();return r.left>=b.left&&r.right<=b.right&&(r.top>=close.bottom||r.right<=close.left)};
    const ready=!!sound&&!sound.disabled&&sound.dataset.say===text&&fits();
    data.soundEnabled=false;showChildInfo();sound=document.querySelector('dialog [data-go="speak"]');
    const muted=sound.disabled&&sound.classList.contains('soundOff');
    data.soundEnabled=true;meal=-1;showChildInfo();sound=document.querySelector('dialog [data-go="speak"]');
    const night=sound.disabled&&sound.classList.contains('soundOff');
    const noTable=!modal.textContent.includes('WHO')&&!modal.textContent.includes('Források és módszer');
    closePop();return {bulb,title,ready,muted,night,noTable};
   })()`);
   assert.deepEqual(info,{bulb:true,title:'Ezt érdemes tudnod',ready:true,muted:true,night:true,noTable:true},width+' px gyerekeknek szóló tájékoztató');
   const guide=await evaluate(`(()=>{
    data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;tab='home';draw();beginTour();
    const coach=tour.querySelector('.coach'),next=tour.querySelector('[data-tour="next"]'),button=next.getBoundingClientRect();
    const welcome=tour.querySelector('#tourTitle').textContent==='Üdvözöllek a Kapi-Ligetben!'&&
     tour.querySelector('#tourCopy').textContent==='Gyermeked ezen az appon keresztül játékosan szoktatható rá a változatos, kitartó egészséges étkezésre. Megmutatom hogyan! :)';
    const centered=tour.classList.contains('welcome')&&tour.querySelector('.beam').hidden&&getComputedStyle(tour.querySelector('.beam')).display==='none'&&button.bottom<=innerHeight&&button.top>=0&&coach.scrollWidth<=coach.clientWidth;
    next.click();const beam=tour.querySelector('.beam'),petStep=!beam.hidden&&getComputedStyle(beam).display!=='none'&&beam.tabIndex===0&&tour.querySelector('#tourCopy').textContent.includes('simogasd');
    const original=animate;let pet=false;animate=(...args)=>{pet=args[4]===true&&args[5]===true};beam.click();animate=original;
    tour.querySelector('[data-tour="prev"]').click();const back=tour.classList.contains('welcome')&&beam.hidden;
    tour.querySelector('[data-tour="exit"]').click();const closed=!tour.open;
    beginTour(true);let steps=0;while(tour.open&&steps<20){tour.querySelector('[data-tour="next"]').click();steps++}
    const finished=steps===11&&!tour.open&&localStorage.getItem(ONBOARD)==='seen'&&toast.textContent.includes('Részletes kézikönyv');
    howItWorks();const nutrition=document.querySelector('.nutritionGuide'),text=nutrition?.textContent||'';
    const parent=!!nutrition&&text.includes('becsült')&&text.includes('jóváhagyott')&&text.includes('nem orvosi tanács')&&
     modal.textContent.includes('Gyermeked')&&modal.textContent.includes('Szülői sarokban');
    closePop();return {welcome,centered,petStep,pet,back,closed,finished,parent};
   })()`);
   assert.deepEqual(guide,{welcome:true,centered:true,petStep:true,pet:true,back:true,closed:true,finished:true,parent:true},width+' px bemutató és szülői kézikönyv');
  }
  const homeAndShop=await evaluate(`(()=>{
   data=startState();meal=0;entryMeal=0;tab='home';draw();
   const star=document.querySelector('.mealPotential');
   const starOnly=!!star?.querySelector('svg')&&!star.textContent.trim();
   tab='chest';draw();return {starOnly,shop:document.querySelector('#screen').textContent.includes('Költsd el csillagaidat és alakíts át!')};
  })()`);
  assert.deepEqual(homeAndShop,{starOnly:true,shop:true});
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
  const brush=await evaluate(`(()=>{
   closePop();data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;entryMeal=meal;
   delete me().learned.brush;raw=JSON.stringify(data);localStorage.setItem(KEY,raw);tab='hobbies';draw();
   const card=document.querySelector('[data-go="lesson:brush"]'),shown=!!card&&card.textContent.includes('Fogmosás');
   const retired=!document.querySelector('[data-go="lesson:catdollhouse"]');
   card.click();const available=!!document.querySelector('[data-go="play:brush"]');
   const before=Date.now(),stars=state().stars;document.querySelector('[data-go="play:brush"]').click();
   return {shown,retired,available,hungry:!state().awake,activity:activeActivity(me(),day,meal),saved:!!me().learned.brush,
    duration:me().activityPeriod.until-before,stars:state().stars===stars,badge:document.querySelector('.activityBadge').textContent.trim()};
  })()`);
  assert.equal(brush.shown,true);assert.equal(brush.retired,true);assert.equal(brush.available,true);assert.equal(brush.hungry,true);
  assert.equal(brush.activity,'brush');assert.equal(brush.saved,true);assert.ok(brush.duration>=180000&&brush.duration<180100);
  assert.equal(brush.stars,true);assert.equal(brush.badge,'Fogat mos');
  for(const width of [320,390,430])for(const height of [568,640,700]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   const fit=await evaluate(`(()=>{draw();const badge=document.querySelector('.activityBadge').getBoundingClientRect(),nav=document.querySelector('nav').getBoundingClientRect(),last=document.querySelector('.home').lastElementChild.getBoundingClientRect();return {width:document.documentElement.scrollWidth,badgeFits:badge.left>=0&&badge.right<=innerWidth,bottom:last.bottom,nav:nav.top}})()`);
   assert.ok(fit.width<=width&&fit.badgeFits&&fit.bottom<=fit.nav+1,width+'×'+height+' px fogmosás');
  }
  async function checkStatusLayout(){
   for(const width of [320,360,390,430,460,499])for(const height of [568,640,700,780]){
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    const errors=await evaluate(`(()=>{
    data=startState();data.schedule.sleepEnabled=false;day=today();meal=0;entryMeal=meal;tab='home';me().pet='Mazsolka';
    const errors=[];
    for(const fed of [false,true])for(const busy of [false,true])for(const h of Object.values(hobbies).filter(h=>!h.retired)){
     me().entries=fed?[{id:'minta',day,meal,food:'c539',amount:1,mode:'count',noReward:false,approved:true}]:[];
     if(busy)me().entries.push({id:'varakozo',day,meal,food:'c544',amount:1,mode:'count',noReward:false,approved:false});
     me().course=busy?{id:'guitar',start:shift(day,-2)}:null;
     me().learned[h.id]=day;me().activity=h.id;me().activityPeriod={day,meal,until:Date.now()+60000};draw();
     const state=document.querySelector('.stateBadge'),badge=document.querySelector('.activityBadge'),name=document.querySelector('.petname'),a=state.getBoundingClientRect(),b=badge.getBoundingClientRect(),n=name.getBoundingClientRect(),text=badge.querySelector('span');
     const last=document.querySelector('.home').lastElementChild.getBoundingClientRect(),nav=document.querySelector('nav').getBoundingClientRect();
     const caption=fed||h.id==='brush'?h.now:hobbies.rest.now;
     if(state.textContent.trim()!==(fed?'Boldog':'Éhes')||text.textContent!==caption||
       Math.abs((a.top+a.bottom)-(b.top+b.bottom))>2||Math.abs((a.top+a.bottom)-(n.top+n.bottom))>2||
       n.right>a.left+1||a.right>b.left+1||n.width<44||n.height<44||!name.getAttribute('aria-label')?.includes('Mazsolka')||
       document.documentElement.scrollWidth>${width}||b.right>${width}||text.getBoundingClientRect().width<1||text.scrollHeight>text.clientHeight+1||last.bottom>nav.top+1)
      errors.push({fed,busy,id:h.id,state:state.textContent.trim(),caption:text.textContent,width:document.documentElement.scrollWidth,inner:innerWidth,font:getComputedStyle(badge).fontSize,textWidth:text.scrollWidth,textClient:text.clientWidth,home:document.querySelector('.home').getBoundingClientRect().toJSON(),row:document.querySelector('.home>.row').getBoundingClientRect().toJSON(),line:document.querySelector('.statusline').getBoundingClientRect().toJSON(),bottom:last.bottom,nav:nav.top,n:n.toJSON(),a:a.toJSON(),b:b.toJSON()});
    }
    meal=-1;draw();
    const sleeping=document.querySelector('.stateBadge')?.getBoundingClientRect(),name=document.querySelector('.petname').getBoundingClientRect();
    if(document.querySelector('.stateBadge')?.textContent.trim()!=='Alszik'||document.querySelector('.activityBadge')||
       Math.abs((sleeping.top+sleeping.bottom)-(name.top+name.bottom))>2||name.right>sleeping.left+1)errors.push({night:true});
    return errors;
   })()`);
    assert.deepEqual(errors,[],width+'×'+height+' px név, állapot és tevékenység egy sorban');
   }
  }
  await evaluate(`(()=>{meal=currentClock().meal;entryMeal=meal})()`);
  for(const width of [320,390,430]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
   const labels=await evaluate(`(()=>{
    const errors=[];me().pet='Mazsolka';
    me().entries=[{id:'minta',day,meal,food:'c539',amount:1,mode:'count',noReward:false,approved:true}];
    for(const h of Object.values(hobbies).filter(h=>!h.retired)){
     me().learned[h.id]=day;me().activity=h.id;me().activityPeriod={day,meal,until:Date.now()+60000};draw();
     const badge=document.querySelector('.activityBadge'),text=badge.querySelector('span'),r=badge.getBoundingClientRect(),name=document.querySelector('.petname .trunc');
     const style=getComputedStyle(text),truncated=text.scrollWidth>text.clientWidth+1;
     if(text.textContent!==h.now||badge.getAttribute('aria-label')!=='Aktuális tevékenység: '+h.now||text.clientWidth<1||text.scrollHeight>text.clientHeight+1||
       truncated&&style.textOverflow!=='ellipsis'||r.right>innerWidth||name.scrollWidth>name.clientWidth+1)errors.push({id:h.id,truncated,scrollWidth:text.scrollWidth,clientWidth:text.clientWidth,right:r.right,nameWidth:name.scrollWidth,nameClient:name.clientWidth});
    }
    return errors;
   })()`);
   assert.deepEqual(labels,[],width+' px minden tevékenység olvasható');
   if(process.env.KAPI_SCREENSHOTS){
    await evaluate(`(()=>{me().activity='plane';me().activityPeriod={day,meal,until:Date.now()+60000};draw()})()`);
    const shot=await call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'tevekenyseg-'+width+'.png'),Buffer.from(shot.data,'base64'));
   }
   await evaluate(`(()=>{me().activity='brush';me().activityPeriod={day,meal,until:Date.now()+60000};draw()})()`);
  }
  if(process.env.KAPI_SCREENSHOTS){
   await call('Emulation.setDeviceMetricsOverride',{width:390,height:700,deviceScaleFactor:1,mobile:true});
   await evaluate(`(()=>{me().learned.dance=day;me().activity='dance';me().activityPeriod={day,meal,until:Date.now()+60000};draw()})()`);
   const dance=await call('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'tanc-aktiv.png'),Buffer.from(dance.data,'base64'));
   await evaluate(`(()=>{move('menu');query='kenyér';menuPage()})()`);
   const foods=await call('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,'kenyerek.png'),Buffer.from(foods.data,'base64'));
   await evaluate(`(()=>{move('home');me().activity='brush';me().activityPeriod={day,meal,until:Date.now()+60000};draw()})()`);
  }
  const expiry=await evaluate(`(async()=>{
   me().activityPeriod.until=Date.now()+80;draw();await new Promise(r=>setTimeout(r,150));
   return {activity:me().activity,badge:document.querySelector('.activityBadge').textContent.trim()};
  })()`);
  assert.deepEqual(expiry,{activity:null,badge:'Lustálkodik'});
  const legacy=await evaluate(`(()=>{
   data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;me().course={id:'catdollhouse',start:day};
   raw=JSON.stringify(data);localStorage.setItem(KEY,raw);tab='hobbies';draw();
   const hidden=!document.querySelector('[data-go="lesson:catdollhouse"]')&&!document.querySelector('.studying');
   document.querySelector('[data-go="lesson:guitar"]').click();document.querySelector('[data-go="begin:guitar"]').click();
   return {hidden,newCourse:me().course.id};
  })()`);
  assert.deepEqual(legacy,{hidden:true,newCourse:'guitar'});
  const sleeping=await evaluate(`(()=>{
   data=startState();meal=-1;tab='home';draw();
   const blocked=document.querySelector('nav [data-go="hobbies"]').disabled;
   lesson('brush');const noPlay=!document.querySelector('[data-go="play:brush"]');
   closePop();return {blocked,noPlay};
  })()`);
  assert.deepEqual(sleeping,{blocked:true,noPlay:true});
  const base=`http://127.0.0.1:${server.address().port}`;
  await call('Page.navigate',{url:base+'/outside'});
  for(let i=0;i<100&&await evaluate('location.pathname')!=='/outside';i++)await new Promise(r=>setTimeout(r,20));
  await call('Page.navigate',{url:base+'/'});
  for(let i=0;i<100&&!await evaluate("location.pathname==='/' && !!history.state?.kapiligetExitGuard");i++)await new Promise(r=>setTimeout(r,20));
  const count=await evaluate('history.length');
  await call('Page.reload');
  for(let i=0;i<100;i++){
   await new Promise(r=>setTimeout(r,20));
   if(await evaluate("performance.getEntriesByType('navigation')[0]?.type==='reload' && !!history.state?.kapiligetExitGuard"))break;
  }
  assert.equal(await evaluate('history.length'),count,'Az újratöltés nem halmoz őrbejegyzéseket');
  await call('Input.dispatchMouseEvent',{type:'mousePressed',x:2,y:2,button:'left',clickCount:1});
  await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:2,y:2,button:'left',clickCount:1});
  await evaluate("window.realConfirm=window.confirm;window.exitPrompts=0;window.confirm=()=>{window.exitPrompts++;return false};pop('<p>Nyitott ablak</p>');history.back()");
  await new Promise(r=>setTimeout(r,200));
  assert.deepEqual(await evaluate("({path:location.pathname,prompts:window.exitPrompts,guard:!!history.state?.kapiligetExitGuard,modal:document.querySelector('dialog').open})"),{path:'/',prompts:1,guard:true,modal:true});
  await evaluate("history.back()");
  await new Promise(r=>setTimeout(r,200));
  assert.equal(await evaluate('window.exitPrompts'),2,'Az elutasítás utáni következő visszalépés ismét megerősítést kér');
  await evaluate("window.confirm=()=>true;history.back()");
  for(let i=0;i<100&&await evaluate('location.pathname')!=='/outside';i++)await new Promise(r=>setTimeout(r,20));
  assert.equal(await evaluate('location.pathname'),'/outside','A megerősített visszalépés elhagyja az alkalmazást');
  await evaluate('history.forward()');
  for(let i=0;i<100;i++){
   await new Promise(r=>setTimeout(r,20));
   if(await evaluate("location.pathname==='/' && !!history.state?.kapiligetExitGuard"))break;
  }
  assert.equal(await evaluate("location.pathname==='/' && !!history.state?.kapiligetExitGuard"),true,'Előrelépéskor a védelem újra aktív');
  await call('Input.dispatchMouseEvent',{type:'mousePressed',x:2,y:2,button:'left',clickCount:1});
  await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:2,y:2,button:'left',clickCount:1});
  await evaluate('window.confirm=window.realConfirm||window.confirm');
  const nativeDialog=new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Nem jelent meg a böngésző megerősítő ablaka')),3000);
   const listener=event=>{
    const msg=JSON.parse(event.data);
    if(msg.method!=='Page.javascriptDialogOpening'||msg.sessionId!==sessionId)return;
    clearTimeout(timeout);ws.removeEventListener('message',listener);
    call('Page.handleJavaScriptDialog',{accept:false}).then(()=>resolve(msg.params.message),reject);
   };
   ws.addEventListener('message',listener);
  });
  await evaluate('history.back()');
  assert.equal(await nativeDialog,'Biztosan kilépsz a Kapi-ligetből?');
  assert.equal(await evaluate("location.pathname==='/' && !!history.state?.kapiligetExitGuard"),true);
  const adminUrl=`http://127.0.0.1:${server.address().port}/admin/`;
  const ready=async expression=>{
   for(let i=0;i<100;i++){
    if(await evaluate(expression).catch(()=>false))return;
    await new Promise(r=>setTimeout(r,50))
   }
   assert.fail(expression)
  };
  // Jobb felső lakat: egy koppintás a szülői PIN, tíz gyors koppintás a szerkesztő, a megnyílt PIN-ablak fölött is.
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate("if(modal.open)closePop();adultUntil=0;data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;move('home');true");
  const lockPoint=await evaluate(`(()=>{const b=document.querySelector('button.pin[data-go="adult"]'),r=b.getBoundingClientRect();
   return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:r.width,h:r.height,right:innerWidth-r.right,top:r.top}})()`);
  assert.ok(lockPoint.w>=44&&lockPoint.h>=44&&lockPoint.right<40&&lockPoint.top<80,JSON.stringify(lockPoint));
  const touchAt=async({x,y},count=1)=>{
   for(let i=0;i<count;i++){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }
  };
  await touchAt(lockPoint);
  await ready("modal.open && modal.classList.contains('pinGate')");
  await new Promise(r=>setTimeout(r,900));
  const cancel=await evaluate("(()=>{const r=document.querySelector('.pinClose').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()");
  await touchAt(cancel);
  await ready("!modal.open");
  assert.equal(await evaluate("location.pathname"),'/','Az egyszeri lakat után a Mégse a játékban marad');
  await touchAt(lockPoint,7);
  assert.deepEqual(await evaluate("({open:modal.open,gate:modal.classList.contains('pinGate'),focus:document.activeElement?.type,path:location.pathname,notice:document.querySelector('#toast .grow')?.textContent})"),
   {open:true,gate:true,focus:'password',path:'/',notice:'Még 3 koppintás…'});
  await touchAt(lockPoint,3);
  await ready(`location.href===${JSON.stringify(adminUrl)} && !!document.querySelector('#pin-form')`);
  assert.equal(await evaluate("document.querySelector('#back-to-game').href"),`http://127.0.0.1:${server.address().port}/`);
  // A Vissza a játékba az előzményben lép vissza a játékra.
  const back=await evaluate("(()=>{const r=document.querySelector('#back-to-game').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),h:r.height}})()");
  assert.ok(back.h>=44);
  await touchAt(back);
  await ready("location.pathname==='/' && typeof draw==='function' && !!document.querySelector('#screen')");
  await call('Emulation.setTouchEmulationEnabled',{enabled:false});
  for(const sub of ['/Kapi-liget/admin','/Kapi-liget/admin/']){
   await call('Page.navigate',{url:`http://127.0.0.1:${server.address().port}${sub}`});
   await ready("!!document.querySelector('#back-to-game')");
   assert.equal(await evaluate("document.querySelector('#back-to-game').href"),`http://127.0.0.1:${server.address().port}/Kapi-liget/`,sub)
  }
  await call('Page.navigate',{url:adminUrl});
  await ready("!!document.querySelector('#pin-form')");
  const gameState=await evaluate("JSON.stringify(Object.entries(localStorage).filter(([key])=>key.startsWith('kapiliget.')))");
  const screenshot=async name=>{
   if(!process.env.KAPI_SCREENSHOTS)return;
   fs.mkdirSync(process.env.KAPI_SCREENSHOTS,{recursive:true});
   const shot=await call('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,`admin-${name}.png`),Buffer.from(shot.data,'base64'))
  };
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate('document.fonts.ready.then(()=>true)');
  await screenshot('belepes');
  await evaluate("document.querySelector('#pin').value='987654';document.querySelector('#confirm-pin').value='987654';document.querySelector('#pin-form').requestSubmit()");
  await ready("!document.querySelector('#desk').hidden");
  assert.equal(await evaluate("!document.querySelector('#general').hidden && document.querySelector('nav button').id==='show-general' && document.querySelector('#show-general').getAttribute('aria-pressed')==='true'"),true);
  const tabsFit=async width=>{
   for(const [tab,target] of [['show-general','report-bug'],['show-catalog','add-food'],['show-items','add-item'],['show-items','items-activity']]){
    await evaluate(`document.getElementById('${tab}').click();true`);
    assert.equal(await evaluate('document.documentElement.scrollWidth===innerWidth'),true,`${width} px: túl széles admin oldal (${tab})`);
    assert.ok(await evaluate(`document.getElementById('${target}').getBoundingClientRect().height>=44`),`${width} px: ${target}`);
   }
   assert.ok(await evaluate("[...document.querySelectorAll('nav button')].every(b=>b.getBoundingClientRect().height>=44)"))
  };
  for(const width of [320,390,430,1280]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:width===1280?800:700,deviceScaleFactor:1,mobile:width!==1280});
   await tabsFit(width);
   if(width===390){
    await evaluate("document.getElementById('show-general').click();true");await screenshot('mobil-altalanos');
    await evaluate("document.getElementById('show-items').click();true");await screenshot('mobil-kincsek');
   }
  }
  await evaluate("document.getElementById('show-catalog').click();true");
  await screenshot('asztali-eteltar');
  await evaluate("const q=id=>document.getElementById(id);const set=(id,value)=>{q(id).value=value;q(id).dispatchEvent(new Event('input',{bubbles:true}))};true");
  // Minden katalógustétel a játék saját rajzát mutatja.
  const pictures=await evaluate(`(async()=>{
   const loaded=list=>Promise.all([...list].map(img=>img.decode().then(()=>img.naturalWidth>0,()=>false)));
   const rows=id=>[...q(id).children];
   const foods=rows('foods').every(li=>li.querySelector('.thumb img'));
   const foodOk=(await loaded(q('foods').querySelectorAll('.thumb img'))).every(Boolean);
   q('show-items').click();q('items-treasure').click();
   const treasures=rows('items-list').every(li=>li.querySelector('.thumb img, .thumb .sample'));
   const treasureOk=(await loaded(q('items-list').querySelectorAll('.thumb img'))).every(Boolean);
   const backgrounds=[...q('items-list').querySelectorAll('.thumb .sample')].map(el=>getComputedStyle(el).backgroundImage.startsWith('url('));
   q('items-activity').click();
   const activities=rows('items-list').every(li=>li.querySelector('.thumb svg rect, .thumb svg path'));
   const size=q('items-list').querySelector('.thumb').getBoundingClientRect();
   q('items-treasure').click();q('show-catalog').click();
   return {foods,foodOk,foodCount:q('foods').children.length,treasures,treasureOk,backgrounds,activities,size:[size.width,size.height]}
  })()`);
  assert.ok(pictures.foods&&pictures.foodOk&&pictures.foodCount>150&&pictures.treasures&&pictures.treasureOk&&pictures.activities,JSON.stringify(pictures));
  assert.ok(pictures.backgrounds.length>=5&&pictures.backgrounds.every(Boolean),JSON.stringify(pictures));
  assert.ok(pictures.size[0]>=48&&pictures.size[1]>=48,JSON.stringify(pictures));
  await call('Emulation.setDeviceMetricsOverride',{width:320,height:700,deviceScaleFactor:1,mobile:true});
  for(const [name,kind,group] of [['mobil-kincskepek','treasure','4'],['mobil-tanuloikonok','activity','']]){
   await evaluate(`q('show-items').click();q('items-${kind}').click();q('item-group').value='${group}';q('item-group').dispatchEvent(new Event('change'));q('items-list').scrollIntoView();true`);
   assert.equal(await evaluate('document.documentElement.scrollWidth===innerWidth'),true,name);
   await screenshot(name)
  }
  await evaluate("q('items-treasure').click();q('show-catalog').click();scrollTo(0,0);true");
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await evaluate("set('search','UBORKA')");
  assert.ok(await evaluate("q('foods').textContent.includes('Uborka')&&!q('foods').textContent.includes('Paradicsom')"));
  assert.equal(await evaluate(`(()=>{
   q('category').value='Gyümölcs';q('category').dispatchEvent(new Event('change'));
   const empty=q('foods').children.length===0;
   q('category').value='';q('category').dispatchEvent(new Event('change'));return empty
  })()`),true);
  await evaluate("q('foods').querySelector('button').click();set('proposal-name','Kígyóuborka');set('proposal-pr','0,5');set('note','Gyári adat ellenőrzése')");
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot('mobil-szerkesztes');
  await evaluate("set('proposal-name','Minta <b>uborka</b>');q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='1'");
  assert.equal(await evaluate("!!q('draft-list').querySelector('b')"),false);
  assert.match(await evaluate("new URL(q('draft-list').querySelector('a').href).searchParams.get('body')"),/Ismeretlen → 0,5/);
  await evaluate("q('draft-list').querySelector('summary').click()");
  await screenshot('keres');
  await evaluate("q('draft-list').querySelector('details > .actions:last-child > button:first-child').click()");
  await ready("q('editor').open");
  await evaluate("set('proposal-name','Uborka');q('request-form').requestSubmit()");
  await ready("!q('editor').open");
  assert.doesNotMatch(await evaluate("q('draft-list').textContent"),/Minta <b>/);
  await evaluate("q('show-catalog').click();q('foods').querySelector('button').click();q('type-remove').click();q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='2'");
  await evaluate("q('show-catalog').click();q('add-food').click()");
  assert.equal(await evaluate("q('proposal-group').tagName==='SELECT' && q('proposal-group').value==='' && q('proposal-group').options[0].text==='Nincs megadva' && [...q('proposal-group').options].some(o=>o.value==='Zöldség') && q('editor-picture').hidden"),true);
  await evaluate("set('proposal-name','Tesztétel');q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='3'");
  assert.match(await evaluate("q('all-actions').querySelector('a').href"),/issues\/new\?title=/);
  const exported=await evaluate(`(async()=>{
   let clipboard,blob;
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{clipboard=text}}});
   const create=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
   URL.createObjectURL=file=>{blob=file;return create(file)};
   HTMLAnchorElement.prototype.click=function(){};
   try{
    const [copy,download]=q('all-actions').querySelectorAll('button');
    copy.click();download.click();
    return {clipboard,download:JSON.parse(await blob.text())}
   }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click}
  })()`);
  assert.match(exported.clipboard,/Felvétel: Tesztétel\n    Név: Tesztétel\n    Kategória: Nincs megadva/);
  assert.equal(exported.download.requests[0].after.group,null);
  assert.deepEqual(exported.download.requests.map(request=>request.action),['add','remove','edit']);
  assert.deepEqual(Object.keys(exported.download).sort(),['requests','version']);
  await evaluate("q('draft-list').querySelector('details > .actions:last-child > button:last-child').click();q('delete-dialog').querySelector('[value=delete]').click()");
  await ready("q('draft-count').textContent==='2'");
  // Általános hibajelzés: kötelező mezők, többsoros leírás, nincs külön megjegyzés.
  await evaluate("q('show-general').click();q('report-bug').click()");
  await ready("q('editor').open");
  assert.equal(await evaluate("q('editor-title').textContent==='Hibajelzés' && q('note-label').hidden && q('type-bug').getAttribute('aria-pressed')==='true'"),true);
  await evaluate("set('proposal-title','Elcsúszik a naplógomb');q('request-form').requestSubmit()");
  await ready("q('request-error').textContent.startsWith('Melyik részt érinti?')");
  await evaluate("q('proposal-area').value='Napló';set('proposal-text','Megnyitom a naplót.\\nA gomb kilóg.');q('type-idea').click()");
  assert.equal(await evaluate("q('editor-title').textContent"),'Általános kérés');
  await evaluate("q('type-bug').click();q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='3'");
  assert.equal(await evaluate("!q('drafts').hidden && q('general').hidden && q('show-drafts').getAttribute('aria-pressed')==='true' && q('draft-list').children.length===3"),true);
  assert.match(await evaluate("q('draft-list').querySelector('summary > span:last-child').textContent"),/^Általános · Hibajelzés: Elcsúszik a naplógomb$/);
  assert.match(await evaluate("new URL(q('draft-list').querySelector('a').href).searchParams.get('body')"),/Leírás: Megnyitom a naplót\.\n    A gomb kilóg\./);
  // Kincs: a valódi katalógusból választott elem ára és animációja.
  await evaluate("q('show-items').click();q('items-treasure').click();set('item-search','esőkabát')");
  assert.equal(await evaluate("q('items-list').children.length===1 && q('items-list').textContent.includes('Ruhák · 3 csillag · #3')"),true);
  await evaluate("q('items-list').querySelector('button').click()");
  await ready("q('editor').open && q('editor-title').textContent==='Esőkabát'");
  assert.equal(await evaluate("q('proposal-anim').value===''&&q('fields').textContent.includes('3 csillag')"),true);
  await evaluate("set('proposal-price','5');set('proposal-anim','Csöpögjön róla az eső');set('note','Olcsó a többihez képest')");
  await screenshot('mobil-kincs-szerkesztes');
  await evaluate("q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='4'");
  const treasureBody=await evaluate("new URL(q('draft-list').querySelector('a').href).searchParams.get('body')");
  assert.match(treasureBody,/Kincs · Módosítás: Esőkabát\n    Azonosító: 3\n    Ár \(csillag\): 3 csillag → 5 csillag\n    Kép és animáció: A jelenlegi játékbeli rajz → Csöpögjön róla az eső/);
  // Tanulás: törlés és új elem, napban megadott értékkel.
  await evaluate("q('show-items').click();q('items-activity').click();q('item-group').value='retired';q('item-group').dispatchEvent(new Event('change'))");
  assert.equal(await evaluate("q('items-list').textContent.includes('Cicás babaházi játék')&&q('items-list').children.length===1"),true);
  await evaluate("q('item-group').value='';q('item-group').dispatchEvent(new Event('change'));set('item-search','uszas')");
  assert.match(await evaluate("q('items-list').textContent"),/Úszás4 nap · Úszik · swim/);
  await evaluate("q('items-list').querySelector('button').click();q('type-remove').click()");
  assert.match(await evaluate("q('editor-intro').textContent"),/nem törli a tanulást a játékból/);
  await evaluate("q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='5'");
  await evaluate("q('show-items').click();q('add-item').click()");
  await ready("q('editor-title').textContent==='Új tanulás javaslata'");
  await evaluate("set('proposal-name','Sárkányeregetés');set('proposal-days','2,5');q('request-form').requestSubmit()");
  await ready("q('request-error').textContent.startsWith('Megtanulásához')");
  await evaluate("set('proposal-days','3');set('proposal-anim','A sárkány cikázzon az égen');q('request-form').requestSubmit()");
  await ready("q('draft-count').textContent==='6'");
  assert.match(await evaluate("q('draft-list').querySelector('details').textContent"),/Megtanulásához szükséges napok3 nap/);
  assert.match(await evaluate("new URL(q('all-actions').querySelector('a').href).searchParams.get('title')"),/^Kapi-liget javaslatok \(6\)$/);
  assert.deepEqual(await evaluate("JSON.parse(localStorage.getItem('kapiliget-admin.requests.v1')).map(r=>r.kind+':'+r.action)"),
   ['activity:add','activity:remove','treasure:edit','general:bug','food:remove','food:edit']);
  await evaluate("q('lock').click();q('pin').value='0000';q('pin-form').requestSubmit()");
  await ready("q('gate-error').textContent==='A PIN nem egyezik.'");
  // A korábbi, csak ételes változat piszkozata változatlanul megjelenik.
  await evaluate(`(()=>{const key='kapiliget-admin.requests.v1',list=JSON.parse(localStorage.getItem(key));
   const food=list.find(r=>r.kind==='food').before;
   list.push({id:'regi-piszkozat',kind:'food',action:'edit',before:food,after:{...food,pr:9},note:'Régi piszkozat'});
   list.push({id:'regi-uj-etel',kind:'food',action:'add',before:null,after:{name:'Régi saját étel',group:'Saját kategória'},note:''});
   localStorage.setItem(key,JSON.stringify(list));return true})()`);
  await evaluate("q('pin').value='987654';q('pin-form').requestSubmit()");
  await ready("!q('desk').hidden && q('draft-count').textContent==='8' && q('draft-list').textContent.includes('Régi piszkozat')");
  // A régi, szabad szöveges kategória szerkesztéskor is választható marad, és változatlanul mentődik.
  await evaluate("[...q('draft-list').querySelectorAll('details')].find(d=>d.textContent.includes('Régi saját étel')).querySelector('.actions:last-child button').click()");
  await ready("q('editor').open");
  assert.equal(await evaluate("q('proposal-group').value==='Saját kategória' && q('proposal-group').selectedOptions[0].text==='Saját kategória (korábbi megadás)'"),true);
  await evaluate("q('request-form').requestSubmit()");
  await ready("!q('editor').open");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('kapiliget-admin.requests.v1')).find(r=>r.id==='regi-uj-etel').after.group"),'Saját kategória');
  assert.equal(await evaluate("JSON.stringify(Object.entries(localStorage).filter(([key])=>key.startsWith('kapiliget.')))"),gameState);
  // Mentetlen szerkesztés: az Esc nem dobja el, az oldal elhagyása előtt a böngésző rákérdez.
  await evaluate("q('show-general').click();q('report-bug').click();true");
  await ready("q('editor').open");
  await evaluate("q('editor').querySelector('textarea,input').focus();true");
  await call('Input.insertText',{text:'Félbehagyott hibaleírás'});
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  assert.equal(await evaluate("q('editor').open && q('request-error').textContent"),'Van mentetlen változás. Mentsd a kérést, vagy zárd be a Bezárás gombbal.');
  const leaveDialog=new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Nem jelent meg az elhagyás előtti figyelmeztetés')),3000);
   const listener=event=>{
    const msg=JSON.parse(event.data);
    if(msg.method!=='Page.javascriptDialogOpening'||msg.sessionId!==sessionId)return;
    clearTimeout(timeout);ws.removeEventListener('message',listener);
    call('Page.handleJavaScriptDialog',{accept:false}).then(()=>resolve(msg.params.type),reject);
   };
   ws.addEventListener('message',listener);
  });
  evaluate("location.assign(q('back-to-game').href)").catch(()=>{});
  assert.equal(await leaveDialog,'beforeunload');
  assert.equal(await evaluate("location.pathname==='/admin/' && q('editor').open"),true);
  await evaluate("q('close-editor').click();true");
  await ready("!q('editor').open");
  await call('Page.reload');
  await ready("document.readyState==='complete' && document.querySelector('#desk')?.hidden && !document.querySelector('#pin-form').hidden");
  await evaluate("document.querySelector('#pin').value='987654';document.querySelector('#pin-form').requestSubmit()");
  await ready("!document.querySelector('#desk').hidden && document.querySelector('#draft-count').textContent==='8'");
  // Közös állapot: az #1-ben beküldött piszkozatok jelölést kapnak, a módosított és a csak helyi kérés nem.
  await evaluate(`(()=>{const key='kapiliget-admin.requests.v1',list=JSON.parse(localStorage.getItem(key));
   const {retired,...alma}={...ADMIN_CATALOG.treasures.find(t=>t.id===66),price:5};
   list.push({id:'issue1-alma',kind:'treasure',action:'edit',before:alma,after:{...alma,price:2},note:''},
    {id:'issue1-rantott',kind:'food',action:'add',before:null,after:{name:'Rántott hús',group:'Hús, hal és tojás'},note:''},
    {id:'helyi-alma',kind:'treasure',action:'edit',before:alma,after:{...alma,price:1},note:''});
   localStorage.setItem(key,JSON.stringify(list));return true})()`);
  await call('Page.reload');
  await new Promise(r=>setTimeout(r,300));await ready("document.readyState==='complete' && !!document.querySelector('#pin') && !document.querySelector('#pin-form').hidden");
  await evaluate("document.querySelector('#pin').value='987654';document.querySelector('#pin-form').requestSubmit()");
  await ready("!document.querySelector('#desk').hidden && document.querySelector('#draft-count').textContent==='11'");
  await evaluate("document.getElementById('show-drafts').click();true");
  const badges=()=>evaluate(`([...document.querySelectorAll('#draft-list > li')].map(li=>{
   const s=li.querySelector('summary');return [s.querySelector(':scope > span:last-child').textContent+'|'+li.querySelector('.state-note').textContent.slice(0,40),s.querySelector('.state').className]}))`);
  const marked=await badges(),having=state=>marked.filter(([,c])=>c===state).map(([k])=>k);
  assert.deepEqual(having('state applied'),['Kincs · Módosítás: Alma|A kérés bekerült a játékba. Beküldve: #1'],JSON.stringify(marked));
  assert.deepEqual(having('state reviewed'),['Étel · Felvétel: Rántott hús|A fejlesztő átnézte, de nem így került a'],JSON.stringify(marked));
  assert.equal(having('state local').length,9,JSON.stringify(marked));
  assert.deepEqual(await evaluate(`(()=>{const b=stateBadge('pending');return [b.className,b.querySelector('.mark').textContent,b.textContent]})()`),['state pending','?','?Pending']);
  const sharedInfo=()=>evaluate(`({issues:[...document.querySelectorAll('#shared-list > li h3 a')].map(a=>a.textContent+' '+a.href),
   items:document.querySelectorAll('#shared-list .shared-items > li').length,
   applied:document.querySelectorAll('#shared-list .state.applied').length,reviewed:document.querySelectorAll('#shared-list .state.reviewed').length,
   summary:document.querySelector('#shared-list > li > p').textContent,visible:!document.querySelector('#shared').closest('[hidden]'),wide:document.documentElement.scrollWidth>innerWidth})`);
  const statusFile=JSON.parse(fs.readFileSync(path.join(__dirname,'..','dev','admin-status.json'),'utf8')),issuesNewest=[...statusFile.issues].sort((a,b)=>b.number-a.number);
  const allItems=issuesNewest.flatMap(i=>i.items),stateCount=(xs,st)=>xs.filter(x=>x.state===st).length,top=issuesNewest[0].items;
  const expectedShared={issues:issuesNewest.map(i=>`#${i.number} ${i.title} https://github.com/szolzol/Kapi-liget/issues/${i.number}`),items:allItems.length,applied:stateCount(allItems,'applied'),reviewed:stateCount(allItems,'reviewed'),
   summary:`${top.length} tétel: ${stateCount(top,'applied')} átvezetve, ${stateCount(top,'reviewed')} átnézve, nem átvezetve, ${stateCount(top,'pending')} pending.`,visible:true,wide:false};
  for(const width of [320,390]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
   assert.deepEqual(await sharedInfo(),expectedShared,width+' px');
  }
  await evaluate("document.querySelector('#draft-list details').open=true;document.querySelector('#shared-list details').open=true;document.querySelector('#draft-list').scrollIntoView();true");
  await screenshot('allapot-kerések');
  await evaluate("document.querySelector('#shared').scrollIntoView();true");
  await screenshot('allapot-kozos');
  // Másik böngészőtároló (másik eszköz): saját PIN, nincs helyi kérés, a közös állapot ugyanaz.
  const {browserContextId}=await send('Target.createBrowserContext');
  const otherTarget=await send("Target.createTarget",{url:"about:blank",browserContextId});
  const otherSession=(await send('Target.attachToTarget',{targetId:otherTarget.targetId,flatten:true})).sessionId;
  const otherEval=async expression=>{
   const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},otherSession);
   if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
   return result.result.value
  };
  await send('Page.enable',{},otherSession);
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true},otherSession);
  await send('Page.navigate',{url:adminUrl},otherSession);
  for(let i=0;i<100&&!await otherEval("!!document.querySelector('#pin-form') && !document.querySelector('#pin-form').hidden").catch(()=>false);i++)await new Promise(r=>setTimeout(r,50));
  assert.equal(await otherEval("localStorage.length"),0);
  await otherEval("document.querySelector('#pin').value='13579';document.querySelector('#confirm-pin').value='13579';document.querySelector('#pin-form').requestSubmit();true");
  for(let i=0;i<100&&await otherEval("document.querySelector('#desk').hidden");i++)await new Promise(r=>setTimeout(r,50));
  await otherEval("document.getElementById('show-drafts').click();true");
  assert.deepEqual(await otherEval(`({drafts:document.querySelector('#draft-count').textContent,empty:!document.querySelector('#empty-drafts').hidden,
   items:document.querySelectorAll('#shared-list .shared-items > li').length,applied:document.querySelectorAll('#shared-list .state.applied').length})`),
   {drafts:'0',empty:true,items:expectedShared.items,applied:expectedShared.applied});
  await send('Target.disposeBrowserContext',{browserContextId});
  assert.equal(await evaluate("document.querySelector('#draft-count').textContent"),'11','A másik tároló nem érinti az első böngésző kéréseit');
  // GitHub-űrlap: csak a be nem küldött kérések; megnyitás vagy megszakítás nem beküldés, a saját jelölés igen.
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate("document.addEventListener('click',e=>{if(e.target.closest('a[target=_blank]'))e.preventDefault()});document.getElementById('show-drafts').click();true");
  const sendInfo=()=>evaluate(`(()=>{const all=document.getElementById('all-actions'),link=all.querySelector('a.primary');
   const body=link&&new URL(link.href).searchParams.get('body');
   return {head:all.querySelector(':scope > strong')?.textContent,blocks:body?adminIssueBlocks(body).length:0,alma:!!body&&adminIssueBlocks(body).includes(adminBlock(JSON.parse(localStorage.getItem('kapiliget-admin.requests.v1')).find(r=>r.id==='issue1-alma'))),
    helyi:!!body&&adminIssueBlocks(body).includes(adminBlock(JSON.parse(localStorage.getItem('kapiliget-admin.requests.v1')).find(r=>r.id==='helyi-alma'))),rantott:!!body&&body.includes('Rántott hús'),
    title:link&&new URL(link.href).searchParams.get('title'),check:!document.getElementById('send-check').hidden,
    self:document.querySelectorAll('#draft-list .state.pending').length,local:document.querySelectorAll('#draft-list .state.local').length,
    rowLinks:document.querySelectorAll('#draft-list a.primary').length,sent:(()=>{try{return JSON.parse(localStorage.getItem('kapiliget-admin.sent.v1')||'[]').length}catch{return -1}})()}})()`);
  assert.deepEqual(await sendInfo(),{head:'Beküldésre vár: 9 kérés',blocks:9,alma:false,helyi:true,rantott:false,title:'Kapi-liget javaslatok (9)',check:false,self:0,local:9,rowLinks:9,sent:0});
  await evaluate("document.querySelector('#all-actions a.primary').click();true");
  assert.equal((await sendInfo()).check,true);
  await evaluate("document.getElementById('send-check').scrollIntoView({block:'center'});true");
  await screenshot('bekuldes-kerdes');
  await evaluate("document.getElementById('send-no').click();true");
  assert.deepEqual(await sendInfo(),{head:'Beküldésre vár: 9 kérés',blocks:9,alma:false,helyi:true,rantott:false,title:'Kapi-liget javaslatok (9)',check:false,self:0,local:9,rowLinks:9,sent:0},'megszakított beküldés');
  // Egyenként: egy kérés saját jelölése csak azt veszi ki a csomagból.
  await evaluate("[...document.querySelectorAll('#draft-list li')].find(li=>li.querySelector('.state.local')).querySelector('details').open=true;[...document.querySelectorAll('#draft-list button')].find(b=>b.textContent==='Beküldöttnek jelölöm').click();true");
  assert.deepEqual(await sendInfo(),{head:'Beküldésre vár: 8 kérés',blocks:8,alma:false,helyi:true,rantott:false,title:'Kapi-liget javaslatok (8)',check:false,self:1,local:8,rowLinks:8,sent:1});
  await evaluate("document.querySelector('#all-actions a.primary').click();document.getElementById('send-yes').click();true");
  const done=await sendInfo();
  assert.deepEqual(done,{head:'Nincs beküldésre váró kérés',blocks:0,alma:false,helyi:false,rantott:false,title:null,check:false,self:9,local:0,rowLinks:0,sent:9});
  assert.equal(await evaluate("[...document.querySelectorAll('#all-actions button')].map(b=>b.textContent).join()"),'JSON letöltése');
  await evaluate("document.querySelector('#draft-list .state.pending').closest('details').open=true;document.getElementById('all-actions').scrollIntoView();true");
  await screenshot('bekuldes-kesz');
  // Saját jelölés visszavonása, majd beküldés után szerkesztett változat: mindkettő újra beküldendő.
  await evaluate("[...document.querySelectorAll('#draft-list button')].find(b=>b.textContent==='Mégsem küldtem be').click();true");
  assert.equal((await sendInfo()).blocks,1);
  await evaluate(`(()=>{const key='kapiliget-admin.requests.v1',list=JSON.parse(localStorage.getItem(key));
   const row=list.find(r=>r.id==='helyi-alma');row.note='Beküldés után pontosítva';localStorage.setItem(key,JSON.stringify(list));return true})()`);
  const relogin=async()=>{
   await call('Page.reload');
   await new Promise(r=>setTimeout(r,300));await ready("document.readyState==='complete' && !!document.querySelector('#pin') && !document.querySelector('#pin-form').hidden");
   await evaluate("document.querySelector('#pin').value='987654';document.querySelector('#pin-form').requestSubmit()");
   await ready("!document.querySelector('#desk').hidden && document.querySelector('#draft-count').textContent==='11'");
   await evaluate("document.addEventListener('click',e=>{if(e.target.closest('a[target=_blank]'))e.preventDefault()});document.getElementById('show-drafts').click();true");
  };
  await relogin();
  const after=await sendInfo();
  assert.ok(after.blocks===2&&after.helyi&&!after.alma&&after.self===7&&after.sent===8,JSON.stringify(after));
  // Sérült jelöléslista: a nem rögzített kérések állapota ismeretlen, nem kerülnek űrlapra; csak kifejezett döntés írja felül.
  await evaluate("localStorage.setItem('kapiliget-admin.sent.v1','{sérült');true");
  await relogin();
  const broken=await sendInfo();
  assert.deepEqual({...broken,sent:undefined},{head:'Nincs biztosan beküldésre váró kérés',blocks:0,alma:false,helyi:false,rantott:false,title:null,check:false,self:0,local:0,rowLinks:0,sent:undefined});
  assert.deepEqual(await evaluate(`({unknown:document.querySelectorAll('#draft-list .state.unknown').length,shared:document.querySelectorAll('#draft-list .state.applied,#draft-list .state.reviewed').length,
   warn:document.querySelector('#all-actions .sent-warning').textContent.includes('9 kérésről nem tudni'),
   buttons:[...document.querySelectorAll('#all-actions .sent-warning button')].map(b=>b.textContent),
   mark:[...document.querySelectorAll('#draft-list button')].some(b=>/Beküldöttnek jelölöm|Mégsem küldtem be/.test(b.textContent)),
   badge:document.querySelector('#draft-list .state.unknown').textContent})`),
   {unknown:9,shared:2,warn:true,buttons:['Jelölések helyreállítása','Sérült jelölések letöltése'],mark:false,badge:'?Ismeretlen beküldés'});
  await evaluate("document.querySelector('#draft-list .state.unknown').closest('details').open=true;document.getElementById('all-actions').scrollIntoView();true");
  await screenshot('bekuldes-ismeretlen');
  const openRecovery=()=>evaluate("[...document.querySelectorAll('#all-actions button')].find(b=>b.textContent==='Jelölések helyreállítása').click();document.getElementById('sent-dialog').open");
  assert.equal(await openRecovery(),true);
  assert.equal(await evaluate("document.querySelectorAll('#sent-choices input[type=checkbox]').length"),9);
  await screenshot('bekuldes-helyreallitas');
  await evaluate("document.querySelector('#sent-choices input').checked=true;document.querySelector('#sent-dialog button[value=cancel]').click();true");
  await new Promise(r=>setTimeout(r,300));
  assert.equal(await evaluate("localStorage.getItem('kapiliget-admin.sent.v1')"),'{sérült','a Mégse nem írja felül');
  assert.equal((await sendInfo()).blocks,0);
  await openRecovery();
  await evaluate("document.querySelector('#sent-choices input').checked=true;document.querySelector('#sent-dialog button[value=save]').click();true");
  await ready("!document.getElementById('sent-dialog').open && localStorage.getItem('kapiliget-admin.sent.v1')!=='{sérült'");
  assert.equal(await evaluate("document.getElementById('status').textContent"),'Jelölések helyreállítva: 1 kérés beküldött, 8 beküldésre vár.');
  const fixed=await sendInfo();
  assert.ok(fixed.head==='Beküldésre vár: 8 kérés'&&fixed.blocks===8&&fixed.self===1&&fixed.local===8&&fixed.sent===1,JSON.stringify(fixed));
  assert.equal(await evaluate("document.querySelectorAll('#draft-list .state.unknown').length+document.querySelectorAll('#all-actions .sent-warning').length"),0);
  await evaluate("localStorage.removeItem('kapiliget-admin.sent.v1');true");
  await relogin();
  // Egészséges ételek: zöld kép háttér és mosolygó jel, szöveges besorolás, külön szűrő a keresővel és kategóriával együtt.
  const healthView=(search,category,health)=>evaluate(`(()=>{const q=id=>document.getElementById(id);q('show-catalog').click();
   q('search').value=${JSON.stringify(search)};q('category').value=${JSON.stringify(category)};q('health').value=${JSON.stringify(health)};
   q('search').dispatchEvent(new Event('input'));
   const rows=[...q('foods').children],want=FOODS.filter(f=>(!${JSON.stringify(category)}||f.group===${JSON.stringify(category)})&&
    (!${JSON.stringify(health)}||eligible(f)===(${JSON.stringify(health)}==='healthy'))&&adminSearch(f.name+' '+f.id).includes(adminSearch(${JSON.stringify(search)})));
   return {count:rows.length,want:want.length,label:q('result-count').textContent,
    rows:rows.map(li=>{const t=li.querySelector('.thumb'),meta=li.querySelector('div span').textContent;
     return [meta.split(' · ')[0],t.classList.contains('healthy'),!!t.querySelector('.healthMark svg'),getComputedStyle(t).backgroundColor]})}})()`);
  const all=await healthView('','','');
  assert.equal(all.count,197);
  const green='rgb(226, 245, 223)',plainBg='rgb(255, 241, 209)';
  assert.ok(all.rows.every(([text,healthy,mark,bg])=>healthy===(text==='Egészséges')&&mark===healthy&&bg===(healthy?green:plainBg)),JSON.stringify(all.rows.slice(0,5)));
  const healthy=await healthView('','','healthy'),unhealthy=await healthView('','','other');
  assert.equal(healthy.count+unhealthy.count,197);
  assert.ok(healthy.count===healthy.want&&unhealthy.count===unhealthy.want&&healthy.rows.every(r=>r[0]==='Egészséges')&&unhealthy.rows.every(r=>r[0]==='Nem egészséges'));
  const snacks=await healthView('','Nasik','healthy'),cheese=await healthView('sajt','','other'),none=await healthView('uborka','','other');
  assert.ok(snacks.count===snacks.want&&snacks.count>0&&snacks.rows.every(r=>r[0]==='Egészséges'),JSON.stringify(snacks));
  assert.ok(cheese.count===cheese.want&&cheese.rows.every(r=>r[0]==='Nem egészséges'),JSON.stringify(cheese));
  assert.equal(none.label,'Nincs találat. Próbálj más keresést, kategóriát vagy besorolást.');
  assert.deepEqual((await healthView('virsli','','')).rows.map(r=>r[0]),['Egészséges'],'#2: a virsli egészséges');
  assert.deepEqual((await healthView('x-fries','','')).rows.map(r=>r[0]),['Nem egészséges'],'#2: a sült krumpli nem egészséges');
  assert.deepEqual((await healthView('c539','','')).rows.map(r=>r.slice(0,3)),[['Egészséges',true,true]]);
  for(const width of [320,390,430,1280]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:width===1280?800:700,deviceScaleFactor:1,mobile:width!==1280});
   await healthView('','Zöldség','healthy');
   assert.ok(await evaluate("document.documentElement.scrollWidth===innerWidth && document.getElementById('health').getBoundingClientRect().height>=44"),width+' px egészségszűrő');
   if(width===390||width===1280){await evaluate("document.getElementById('catalog').scrollIntoView();true");await screenshot(`egeszseges-${width}`)}
  }
  await healthView('','','');
  assert.equal(await evaluate("JSON.stringify(Object.entries(localStorage).filter(([key])=>key.startsWith('kapiliget.')))"),gameState)
 }finally{
  ws?.close();proc.kill('SIGTERM');
  if(proc.exitCode===null&&proc.signalCode===null)await once(proc,'exit');
  server.close();await once(server,'close');
  fs.rmSync(dir,{recursive:true,force:true})
 }
});
