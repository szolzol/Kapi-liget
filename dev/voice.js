// A hosszan tartott érintés csak felolvas. Görgetés és második ujj megszakítja.
let hold=null,swallow=null;
function cancelHold(){if(hold)clearTimeout(hold.timer);hold=null}
const readTarget='button,summary,.pick,label,.note,.kcal,.meals span,.pill,.soft,h1,h2,h3';
function voiceLabel(el){
 return el.dataset.say||el.getAttribute('aria-label')||el.getAttribute('title')||el.innerText.replaceAll('\u00ad','').replace(/\s+/g,' ').trim()
}
document.addEventListener('pointerdown',ev=>{
 cancelHold();swallow=null;
 if(!soundAllowed(data,state().night)||!ev.isPrimary||ev.button!==0||ev.target.closest('input:not([type=radio]),select,textarea,a'))return;
 const el=ev.target.closest(readTarget);if(!el)return;
 const text=voiceLabel(el);if(!text)return;
 hold={x:ev.clientX,y:ev.clientY,id:ev.pointerId,timer:setTimeout(()=>{
  if(!el.isConnected)return;
  swallow={el,time:Date.now()};speak(text);el.classList.add('listening');
  setTimeout(()=>el.classList.remove('listening'),700)
 },580)};
},true);
document.addEventListener('pointermove',ev=>{
 if(hold&&Math.hypot(ev.clientX-hold.x,ev.clientY-hold.y)>11)cancelHold()
},{capture:true,passive:true});
for(const k of ['pointercancel','pointerup','visibilitychange','scroll'])document.addEventListener(k,cancelHold,true);
document.addEventListener('contextmenu',ev=>{if(ev.target.closest('button,.pick,summary'))ev.preventDefault()});
document.addEventListener('click',ev=>{
 if(swallow&&swallow.el.contains(ev.target)){swallow=null;ev.preventDefault();ev.stopImmediatePropagation()}
},true);

