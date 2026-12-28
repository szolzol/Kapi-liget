// A jutalom, a hang és a képsáv ugyanazt a jóváhagyott állapotot használja.
function mealStatus(stats,i,slot,late){
 if(slot<0&&!late||slot>=0&&i>slot)return 'future';
 if(stats.recorded.has(i))return 'fed';
 return 'waiting'
}
function rewardInfo(p,d,i){
 const key=rewardKey({day:d,meal:i});
 const awarded=mealStars(p,key),remaining=Math.max(0,3-awarded);
 const earned=awarded>0;
 const pending=p.entries.some(e=>!e.approved&&!e.noReward&&e.day===d&&e.meal===i);
 return {earned,pending,awarded,remaining,text:remaining?'Még '+remaining+' csillag szerezhető ennél az étkezésnél.':'Ennél az étkezésnél már nem jár több csillag.'}
}
function narration(p,s,c){
 const lines=[p.name+' kapibaráját úgy hívják, hogy '+p.pet+'.',p.pet+(s.night?' most alszik.':s.awake?' most boldog.':' most éhes.')];
 if(c){
  lines.push('Most ezt tanulja: '+c.h.name+'.');
  if(c.broken)lines.push('Kimaradt egy nap. Újrakezdheted, vagy másikat választhatsz.');
  else{
   lines.push('A szükséges '+c.h.need/3+' egészséges napból '+c.points/3+' már megvan.');
   const left=(c.h.need-c.points)/3;
   if(left>0)lines.push('Még '+left+' egymást követő egészséges nap kell hozzá.')
  }
 }else{
  const active=activeActivity(p,s.day,s.meal),learned=Object.keys(p.learned).filter(id=>id!=='rest').length;
  if(active==='rest')lines.push('Most lustálkodik.');
  else if(active)lines.push('Ezt már tudja: '+hobbies[active].name+'.');
  lines.push(learned===hobbyRows.length?'Mindent megtanult!':'A Tanulás fülön választhatsz újat.')
 }
 lines.push('Egyél valami egészségeset ma is!');
 return lines.join(' ')
}
function previewState(isNight,home,awake,activity,demo){
 const sleeping=isNight&&!demo;
 return {night:sleeping,mood:sleeping?'sleep':home&&!awake?'hungry':'happy',activity:sleeping?'':activity}
}
function rewardNote(info){
 return '<div class="rewardNote '+(info.remaining===0?'paid':'')+'">'+icon(info.remaining===0?'check':'star',24)+'<span>'+info.text+'</span></div>'
}
function mealStrip(s,current,late,p){
 const dayparts=['sunrise','noon','sunset'];
 return '<div class="meals">'+meals.map((v,i)=>{
  const status=mealStatus(s,i,current,late);
  const logged=s.recorded.has(i),reward=rewardInfo(p,day,i);
  const detail=logged?'Rögzítve':status==='future'?'Később következik':reward.remaining+' csillag szerezhető';
  const title=v.name+' · '+detail;
  const content=`<span>${v.name}</span><small>${icon(dayparts[i],25)}</small>`;
  return btn('meal:'+i,content,'mealSlot '+(logged?'fed':status)+' '+(i===current?'current':'')+(s.night?' sleepLocked':''),aria(title)+' aria-pressed="'+(i===current)+'"'+(status==='future'||s.night?' disabled':''))
 }).join('')+'</div>'
}
// A képes gombok felirata és az ikon egyetlen érintési cél.
function actionPicture(a,t){
 if(/<(?:svg|canvas|img)\b|class="sample /.test(t))return '';
 const [key,k]=a.split(':');
 if(key==='pet'||key==='fur'||key==='lake')return '';
 if(key==='category')return icon(['shirt','pendant','ball','hat','land','eye'][Number(k)],25);
 const symbols={close:'cross',home:'home',book:'book',chest:'chest',hobbies:'learn',restart:'retry',begin:'learn',play:'play',more:'add',addProfile:'add',custom:'add',deleteProfile:'bin',confirmDelete:'bin',hideFood:'bin',stockFlip:'retry',backup:'save',restore:'retry',download:'save',todo:'clock',edit:'basket',adjust:'pencil',remove:'bin',erase:'bin',equip:'check',clear:'off',guide:'book',tour:'flag',mode:k==='base'?'scale':'basket',prev:'back',next:'forward',plus:'add',less:'minus',submit:'check',back:'back',skip:'cross',nextStep:'forward',done:'check',streak:'sun',approval:'lock',reset:'retry',resetStep2:'bin',meal:'basket'};
 let code=symbols[key]||'check';
 if(typeof t==='string'){
  if(t.startsWith('Vissza ')&&key!=='clear'||t==='Mégse'||t==='Vissza')code='back';
  if(t==='Rendben'||t==='Értem')code='check';
  if(t==='Pihenőt kérek')code='moon';
  if(t==='Elteszem'||key==='clear')code='off';
  if(t.startsWith('Törlés')||t==='Törlöm'||t==='Végleges törlés')code='bin'
 }
 return icon(code,23)
}
