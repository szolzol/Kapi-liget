document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-go]');
 if(!b||refreshDay())return;
 const [key,k]=b.dataset.go.split(':'),i=Number(k),e=me()?slot(k):null;
 if(busy&&key!=='close')return;
 switch(key){
  case 'home':case 'book':case 'menu':case 'chest':case 'hobbies':move(key);break;
  case 'meal':
   if(Number.isInteger(i)&&i>=0&&i<meals.length&&i<=meal){entryMeal=i;editId='';move('menu',false)}
   break;
  case 'close':exitModal();break;
  case 'speak':speak(b.dataset.say);break;
  case 'sleep':pop(heading('Szép álmokat!')+sub('Este kilenctől reggel hétig alszom.')+btn('book','Napló')+back('close','Rendben'));break;
  case 'pet':animate($('.scene canvas'),me(),state().awake,'',true);break;
  case 'colors':chooseColor();break;
  case 'fur':
   if(i>=0&&i<furs.length&&save(p=>{p.fur=i})){move('home');msg(furs[i]+' lett a bundám!','palette')}break;
  case 'lake':lakeDialog();break;
  case 'guide':howItWorks();break;
  case 'tour':beginTour();break;
  case 'petedit':editProfile(data.who,true);break;
  case 'profiles':pop(heading('Ki játszik?')+data.profiles.map((p,j)=>btn('who:'+j,icon(p.icon,37)+esc(p.name)+' és '+esc(p.pet),'action '+(j===data.who?'green':'lav'))).join('')+btn('adult',icon('lock',26)+'Profilok kezelése'));break;
  case 'who':
   reading=false;window.speechSynthesis?.cancel();
   if(save((p,d)=>{d.who=i})){category=0;move('home')}break;
  case 'adult':gate('Profilok, ételtár és szülői beállítások.','Megnyitás',adultHome);break;
  case 'approval':protectedView(()=>{
   if(save((p,d)=>{d.requireApproval=d.requireApproval===false}))adultHome()
  });break;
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
  case 'custom':protectedView(()=>customDialog(k));break;
  case 'hideFood':protectedView(()=>hideFood(k));break;
  case 'stockFlip':protectedView(()=>{if(save((p,d)=>{d.hidden=d.hidden.includes(k)?d.hidden.filter(x=>x!==k):[...d.hidden,k]})){const gone=data.hidden.includes(k);pantryFilter=gone?'hidden':'all';pantryQuery=food(k).name;draw();pantry();$('#pantryRows').insertAdjacentHTML('afterbegin',sub(gone?'Áthelyezve a törölt ételek közé.':'Visszaállítva az aktív ételek közé.'))}});break;
  case 'changePin':gate('Először add meg a régi kódot.','Folytatás',()=>gate('Új szülői kód','Kód mentése',()=>{exitModal();msg('Új kód elmentve.')},true));break;
  case 'todo':{
   const next=state().pending[0];viewDay=next.day;move('book',false);review(next);break}
  case 'refs':protectedView(showReference);break;
  case 'food':portion(k,editId);break;
  case 'review':review(e);break;
  case 'approve':approveOne(e);break;
  case 'adjust':if(e)portion(e.food,e.id,true);break;
  case 'edit':
   move('menu');editId=k;query='';menuPage();break;
  case 'remove':{
   const remove=()=>{if(save(p=>revise(p,k,null)))move('book',false)};
   if(e.approved)gate(esc(recorded(e)?.name||'Korábbi tétel')+' · '+e.day+' · Törlöd?','Törlés',remove);
   else pop(heading('Törlöd a naplóból?')+img(artCode(recorded(e)),60)+btn('erase:'+k,'Törlöm','action pink')+back('review:'+k));
   break}
  case 'erase':if(e&&!e.approved&&save(p=>revise(p,k,null)))move('book',false);break;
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
  case 'restart':case 'begin':if(save(p=>startLesson(p,key==='restart'?p.course.id:k,day,clock().late))){move('home');msg('Ezt tanulom · '+hobbies[me().course.id].name)}break;
  case 'play':if(save(p=>{if(!p.learned[k])return false;p.activity=p.activity===k?null:k})){move('home');msg(me().activity?'A kedvencem · '+hobbies[k].name:'Most pihenek.',me().activity?hobbies[k].ico:'moon')}break;
 }
});
function active(){if(adultUntil&&Date.now()<adultUntil)adultUntil=Date.now()+120000}
document.addEventListener('input',active);
document.addEventListener('pointerdown',active);
window.addEventListener('storage',e=>{
 if(e.key===KEY||!e.key){if(tour.open)finishTour(false);exitModal();read();move('home');msg('Másik ablakból frissítve.')}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){exitModal();window.speechSynthesis?.cancel()}
 else if(!refreshDay()){draw();if(tour.open)positionTour()}
});
$('#close').innerHTML=icon('cross',24);
read();draw();window.speechSynthesis?.getVoices();firstVisit();
setInterval(()=>{if(adultUntil&&Date.now()>adultUntil)exitModal();refreshDay()},2000);

