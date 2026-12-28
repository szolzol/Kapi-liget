let deferredInstallPrompt=null,installNoticeTimer=0,shellReady=false;
const iosDevice=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
function standaloneMode(){
 return navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches===true
}
if(window.isSecureContext&&'serviceWorker'in navigator){
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(registration=>{
  registration.update().catch(error=>console.error('Kapi-liget frissítés-ellenőrzési hiba:',error));
  return navigator.serviceWorker.ready
 }).then(()=>{shellReady=true}).catch(error=>{
  console.error('Kapi-liget offline indítási hiba:',error)
 })
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();deferredInstallPrompt=event
});
window.addEventListener('appinstalled',()=>{
 deferredInstallPrompt=null;dismissNotice();msg('A Kapi-liget telepítve. Offline is játszhatsz.','check')
});
function scheduleInstallNotice(delay){
 clearTimeout(installNoticeTimer);
 if(!window.isSecureContext||!('serviceWorker'in navigator))return;
 installNoticeTimer=setTimeout(()=>{
  if(!tour.open&&!modal.open&&!document.hidden&&!standaloneMode())showInstallToast()
 },delay)
}
function showInstallToast(){
 dismissNotice();
 toast.innerHTML=icon('home',32)+
 '<button type="button" class="openGuide"><span><strong>Offline appként telepítés</strong></span>'+icon('forward',22)+'</button>'+
 '<button type="button" class="dismiss" aria-label="Értesítés bezárása">'+icon('cross',20)+'</button>';
 toast.querySelector('.dismiss').onclick=dismissNotice;
 toast.querySelector('.openGuide').onclick=()=>{dismissNotice();showInstallInstructions()};
 toastTimer=setTimeout(dismissNotice,10000)
}
function installManualInstructions(){
 const ios=iosDevice,android=/Android/i.test(navigator.userAgent);
 const steps=ios?
 '<ol><li>Nyisd meg a Kapi-ligetet <strong>Safariban</strong>, és várd meg, amíg online betöltődik.</li><li>Koppints a <strong>Megosztás</strong> gombra, majd válaszd a <strong>Főképernyőhöz adás</strong> lehetőséget.</li><li>Kapcsold be a <strong>Megnyitás webappként</strong> beállítást, majd koppints a <strong>Hozzáadás</strong> gombra.</li></ol>'+
 sub('iPhone-on és iPaden a weboldal nem tudja programból elindítani a telepítést; ezt a Safari megosztásmenüjében kell jóváhagynod.'):
 android?
 '<ol><li>Chrome-ban nyisd meg a Kapi-ligetet, és várd meg, amíg online betöltődik.</li><li>Nyisd meg a <strong>⋮</strong> menüt, majd válaszd az <strong>Alkalmazás telepítése</strong> vagy a <strong>Hozzáadás a kezdőképernyőhöz</strong> lehetőséget.</li><li>Erősítsd meg a hozzáadást.</li></ol>'+
 sub('Ha megjelenik a böngésző telepítési ablaka, azt a gombbal is megnyithatod.'):
 '<ol><li>Chrome-ban vagy Edge-ben nyisd meg az oldal menüjét, majd válaszd a <strong>Telepítés</strong> vagy <strong>Alkalmazás telepítése</strong> lehetőséget.</li><li>Erősítsd meg a hozzáadást.</li></ol>';
 return heading('Offline appként telepítés')+
 (shellReady?sub('Az app az első online betöltés után offline is megnyitható. A telepítés nem módosítja a böngésző mentését, de a telepített app tárhelye platformonként eltérhet. Telepítés előtt készíts biztonsági mentést; ha az appban nem látod a profiljaidat, állítsd vissza a mentést fájlból.'):
 sub('A helyi offline tárhely előkészítése még folyamatban van. Maradj online az oldal betöltéséig, aztán telepítsd.'))+
 steps+back('close','Bezárás')
}
async function showInstallInstructions(){
 if(standaloneMode()){
  pop(heading('Már telepítve van')+sub('A Kapi-liget alkalmazásként fut. Az első online betöltés után offline is megnyitható.')+back('close','Bezárás'));
  return
 }
 if(deferredInstallPrompt&&!iosDevice){
  const prompt=deferredInstallPrompt;deferredInstallPrompt=null;
  if(modal.open)closePop();
  try{
   await prompt.prompt();
   const choice=await prompt.userChoice;
   if(choice?.outcome!=='accepted')msg('A telepítést később is elindíthatod innen.','home')
  }catch(error){
   console.error('Kapi-liget telepítési prompt hiba:',error);
   pop(installManualInstructions())
  }
  return
 }
 pop(installManualInstructions())
}
