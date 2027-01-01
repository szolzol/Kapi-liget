const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {mkdirSync,writeFileSync}=require('node:fs'),{join}=require('node:path');
const {setTimeout:sleep}=require('node:timers/promises');

const mode=process.argv[2]||'local';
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
 if(!Object.hasOwn(urls,mode))throw Error('Használat: npm run test:android -- local|pages');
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
  adb('shell','am','start','-W','-a','android.intent.action.VIEW','-d',urls[mode],chrome);
  port=adb('forward','tcp:0','localabstract:chrome_devtools_remote');
  assert.match(port,/^\d+$/);
  const devtoolsUrl=`http://127.0.0.1:${port}/json/list`;
  const target=await until(async()=>{
   const response=await fetch(devtoolsUrl,{signal:AbortSignal.timeout(1000)}).catch(()=>null);
   if(!response?.ok)return null;
   return (await response.json()).find(t=>t.type==='page'&&t.url===urls[mode]);
  },'Nyisd meg az emulátorban a Chrome-ot, fejezd be az első indítást, majd ismételd meg a tesztet.');
  const {ws:socket,call}=await openDevTools(target.webSocketDebuggerUrl);ws=socket;
  const evaluate=async expression=>{
   const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
   if(exceptionDetails)throw Error(exceptionDetails.exception?.description||exceptionDetails.text);
   return result.value
  };
  await call('Page.bringToFront');
  await call('Network.setBypassServiceWorker',{bypass:true});
  await call('Page.reload',{ignoreCache:true});
  await until(()=>evaluate("document.readyState==='complete' && typeof draw==='function'"),'A Kapi-liget nem töltődött be.');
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
  const out=process.env.KAPI_SCREENSHOTS||'.android-screenshots';
  mkdirSync(out,{recursive:true});
  const png=execFileSync(process.env.ADB||'adb',['exec-out','screencap','-p'],{timeout:15000,maxBuffer:16*1024*1024});
  assert.equal(png.subarray(1,4).toString(),'PNG');
  writeFileSync(join(out,`android-chrome-${mode}.png`),png);
  console.log(`Android Chrome · ${mode} · ${info.width}×${info.height} CSS px · Fagyi ${info.nameSize} px · ${join(out,`android-chrome-${mode}.png`)}`)
 }finally{
  ws?.close();
  if(port)adb('forward','--remove',`tcp:${port}`);
  if(reverse)adb('reverse','--remove','tcp:5500')
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
