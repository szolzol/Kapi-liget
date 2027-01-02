const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {mkdirSync,writeFileSync}=require('node:fs'),{join}=require('node:path');
const {setTimeout:sleep}=require('node:timers/promises');

const version=require('../package.json').version;
const mode=process.argv[2]||'local';
const standalone=process.argv[3]==='--standalone';
const urls={local:'http://127.0.0.1:5500/',pages:'https://szolzol.github.io/Kapi-liget/'};
const chrome='com.android.chrome';
const adb=(...args)=>execFileSync(process.env.ADB||'adb',args,{encoding:'utf8',timeout:15000}).trim();
async function until(read,message){
 for(let i=0;i<40;i++){
  const value=await read();if(value)return value;
  await sleep(500);
 }
 throw Error(message)
}
async function openDevTools(url){
 const ws=new WebSocket(url);
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{ws.close();reject(Error('A Chrome hibakereső nem csatlakozott.'))},10000);
  ws.addEventListener('open',()=>{clearTimeout(timer);resolve()},{once:true});
  ws.addEventListener('error',()=>{clearTimeout(timer);reject(Error('A Chrome hibakereső nem érhető el.'))},{once:true})
 });
 let id=0;const pending=new Map();
 ws.addEventListener('message',ev=>{
  const {id,result,error}=JSON.parse(ev.data);const complete=pending.get(id);
  if(complete)complete(error&&Error(error.message),result)
 });
 const call=(method,params={})=>new Promise((resolve,reject)=>{
  const key=++id;
  const complete=(error,result)=>{clearTimeout(timer);pending.delete(key);error?reject(error):resolve(result)};
  const timer=setTimeout(()=>complete(Error('Időtúllépés: '+method)),12000);
  pending.set(key,complete);ws.send(JSON.stringify({id:key,method,params}))
 });
 return {ws,call}
}
async function main(){
 if(!Object.hasOwn(urls,mode))throw Error('Használat: npm run test:android -- local|pages [--standalone]');
 assert.equal(adb('shell','getprop','ro.kernel.qemu'),'1','Android-emulátort válassz (ANDROID_SERIAL).');
 if(mode==='local'){
  const response=await fetch(urls.local,{signal:AbortSignal.timeout(5000)}).catch(()=>null);
  if(!response?.ok)throw Error('A helyi előnézet nem érhető el. Futtasd: npm run build && npm start');
  await response.body.cancel();
 }
 let port,ws,reverse;
 try{
  if(mode==='local'&&!adb('reverse','--list').split('\n').some(line=>line.endsWith('tcp:5500 tcp:5500'))){
   adb('reverse','--no-rebind','tcp:5500','tcp:5500');reverse=true
  }
  if(!standalone)adb('shell','am','start','-W','-a','android.intent.action.VIEW','-d',urls[mode],chrome);
  port=adb('forward','tcp:0','localabstract:chrome_devtools_remote');
  assert.match(port,/^\d+$/);
  const devtoolsUrl=`http://127.0.0.1:${port}/json/list`;
  const target=await until(async()=>{
   const response=await fetch(devtoolsUrl,{signal:AbortSignal.timeout(1000)}).catch(()=>null);
   if(!response?.ok)return null;
   const targets=(await response.json()).filter(t=>t.type==='page'&&t.url===urls[mode]);
   try{
    return await Promise.any(targets.map(async candidate=>{
     const probe=await openDevTools(candidate.webSocketDebuggerUrl);
     try{
      const {result}=await probe.call('Runtime.evaluate',{returnByValue:true,
       expression:`!document.hidden && matchMedia('(display-mode: standalone)').matches===${standalone}`});
      if(!result.value)throw Error('Másik böngészőlap.');
      return candidate
     }finally{probe.ws.close()}
    }))
   }catch{return null}
  },'Nyisd meg az emulátorban a Chrome-ot, fejezd be az első indítást, majd ismételd meg a tesztet.');
  const {ws:socket,call}=await openDevTools(target.webSocketDebuggerUrl);ws=socket;
  const evaluate=async expression=>{
   const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
   if(exceptionDetails)throw Error(exceptionDetails.exception?.description||exceptionDetails.text);
   return result.value
  };
  const checkVersion=async page=>{
   const actual=await evaluate(`document.querySelector('meta[name="application-version"]')?.content`);
   assert.equal(actual,version,`${page} · várt verzió: ${version}, betöltött verzió: ${actual??'hiányzik'}`);
  };
  // A Page.reload válasza után rövid ideig még az előző dokumentumot láthatjuk.
  const reloadGame=async ignoreCache=>{
   const previous=await evaluate('performance.timeOrigin');
   await call('Page.reload',{ignoreCache});
   await until(()=>evaluate(`performance.timeOrigin!==${previous} && document.readyState==='complete' && typeof draw==='function'`).catch(()=>false),
    'A játék új dokumentuma nem töltődött be.');
  };
  if(!standalone)await call('Page.bringToFront');
  await call('Network.setBypassServiceWorker',{bypass:!standalone});
  await reloadGame(!standalone);
  await checkVersion('Játék');
  if(mode==='local'&&await evaluate('!welcome.hidden')){
   if(process.env.KAPI_SCREENSHOTS){
    mkdirSync(process.env.KAPI_SCREENSHOTS,{recursive:true});
    const shot=await call('Page.captureScreenshot',{format:'png'});
    writeFileSync(join(process.env.KAPI_SCREENSHOTS,'android-szulo.png'),Buffer.from(shot.data,'base64'))
   }
   await require('./household.cjs')(evaluate,call,'android');
   await require('./notice.cjs')(evaluate)
  }
  const info=await evaluate(`(async()=>{
   await document.fonts.ready;
   if(tour.open)finishTour(false);
   data=startState();data.schedule.sleepEnabled=false;day=today();meal=currentClock().meal;
   const p=me();p.pet='Fagyi';p.learned.dance=day;activateActivity(p,'dance',day,meal);
   p.entries=[
    {id:'minta',day,meal,food:'c539',amount:1,mode:'count',approved:true,noReward:false},
    {id:'varakozo',day,meal,food:'c544',amount:1,mode:'count',approved:false,noReward:false}
   ];
   p.course={id:'magic',start:shift(day,-2)};move('home');
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const name=$('.petname .trunc'),badge=$('.activityBadge'),box=q=>$(q).getBoundingClientRect();
   const labels=['.petname','.stateBadge','.activityBadge'].map(box);
   window.scrollTo(0,1000);
   return {width:innerWidth,height:visualViewport.height,android:navigator.userAgent.includes('Android'),
    name:name.textContent,nameSize:parseFloat(getComputedStyle(name).fontSize),nameFits:name.scrollWidth<=name.clientWidth,
    activity:badge.textContent,activityWidth:badge.offsetWidth,rowFits:labels.every((b,i)=>b.right<=innerWidth&&
     Math.abs((b.top+b.bottom)-(labels[0].top+labels[0].bottom))<=2&&(!i||labels[i-1].right<=b.left)),
    homeFits:scrollY===0&&document.documentElement.scrollHeight<=visualViewport.height+1&&
     box('.home .adventure').bottom<=box('nav').top&&box('nav').bottom<=visualViewport.height+1};
  })()`);
  assert.ok(info.android&&info.width>=320&&info.width<=499,JSON.stringify(info));
  assert.ok(info.name==='Fagyi'&&info.nameSize>=28&&info.nameFits&&info.activity==='Táncol'&&info.activityWidth<100&&info.rowFits,JSON.stringify(info));
  assert.ok(info.homeFits,'A főoldal nem fér el: '+JSON.stringify(info));
  const out=process.env.KAPI_SCREENSHOTS||'.android-screenshots',suffix=mode+(standalone?'-standalone':'');
  mkdirSync(out,{recursive:true});
   const screenshot=name=>{
    const png=execFileSync(process.env.ADB||'adb',['exec-out','screencap','-p'],{timeout:15000,maxBuffer:16*1024*1024});
    assert.equal(png.subarray(1,4).toString(),'PNG');
    writeFileSync(join(out,name),png)
   };
   const home=await call('Page.captureScreenshot',{format:'png'});
   writeFileSync(join(out,`android-jatek-${suffix}.png`),Buffer.from(home.data,'base64'));
   screenshot(`android-chrome-${suffix}.png`);
   console.log(`Android Chrome · ${mode} · ${info.width}×${info.height} CSS px · Fagyi ${info.nameSize} px`);
   // #2, #3: éhes Kapi gondolatbuboréka és görgetéskor is fent maradó fejléc.
   const extra=await evaluate(`(async()=>{
    const p=me();p.entries=[];p.activity='rest';p.activityPeriod=null;move('home');thinkState=()=>'c593';think();
    await new Promise(r=>setTimeout(r,700));
    const el=$('.homeScene .thought'),r=el.getBoundingClientRect(),sc=$('.homeScene').getBoundingClientRect();
    const bubble={shown:!el.hidden,inside:r.left>=sc.left&&r.right<=sc.right&&r.top>=sc.top&&r.bottom<=sc.bottom,img:el.querySelector('img').getBoundingClientRect().width>=28,
     fits:scrollY===0&&document.documentElement.scrollHeight<=visualViewport.height+1};
    await new Promise(r=>setTimeout(r,200));
    return bubble})()`);
   assert.deepEqual(extra,{shown:true,inside:true,img:true,fits:true},'gondolatbuborék');
   screenshot(`android-gondolat-${suffix}.png`);
   // #3: napló egészséges/nem egészséges összege mosollyal; nyolc kiférő bundaszín. Csak memóriában, mentés nélkül.
   const saved=await evaluate(`(async()=>{const keep=JSON.stringify(me().entries);window.__keepEntries=keep;
    me().entries=[{id:'h1',day,meal:0,food:'c544',amount:1,mode:'count',noReward:false,approved:true},{id:'h2',day,meal:0,food:'virsli',amount:1,mode:'count',noReward:true,approved:true}];
    viewDay=day;move('book');window.scrollTo(0,0);await new Promise(r=>setTimeout(r,300));
    return {head:[...document.querySelectorAll('.kcalHead > *')].map(x=>x.textContent.replace(/[0-9,.]+/g,'N')),smile:!!document.querySelector('.kcalSplit .healthy svg'),
     green:document.querySelectorAll('.list button.frame.rewardFood').length,baseline:(()=>{const m=document.querySelector('.healthyMark'),r=document.createRange();r.selectNodeContents(m.lastChild);const a=r.getBoundingClientRect();r.setStart(m.nextSibling,0);r.setEnd(m.nextSibling,3);const b=r.getBoundingClientRect();return Math.abs(a.bottom-b.bottom)<=1})(),fits:document.documentElement.scrollWidth<=innerWidth}})()`);
   assert.deepEqual(saved,{head:['N tétel','≈ N kcal'],smile:true,green:1,baseline:true,fits:true},'#3 napló');
   screenshot(`android-naplo-${suffix}.png`);
   const furs=await evaluate(`(async()=>{editProfile(data.who,true);await new Promise(r=>setTimeout(r,300));
    const picks=[...document.querySelectorAll('.colors .pick')];$('.furNote').scrollIntoView({block:'end'});
    return {count:picks.length,fit:picks.every(x=>{const t=x.querySelector('small').getBoundingClientRect(),b=x.getBoundingClientRect();return t.left>=b.left&&t.right<=b.right})}})()`);
   assert.deepEqual(furs,{count:8,fit:true},'#3 bundaszínek');
   screenshot(`android-bunda-${suffix}.png`);
   await evaluate(`(()=>{exitModal();me().entries=JSON.parse(__keepEntries);delete window.__keepEntries;move('home');return true})()`);
   console.log(`Android Chrome · ${mode} · napló egészséges összeggel és nyolc bundaszín`);
   const sticky=await evaluate(`(async()=>{move('hobbies');await new Promise(r=>requestAnimationFrame(r));window.scrollTo(0,document.documentElement.scrollHeight);
    await new Promise(r=>setTimeout(r,300));const top=$('header').getBoundingClientRect().top;const ok=scrollY>0&&Math.abs(top)<1;const dbg=[scrollY,top,document.documentElement.scrollHeight,innerHeight,getComputedStyle($('header')).position,tab];window.scrollTo(0,0);move('home');return ok||JSON.stringify(dbg)})()`);
   assert.equal(sticky,true,'rögzített fejléc');
   console.log(`Android Chrome · ${mode} · gondolatbuborék a jeleneten belül, görgetéskor fent maradó fejléc`);
   if(!standalone){
    await call('Network.setBypassServiceWorker',{bypass:false});
    await reloadGame(false)
   }
   await until(()=>evaluate(standalone?'typeof shellReady!=="undefined" && shellReady':'Boolean(navigator.serviceWorker.controller)'),
    'A játék service workere nem készült el.');
   const admin=new URL('admin/',urls[mode]).href;
   // Jobb felső lakat: egyszeri koppintás a szülői PIN (Mégse visszahoz), tíz gyors koppintás a szerkesztő.
   const center=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);
   const touch=async(point,count=1)=>{
    for(let i=0;i<count;i++){
     await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
     await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
   };
   await checkVersion('Játék a service workerrel');
   await evaluate("if(tour.open)finishTour(false);if(modal.open)closePop();adultUntil=0;move('home');true");
   const lock=await center('button.pin[data-go="adult"]');
   await touch(lock);
   await until(()=>evaluate("modal.open && modal.classList.contains('pinGate')"),'Nem nyílt meg a szülői PIN-ablak.');
   await sleep(900);await touch(await center('.pinClose'));
   await until(()=>evaluate('!modal.open'),'A Mégse nem zárta be a szülői PIN-ablakot.');
   await touch(lock,7);
   assert.deepEqual(await evaluate("({open:modal.open,notice:document.querySelector('#toast .grow')?.textContent,focus:document.activeElement?.type})"),
    {open:true,notice:'Még 3 koppintás…',focus:'password'});
   screenshot(`android-lakat-${suffix}.png`);
   await evaluate('closePop();true');await sleep(900);
   await touch(lock,10);
   await until(()=>evaluate(`document.readyState==='complete' && location.href===${JSON.stringify(admin)} && !!document.querySelector('#back-to-game')`).catch(()=>false),
    'A tizedik lakatkoppintás nem nyitotta meg a szerkesztőt.');
   await checkVersion('Szerkesztő');
   console.log(`Android Chrome · ${mode} · játék és szerkesztő ${version}`);
   assert.deepEqual(await evaluate("({back:document.querySelector('#back-to-game').href,standalone:matchMedia('(display-mode: standalone)').matches})"),
    {back:urls[mode],standalone});
   screenshot(`android-admin-vissza-${suffix}.png`);
   await touch(await center('#back-to-game'));
   await until(()=>evaluate(`document.readyState==='complete' && location.href.startsWith(${JSON.stringify(urls[mode])}) && !location.pathname.includes('/admin') && typeof draw==='function'`).catch(()=>false),
    'A Vissza a játékba nem a játékra vitt.');
   console.log(`Android Chrome · ${mode} · lakat ×10 → szerkesztő → Vissza a játékba`);
   await call('Page.navigate',{url:admin.slice(0,-1)});
   await until(()=>evaluate("document.readyState==='complete' && !!document.querySelector('#pin-form')"),'Az /admin címen nem az admin oldal töltődött be.');
   const adminInfo=await evaluate(`(async()=>{
    const names=(await caches.keys()).filter(name=>name.startsWith('kapiliget-shell-'));
    const routes=(await Promise.all(names.map(async name=>(await (await caches.open(name)).keys()).map(r=>new URL(r.url).pathname)))).flat();
    const pin=document.querySelector('#pin');
    return {title:document.title,width:innerWidth,fits:innerWidth===document.documentElement.scrollWidth,
     locked:document.querySelector('#desk').hidden,gate:!document.querySelector('#pin-form').hidden,
     numeric:pin.inputMode==='numeric',cached:routes.some(path=>/\\/admin(?:\\/|$)/.test(path)),
     standalone:matchMedia('(display-mode: standalone)').matches};
   })()`);
   assert.match(adminInfo.title,/Szerkesztői javaslatok/);
   assert.ok(adminInfo.fits&&adminInfo.locked&&adminInfo.gate&&adminInfo.numeric&&!adminInfo.cached,JSON.stringify(adminInfo));
   assert.equal(adminInfo.standalone,standalone,JSON.stringify(adminInfo));
   await evaluate('document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))');
   await sleep(200);
   screenshot(`android-admin-${suffix}.png`);
   // Az új fülek kipróbálása ideiglenes PIN-nel; a meglévő admin adatok utána változatlanul visszakerülnek.
   const flow=await evaluate(`(async()=>{
    const keys=['kapiliget-admin.pin.v1','kapiliget-admin.requests.v1','kapiliget-admin.sent.v1'],saved=keys.map(key=>localStorage.getItem(key));
    const q=id=>document.getElementById(id),wait=async test=>{for(let i=0;i<60&&!test();i++)await new Promise(r=>setTimeout(r,50));return test()};
    const set=(id,value)=>{q(id).value=value;q(id).dispatchEvent(new Event('input',{bubbles:true}))};
    const result={};
    try{
     keys.forEach(key=>localStorage.removeItem(key));showGate();
     q('pin').value='246810';q('confirm-pin').value='246810';q('pin-form').requestSubmit();
     result.unlocked=await wait(()=>!q('desk').hidden);
     result.generalFirst=!q('general').hidden;
     const fits=[];
     for(const tab of ['show-general','show-catalog','show-items','show-drafts']){q(tab).click();fits.push(document.documentElement.scrollWidth===innerWidth)}
     result.fits=fits.every(Boolean);
     q('show-catalog').click();
     const foodImgs=[...q('foods').querySelectorAll('.thumb img')];
     result.foodPictures=foodImgs.length===q('foods').children.length&&(await Promise.all(foodImgs.slice(0,20).map(img=>img.decode().then(()=>img.naturalWidth>0,()=>false)))).every(Boolean);
     q('add-food').click();
     result.optionalCategory=q('proposal-group').tagName==='SELECT'&&q('proposal-group').value===''&&q('proposal-group').options[0].text==='Nincs megadva';
     q('close-editor').click();
     q('show-items').click();q('items-treasure').click();
     result.treasurePictures=[...q('items-list').children].every(li=>li.querySelector('.thumb img, .thumb .sample'));
     q('items-activity').click();
     result.activityIcons=[...q('items-list').children].every(li=>li.querySelector('.thumb svg path'));
     q('report-bug').click();set('proposal-title','Android próba');q('proposal-area').value='Egyéb';set('proposal-text','Próba');q('request-form').requestSubmit();
     q('show-items').click();q('items-treasure').click();set('item-search','esőkabát');q('items-list').querySelector('button').click();
     set('proposal-price','5');set('proposal-anim','Csöpögjön');q('request-form').requestSubmit();
     q('show-items').click();q('items-activity').click();set('item-search','úszás');q('items-list').querySelector('button').click();
     q('type-remove').click();q('request-form').requestSubmit();
     result.count=await wait(()=>q('draft-count').textContent==='3')&&q('draft-count').textContent;
     result.draftsVisible=!q('drafts').hidden&&q('draft-list').children.length===3;
     result.body=new URL(q('all-actions').querySelector('a').href).searchParams.get('body');
     // Csak a be nem küldött kérés kerül az űrlapra; megszakítás nem, a megerősítés igen számít beküldésnek.
     document.addEventListener('click',e=>{if(e.target.closest('a[target=_blank]'))e.preventDefault()});
     const blocks=()=>{const a=q('all-actions').querySelector('a.primary');return a?adminIssueBlocks(new URL(a.href).searchParams.get('body')).length:0};
     [...q('draft-list').querySelectorAll('button')].find(b=>b.textContent==='Beküldöttnek jelölöm').click();
     result.afterOne=blocks();
     q('all-actions').querySelector('a.primary').click();result.asked=!q('send-check').hidden;q('send-no').click();
     result.interrupted=blocks();
     q('all-actions').querySelector('a.primary').click();q('send-yes').click();
     result.confirmed=blocks()+' '+q('all-actions').querySelector('strong').textContent+' '+q('draft-list').querySelectorAll('.state.pending').length;
     // Sérült saját jelölések: ismeretlen állapot, nincs űrlap; csak a kifejezett helyreállítás írja felül.
     localStorage.setItem('kapiliget-admin.sent.v1','{sérült');sent=readSent();renderDrafts();
     result.unknown=blocks()+' '+q('draft-list').querySelectorAll('.state.unknown').length+' '+!!q('all-actions').querySelector('.sent-warning');
     [...q('all-actions').querySelectorAll('button')].find(b=>b.textContent==='Jelölések helyreállítása').click();
     q('sent-choices').querySelector('input').checked=true;q('sent-dialog').querySelector('button[value=save]').click();
     await wait(()=>localStorage.getItem('kapiliget-admin.sent.v1')!=='{sérült');
     result.recovered=blocks()+' '+JSON.parse(localStorage.getItem('kapiliget-admin.sent.v1')).length;
     return result
    }finally{
     keys.forEach((key,i)=>saved[i]===null?localStorage.removeItem(key):localStorage.setItem(key,saved[i]));
     result.restored=keys.every((key,i)=>localStorage.getItem(key)===saved[i])
    }
   })()`);
   assert.ok(flow.unlocked&&flow.generalFirst&&flow.fits&&flow.count==='3'&&flow.draftsVisible&&flow.restored&&flow.foodPictures&&flow.optionalCategory&&flow.treasurePictures&&flow.activityIcons&&flow.afterOne===2&&flow.asked&&flow.interrupted===2&&flow.confirmed==='0 Nincs beküldésre váró kérés 3'&&flow.unknown==='0 3 true'&&flow.recovered==='2 1',JSON.stringify(flow));
   assert.match(flow.body,/Általános · Hibajelzés: Android próba/);
   assert.match(flow.body,/Ár \(csillag\): 3 csillag → 5 csillag/);
   assert.match(flow.body,/Tanulás · Törlés: Úszás/);
   await sleep(200);
   screenshot(`android-admin-keresek-${suffix}.png`);
   console.log(`Android Chrome · ${mode} · admin fülek, kérések és csak be nem küldött GitHub-előtöltés működnek, tesztadatok visszaállítva`);
   await evaluate(`(async()=>{const q=id=>document.getElementById(id);q('show-items').click();q('items-treasure').click();q('item-group').value='4';q('item-group').dispatchEvent(new Event('change'));q('items-title').scrollIntoView();await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));return true})()`);
   await sleep(400);
   screenshot(`android-admin-kepek-${suffix}.png`);
   const health=await evaluate(`(async()=>{const q=id=>document.getElementById(id);q('show-catalog').click();
    q('search').value='';q('category').value='Nasik';q('health').value='healthy';q('health').dispatchEvent(new Event('change'));
    const rows=[...q('foods').children],first=rows[0]?.querySelector('.thumb');
    const out={count:rows.length,text:rows.map(li=>li.querySelector('div span').textContent.split(' · ')[0]),
     bg:first&&getComputedStyle(first).backgroundColor,mark:!!first?.querySelector('.healthMark svg'),fits:document.documentElement.scrollWidth===innerWidth};
    q('category').value='';q('health').value='other';q('health').dispatchEvent(new Event('change'));
    out.other=[...q('foods').children].every(li=>!li.querySelector('.thumb').classList.contains('healthy')&&li.querySelector('div span').textContent.startsWith('Nem egészséges'));
    q('category').value='Zöldség';q('health').value='healthy';q('health').dispatchEvent(new Event('change'));q('catalog').scrollIntoView();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return out})()`);
   assert.deepEqual(health,{count:1,text:['Egészséges'],bg:'rgb(226, 245, 223)',mark:true,fits:true,other:true});
   await sleep(300);
   screenshot(`android-admin-egeszseges-${suffix}.png`);
   console.log(`Android Chrome · ${mode} · egészséges ételek: zöld kép, szöveg és szűrő`);
   const shared=await evaluate(`(async()=>{const q=id=>document.getElementById(id);q('show-drafts').click();
    const first=q('shared-list').querySelector('.shared-items details');first.open=true;q('shared-list').scrollIntoView();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return {issue:q('shared-list').querySelector('h3 a')?.textContent,items:q('shared-list').querySelectorAll('.shared-items > li').length,
     applied:q('shared-list').querySelectorAll('.state.applied').length,reviewed:q('shared-list').querySelectorAll('.state.reviewed').length,
     fits:document.documentElement.scrollWidth===innerWidth,mark:getComputedStyle(q('shared-list').querySelector('.state.applied .mark')).backgroundColor}})()`);
   const statusFile=JSON.parse(require('node:fs').readFileSync(join(__dirname,'..','dev','admin-status.json'),'utf8')),newest=[...statusFile.issues].sort((a,b)=>b.number-a.number)[0],all=statusFile.issues.flatMap(i=>i.items);
   assert.deepEqual(shared,{issue:`#${newest.number} ${newest.title}`,items:all.length,applied:all.filter(x=>x.state==='applied').length,reviewed:all.filter(x=>x.state==='reviewed').length,fits:true,mark:'rgb(47, 125, 53)'});
   await sleep(300);
   screenshot(`android-admin-allapot-${suffix}.png`);
   console.log(`Android Chrome · ${mode} · közös kérésállapot: ${shared.issue}, ${shared.items} tétel, ${shared.applied} átvezetve, ${shared.reviewed} átnézve`);
   await evaluate('location.assign('+JSON.stringify(admin)+');true');
   await until(()=>evaluate("document.readyState==='complete' && location.href==="+JSON.stringify(admin)+" && !!document.querySelector('#pin-form')"),'Az /admin/ cím nem érhető el.');
   console.log(`Android Chrome · ${mode} · /admin és /admin/ · zárolt, nem a PWA gyorsítótárából`)
 }finally{
  ws?.close();
  if(port)adb('forward','--remove',`tcp:${port}`);
  if(reverse)adb('reverse','--remove','tcp:5500')
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
