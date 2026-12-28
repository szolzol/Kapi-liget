// A jutalom, a hang és a képsáv ugyanazt a jóváhagyott állapotot használja.
function mealStatus(stats,i,slot,late){
 if(slot<0&&!late||slot>=0&&i>slot)return 'future';
 if(stats.periods.has(i))return 'fed';
 return 'waiting'
}
function rewardInfo(p,d,i){
 const key=rewardKey({day:d,meal:i});
 const earned=p.credit.includes(key)||p.entries.some(e=>e.approved&&!e.noReward&&rewardKey(e)===key);
 const pending=p.entries.some(e=>!e.approved&&!e.noReward&&e.day===d&&e.meal===i);
 return {earned,pending,text:earned?'Erre az étkezésre már megkaptad a 3 csillagot. Más ételt is beírhatsz.':pending?'Már van étel jóváhagyásra várva. Egy étkezésért egyszer jár 3 csillag.':'Az első jóváhagyott kalandételért 3 csillagot kapsz.'}
}
function narration(p,s,c){
 const lines=[p.name+' kapibaráját úgy hívják, hogy '+p.pet+'.',p.pet+(s.night?' most alszik.':s.awake?' most boldog.':' most éhes.')];
 if(c){
  lines.push('Most ezt tanulja: '+c.h.name+'.');
  if(c.broken)lines.push('Kimaradt egy nap. Újrakezdheted, vagy másikat választhatsz.');
  else{
   lines.push('A szükséges '+c.h.need+' energiából '+c.points+' már megvan.');
   const left=(c.h.need-c.points)/3;
   if(left>0)lines.push('Még '+left+' kalandnap kell hozzá.')
  }
 }else{
  if(p.activity)lines.push('Ezt már tudja: '+hobbies[p.activity].name+'.');
  lines.push(Object.keys(p.learned).length===hobbyRows.length?'Minden kalandot megtanult!':'A Tanulás fülön választhatsz új kalandot.')
 }
 lines.push('Egyél valami egészségeset ma is!');
 return lines.join(' ')
}
function previewState(isNight,home,awake,activity,demo){
 const sleeping=isNight&&!demo;
 return {night:sleeping,mood:sleeping?'sleep':home&&!awake?'hungry':'happy',activity:sleeping?'':activity}
}
function rewardNote(info,brief=false){
 const text=brief?(info.earned?'Erre az étkezésre már kaptál 3 csillagot.':info.text):info.text;
 return '<div class="rewardNote '+(info.earned?'paid':'')+'">'+icon(info.earned?'paid':'star',24)+'<span>'+text+'</span></div>'
}
function mealStrip(s,current,late){
 return '<div class="meals">'+meals.map((v,i)=>{
  const status=mealStatus(s,i,current,late);
  const title=v.name+' · '+({fed:'Megvan!',waiting:'Még nincs jóváhagyott kalandétel',future:'Később következik'})[status];
  return `<span role="img" class="${status}${i===current?' current':''}" ${aria(title)}>${icon({fed:'smile',waiting:'sad',future:'clock'}[status],22)}${v.name}</span>`
 }).join('')+'</div>'
}
// A képes gombok felirata és az ikon egyetlen érintési cél.
function actionPicture(a,t){
 if(/<(?:svg|canvas|img)\b|class="sample /.test(t))return '';
 const [key,k]=a.split(':');
 if(key==='pet'||key==='fur'||key==='lake')return '';
 if(key==='category')return icon(['shirt','pendant','ball','hat','land','eye'][Number(k)],25);
 const symbols={close:'cross',home:'home',book:'book',chest:'chest',hobbies:'learn',restart:'retry',begin:'learn',play:'play',more:'add',addProfile:'add',custom:'add',deleteProfile:'bin',confirmDelete:'bin',hideFood:'bin',stockFlip:'retry',backup:'save',restore:'retry',download:'save',todo:'clock',edit:'basket',adjust:'pencil',remove:'bin',erase:'bin',equip:'check',clear:'off',guide:'book',tour:'flag',mode:k==='base'?'scale':'basket',prev:'back',next:'forward',plus:'add',less:'minus',submit:'check',back:'back',skip:'cross',nextStep:'forward',done:'check'};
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
