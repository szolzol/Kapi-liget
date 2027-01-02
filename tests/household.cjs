const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
module.exports=async(evaluate,call,width)=>{
 const init=await evaluate(`(async()=>{
  const child={name:'Málnácska',icon:'berry'},children=[{...child,id:'a'},{name:'<b>Próba</b>',icon:'sun',id:'b'}];
  const api={enabled:true,async family(action,args){
   if(action==='status')return {status:'new'};
   if(action==='create'&&args.pin==='5814')return {status:'created'};
   if(action==='manage'&&args.pin==='5814')return {status:'menu',version:1,parents:1,children};
   if(action==='select'&&args.pin==='5814'&&args.id==='a')return {status:'playing',version:1,child};
   if(action==='resume')return api.own?{status:'own',child}:{status:'shared',version:1,children};
   throw Error(action)
  }};
  const app=makeHousehold(api,async()=>({token:'synthetic'}));
  const click=key=>welcome.querySelector('[data-step="family-'+key+'"]').click();
  const old=welcome.onclick;
  welcome.onclick=e=>{const b=e.target.closest('[data-step]');if(b)app.click(b.dataset.step.slice(7))};
  const select=async()=>{
   click('select:a');$('#cloudForm input').value='5814';$('#cloudForm').requestSubmit();
   await new Promise(r=>setTimeout(r,10))
  };
  window.testPhone={app,api,click,select,old};
  await app.boot();
  return welcome.querySelectorAll('.players button').length===2&&!welcome.querySelector('.players b')
 })()`);
 assert.equal(init,true);
 const shot=async label=>{
  if(!process.env.KAPI_SCREENSHOTS)return;
  fs.mkdirSync(process.env.KAPI_SCREENSHOTS,{recursive:true});
  const image=await call('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(process.env.KAPI_SCREENSHOTS,label+'-'+width+'.png'),Buffer.from(image.data,'base64'))
 };
 await shot('valaszto');
 await evaluate('testPhone.select()');
 assert.ok(await evaluate("!!welcome.querySelector('canvas')&&welcome.scrollHeight<=welcome.clientHeight+1"));
 await shot('felho');
 assert.equal(await evaluate(`(async()=>{
  const {app,api,click,select,old}=testPhone;
  const wait=()=>new Promise(r=>setTimeout(r,15));
  for(const duration of [119,120,121]){
   app.visibility(true,100);
   if(welcome.textContent)return 'háttér';
   app.visibility(false,100+duration*1000);await wait();
   if(Boolean(welcome.querySelector('canvas'))!==(duration<120))return duration;
   if(duration<120)click('switch');
   await wait();
   if(!welcome.querySelector('.players'))return 'választó';
   await select()
  }
  click('switch');await wait();click('select:a');
  app.visibility(true);app.visibility(false);await wait();
  if($('#cloudForm'))return 'nyitott PIN';
  let finish;
  const family=api.family;
  api.family=(action,args)=>action==='select'?new Promise(r=>finish=r):family(action,args);
  await select();app.visibility(true);app.visibility(false);
  finish({status:'playing',child:{name:'Régi',icon:'berry'}});await wait();
  if(welcome.querySelector('canvas')||welcome.textContent.includes('Régi'))return 'késett válasz';
  api.own=true;await app.boot();app.visibility(true,1);app.visibility(false,121001);await wait();
  if(!welcome.querySelector('canvas')||welcome.querySelector('[data-step="family-switch"]'))return 'saját';
  app.stop();await app.enter();click('status');await wait();click('create');
  const f=$('#cloudForm');f.elements.pin.value='5814';f.elements.confirm.value='1052';f.requestSubmit();
  if(!f.querySelector('[role=alert]').textContent)return 'PIN-egyezés';
  f.elements.confirm.value='5814';f.requestSubmit();await wait();
  $('#cloudForm input').value='5814';$('#cloudForm').requestSubmit();await wait();
  if(!welcome.querySelector('[data-step="family-invite:a"]'))return 'gondviselő';
  app.visibility(true);if(welcome.textContent)return 'szülői zár';
  app.stop();welcome.onclick=old;delete window.testPhone;intro();return 'ok'
 })()`),'ok')
}
