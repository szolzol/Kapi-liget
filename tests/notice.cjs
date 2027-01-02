// Kizárólag üres, eldobható tesztprofil. Meglévő játékhoz PIN-t sem próbálunk ki.
module.exports=async evaluate=>{
 const ok=await evaluate(`(async()=>{
  if(welcome.hidden||localStorage.getItem(KEY)||localStorage.getItem(V2)||localStorage.getItem(PREV))return false;
  const click=id=>document.querySelector('[data-step="'+id+'"]').click();
  localStorage.setItem(ONBOARD,'seen');bootNotice();
  click('stop');
  if(deviceChoice()||!$('main').hidden||localStorage.getItem(KEY))return false;
  click('intro');click('family');click('intro');click('local');
  if(!document.querySelector('[data-step="pin"]').disabled)return false;
  $('#understood').click();click('pin');$('.pinClose').click();
  if(deviceChoice()||modal.open)return false;
  click('pin');
  for(const input of $('#gate').querySelectorAll('input'))input.value='4826';
  $('#gate').requestSubmit();
  for(let i=0;i<100&&busy;i++)await new Promise(r=>setTimeout(r,25));
  if(!data.pin||deviceChoice())return false;
  click('shared');
  if(deviceChoice()?.device!=='shared'||$('main').hidden||gameStore.exportBackup().includes(noticeKey))return false;
  const saved=localStorage.getItem(KEY);
  localStorage.removeItem(noticeKey);$('main').hidden=true;bootNotice();click('stop');
  if(localStorage.getItem(KEY)!==saved)return false;
  click('intro');click('local');$('#understood').click();click('pin');
  if($('#gate').querySelectorAll('input').length!==1)return false;
  $('#gate input').value='4826';$('#gate').requestSubmit();
  for(let i=0;i<100&&busy;i++)await new Promise(r=>setTimeout(r,25));
  click('own');
  if(deviceChoice()?.device!=='own'||localStorage.getItem(KEY)!==saved)return false;
  adultHome();$('[data-go="privacy"]').click();if(!inside.textContent.includes(noticeVersion))return false;
  $('[data-go="adminBack"]').click();$('[data-go="familyInfo"]').click();
  if(!inside.textContent.includes('unokatestvérek'))return false;
  exitModal();gameStore.reset();read();draw();firstVisit();return true
 })()`);
 require('node:assert/strict').equal(ok,true,'Szülői bevezetés és PIN')
}
