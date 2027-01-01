const tapWindow=3000,tapGoal=10;
let navTaps=null;
function countNavTap(key,at){
 if(!navTaps||navTaps.key!==key||at-navTaps.start>tapWindow)navTaps={key,start:at,count:0};
 const left=tapGoal-++navTaps.count;
 if(left===0){
  navTaps=null;
  if(key==='hobbies'&&!progress(me(),day)){msg('Nincs aktív tanulás. Előbb válassz egy tevékenységet!','learn');return}
  if(!save(p=>{
   if(key==='chest')p.bonusStars=Math.max(0,p.bonusStars||0)+10;
   else grantLessonBonus(p,day,meal)
  }))return;
  draw();
  msg(key==='chest'?'+10 csillag!':me().course?'+3 bónusznap a tanuláshoz!':'Tanulási bónusz: megtanultad a tevékenységet!',key==='chest'?'star':'learn')
 }else if(left<=3)msg(`Még ${left} koppintás…`,key==='chest'?'star':'learn',Math.max(1,tapWindow-(at-navTaps.start)))
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-go]');
 const shortcut=b&&!b.disabled&&!modal.open&&!tour.open&&b.parentElement===$('nav')&&['chest','hobbies'].includes(b.dataset.go);
 if(!shortcut)navTaps=null;
 if(!b||refreshDay())return;
 const [key,k]=b.dataset.go.split(':'),i=Number(k),e=me()?slot(k):null;
 if(state().night&&['meal','menu','chest','hobbies','lesson','begin','restart','break','play','category','item','buy','equip','clear','lake'].includes(key))return;
 if(busy&&key!=='close')return;
 if(shortcut){
  if(tab!==key)move(key);
  countNavTap(key,ev.timeStamp);
  return
 }
 switch(key){
  case 'home':case 'book':case 'menu':case 'chest':case 'hobbies':move(key);break;
  case 'meal':
   if(Number.isInteger(i)&&i>=0&&i<meals.length&&i<=meal){entryMeal=i;entryDay=day;editId='';query='';group='';pageLimit=18;move('menu',false)}
   break;
  case 'close':dismissModal();break;
  case 'speak':speak(b.dataset.say);break;
  case 'sleep':{const s=scheduleOf(data);pop(heading('Szép álmokat!')+sub('Most '+timeText(s.sleep)+'-tól '+timeText(s.breakfast)+'-ig alszom.')+btn('schedule',icon('lock',24)+'Napirend')+back('close','Rendben'));break}
  case 'pet':animate($('.scene canvas'),me(),state().awake,'',true);break;
  case 'lake':lakeDialog();break;
  case 'guide':howItWorks();break;
  case 'tour':beginTour();break;
  case 'petedit':editProfile(data.who,true);break;
  case 'profiles':pop(heading('Ki játszik?')+data.profiles.map((p,j)=>btn('who:'+j,icon(p.icon,37)+esc(p.name)+' és '+esc(p.pet),'action '+(j===data.who?'green':'lav'))).join('')+btn('addProfile',icon('lock',24)+'Új profil','action lav')+btn('adult',icon('lock',26)+'Profilok kezelése'));break;
  case 'who':
   reading=false;window.speechSynthesis?.cancel();
   if(save((p,d)=>{d.who=i})){category=0;move('home')}break;
  case 'adult':gate('Profilok, ételtár és szülői beállítások.','Megnyitás',adultHome);break;
  case 'approval':protectedView(()=>{
   if(save((p,d)=>{d.requireApproval=d.requireApproval===false}))adultHome()
  });break;
  case 'soundToggle':protectedView(()=>{
   if(save((p,d)=>{d.soundEnabled=d.soundEnabled===false})){
    reading=false;window.speechSynthesis?.cancel();draw();adultHome()
   }
  });break;
  case 'schedule':protectedView(scheduleDialog);break;
  case 'reset':protectedView(confirmReset);break;
  case 'resetStep2':protectedView(confirmResetWord);break;
  case 'adminBack':protectedView(adultHome);break;
  case 'addProfile':protectedView(()=>editProfile(-1));break;
  case 'profile':protectedView(()=>editProfile(i));break;
  case 'deleteProfile':protectedView(()=>deleteProfile(i));break;
  case 'confirmDelete':gate('Végleges törlés · '+esc(data.profiles[i].name),'Végleges törlés',()=>{
   if(save((p,d)=>{d.profiles.splice(i,1);if(d.who>i)d.who--;else if(d.who===i)d.who=0})){move('home');msg('A profil törölve.')}
  });break;
  case 'backup':protectedView(backupPanel);break;
  case 'restore':protectedView(restorePick);break;
  case 'pantry':protectedView(()=>pantry(true));break;
  case 'foodsBack':protectedView(()=>pantry());break;
  case 'custom':if($('#pantryRows'))pantryScroll=modal.scrollTop;protectedView(()=>customDialog(k));break;
  case 'hideFood':protectedView(()=>hideFood(k));break;
  case 'stockFlip':protectedView(()=>{if(save((p,d)=>{d.hidden=d.hidden.includes(k)?d.hidden.filter(x=>x!==k):[...d.hidden,k]})){const gone=data.hidden.includes(k);pantryFilter=gone?'hidden':'all';pantryQuery=food(k).name;draw();pantry();$('#pantryRows').insertAdjacentHTML('afterbegin',sub(gone?'Áthelyezve a törölt ételek közé.':'Visszaállítva az aktív ételek közé.'))}});break;
  case 'changePin':gate('Először add meg a régi kódot.','Folytatás',()=>gate('Új szülői kód','Kód mentése',()=>{exitModal();msg('Új kód elmentve.')},true));break;
  case 'todo':{
   const next=state().pending[0];viewDay=next.day;move('book',false);review(next);break}
  case 'refs':protectedView(()=>showReference('Egészségügyi útmutató',true));break;
  case 'journalGuide':showChildInfo();break;
  case 'installApp':protectedView(showInstallInstructions);break;
  case 'food':portion(k,editId);break;
  case 'review':review(e);break;
  case 'approve':approveOne(e);break;
  case 'moreFood':{
   const grant=mealGrant;
   if(!validMealGrant(grant)){exitModal();warn('Az étkezés feloldása lejárt. Kérj új jóváhagyást!');break}
   entryDay=grant.day;entryMeal=grant.meal;editId='';query='';group='';pageLimit=18;
   move('menu',false);mealGrant=grant;break
  }
  case 'adjust':if(e)portion(e.food,e.id,true);break;
  case 'edit':
   move('menu');editId=k;query='';menuPage();break;
  case 'remove':
   if(e)pop(heading('Törlöd a naplóból?')+img(artCode(recorded(e)),60)+`<p>${esc(recorded(e)?.name||'Korábbi tétel')} · ${e.day}</p>`+btn('erase:'+k,'Törlöm','action pink')+back('review:'+k));
   break;
  case 'erase':if(e&&save(p=>revise(p,k,null)))move('book',false);break;
  case 'prev':case 'next':viewDay=shift(viewDay,key==='prev'?-1:1);if(viewDay>day)viewDay=day;journal();break;
  case 'more':pageLimit+=24;refreshGrid();break;
  case 'category':category=i;shopPage();window.scrollTo(0,0);break;
  case 'clear':if(save(p=>{p.wear[i]=null})){move('home');msg(i===4?'Visszatértünk a tavacskához.':'Elraktam a kincset.','chest')}break;
  case 'item':itemDialog(i);break;
  case 'buy':if(save(p=>buy(p,i,day))){move('home');msg('A tiéd! '+shop[i].name)}break;
  case 'equip':if(save(p=>toggle(p,i))){move('home');msg((me().wear[shop[i].group]===i?'Kiválasztva · ':'Elraktam · ')+shop[i].name,'chest')}break;
  case 'streak':showStreak();break;
  case 'lesson':lesson(k);break;
  case 'break':pop(heading('Folytassuk?')+interruption(state())+back());break;
  case 'restart':case 'begin':{
   const id=key==='restart'?me().course.id:k;
   if(save(p=>{if(!startLesson(p,id,day,currentClock().late))return false;advance(p,day,{day,meal});return true})){
    move('home');msg((me().learned[id]?'Már tudom · ':'Ezt tanulom · ')+hobbies[id].name)
   }break}
  case 'play':
   if(meal<0){msg('Alvás közben csak alszom.','moon');break}
   if(save(p=>{
    if(!hobbies[k]||hobbies[k].retired||k!=='rest'&&k!=='brush'&&!p.learned[k])return false;
    const next=activeActivity(p,day,meal)===k?'rest':k;
    p.learned.rest||=day;if(next==='brush')p.learned.brush||=day;activateActivity(p,next,day,meal);return true
   })){const active=activeActivity(me(),day,meal);move('home');msg(active==='rest'?'Most pihenek.':'A kedvencem · '+hobbies[active].name,active==='rest'?'moon':hobbies[active].ico)}break;
 }
});
function active(){if(adultUntil&&Date.now()<adultUntil)adultUntil=Date.now()+120000}
document.addEventListener('input',active);
document.addEventListener('pointerdown',active);
window.addEventListener('storage',e=>{
 if(e.key===KEY||!e.key){navTaps=null;if(tour.open)finishTour(false);exitModal();read();move('home');msg('Másik ablakból frissítve.')}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){navTaps=null;exitModal();window.speechSynthesis?.cancel()}
 else if(!refreshDay()){draw();if(tour.open)positionTour()}
});
const exitGuardKey='kapiligetExitGuard';
let exitConfirmed=false;
function armExitGuard(){
 exitConfirmed=false;
 if(!history.state?.[exitGuardKey])history.pushState({...history.state,[exitGuardKey]:true},'')
}
window.addEventListener('pageshow',armExitGuard);
window.addEventListener('popstate',event=>{
 if(exitConfirmed||event.state?.[exitGuardKey])return;
 if(window.confirm('Biztosan kilépsz a Kapi-ligetből?')){exitConfirmed=true;history.back()}
 else armExitGuard()
});
$('#close').innerHTML=icon('cross',24);
read();
{const at=currentClock();day=at.day;meal=at.meal;entryMeal=meal;viewDay=day}
draw();window.speechSynthesis?.getVoices();firstVisit();
setInterval(()=>{if(adultUntil&&Date.now()>adultUntil)exitModal();refreshDay()},2000);

