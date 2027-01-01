function setScene(el,p,night){
 const index=shop[p.wear[4]]?.i;
 for(let i=0;i<5;i++)el.classList.toggle('bg'+i,index===i);
 el.classList.toggle('night',night);
}
const progressBar=c=>`<span class="meter" role="progressbar" aria-label="${c.bonusDays?'Tanulási napok bónusszal':'Egymást követő egészséges napok'}" aria-valuenow="${c.points/3}" aria-valuemin="0" aria-valuemax="${c.h.need/3}">${Array.from({length:c.h.need/3},(_,i)=>'<i class="'+(i<c.points/3?'full':'')+'"></i>').join('')}</span>`;
const sunCount=(n,total=null,bonus=false)=>{
 const label=(total===null?n:n+' / '+total)+(bonus?' tanulási nap bónusszal':' egymást követő egészséges nap');
 return `<span class="sunCount" ${aria(label)}>${n}${total===null?'':' / '+total}${icon('sun',19)}</span>`
};
// Unatkozó Kapi percenként 20 másodpercig egy véletlen, egészséges zöldségre vagy gyümölcsre gondol.
const thinkEvery=60000,thinkFor=20000;
let thinking={cycle:-1,id:null};
function thinkFoods(o=data){return FOODS.filter(f=>['Zöldség','Gyümölcs'].includes(f.group)&&!f.replaced&&eligible(f)&&!o?.hidden?.includes(f.id))}
function thinkState(now=Date.now(),pick=Math.random,o=data){
 const cycle=Math.floor(now/thinkEvery),show=now%thinkEvery<thinkFor;
 if(thinking.cycle!==cycle){const xs=thinkFoods(o);thinking={cycle,id:xs.length?xs[Math.floor(pick()*xs.length)%xs.length].id:null}}
 return show&&thinking.id?thinking.id:null
}
function think(){
 const el=document.querySelector('.homeScene .thought');if(!el)return;
 const id=thinkState();
 if(!id){el.hidden=true;el.dataset.food='';return}
 if(el.dataset.food!==id){el.dataset.food=id;el.setAttribute('aria-label','Kapi erre gondol: '+foodById[id].name);el.innerHTML='<span class="cloud">'+img(id,48)+'</span><i></i><i></i>'}
 el.hidden=false
}
if(typeof document!=='undefined')setInterval(think,1000);
function homePage(m,s,el){
 const c=progress(m,day),active=activeActivity(m,day,meal),act=hobbies[active],h=c?.h;
 const sleepLocked=s.night?'disabled aria-disabled="true"':'';
 const mood=s.night?'Alszik':s.awake?'Boldog':'Éhes',currentActivity=s.night?null:(s.awake||active==='brush'?act:null)||hobbies.rest;
 const caption=meal<0?'Jó éjszakát!':meals[meal].action;
 const desc=c?.broken?'Kimaradt egy nap. Újrakezded?':h?sunCount(c.points/3,h.need/3,c.bonusDays):'Mit tanuljunk?';
 const reward=meal<0?null:rewardInfo(m,day,meal),logged=meal>=0&&s.recorded.has(meal);
 const pending=s.pending.find(e=>e.day===day&&e.meal===meal)||s.pending[0];
 const title=h?h.name:'Kalandra fel!';
 el.innerHTML=`<div class="scene homeScene"><canvas width="192" height="144" aria-hidden="true"></canvas><button type="button" class="sceneTouch" data-go="pet" ${aria(m.pet+' · '+mood+(currentActivity?' · '+currentActivity.now:''))}></button>${s.awake&&!act?'<span class="float">'+icon('heart',32)+'</span>':''}${!s.night&&currentActivity?.id==='rest'?'<span class="thinkLayer"><span class="thought" role="img" hidden></span></span>':''}${sayBtn(narration(m,s,c))}</div>
 <div class="home"><div class="row"><button class="petname" data-go="petedit" ${aria('Kapibara becenevének és bundájának szerkesztése, '+m.pet)}><span class="trunc">${esc(m.pet)}</span>${icon('pencil',21)}</button>
 <div class="statusline"><span class="pill stateBadge ${s.awake?'green':s.night?'':'peach'}">${icon(s.night?'moon':s.awake?'heart':'basket',20)}<span>${mood}</span></span>
 ${currentActivity?`<span class="pill activityBadge" ${aria('Aktuális tevékenység: '+currentActivity.now)}>${icon(currentActivity.ico,20)}<span>${esc(currentActivity.now)}</span></span>`:''}</div></div>
 <div class="feed">
 ${btn(s.night?'sleep':'meal:'+meal,icon(s.night?'moon':logged?'check':'cutlery',35)+caption+(s.night||logged?'':`<span class="mealPotential">${icon('star',26)}</span>`),'big '+(s.night?'sleepbtn':logged?'green':''),aria(caption+(s.night?'':logged?'. Étkezés rögzítve.':'. Még '+reward.remaining+' csillag szerezhető.')))}
 </div>
 ${mealStrip(s,meal,currentClock().late,m)}
 ${pending?btn('review:'+pending.id,icon('lock',22)+'Jóváhagyásra vár · '+s.pending.length,'action lav'):''}
 ${btn(c?.broken?'break':h?'lesson:'+h.id:'hobbies',icon(h?.ico||'learn',41)+
 `<span class="grow"><span class="tag">Tanulás</span><strong>${title}</strong>${h?progressBar(c):''}<span class="desc">${desc}</span></span>`+icon('play',22),'frame adventure',sleepLocked)}</div>`;
 animate();think()
}
function interruption(s){
 const reason=s.days.has(shift(day,-1))?'Kimaradt egy nap a tanulásból.':'Tegnap nem került jóváhagyott étel a naplóba.';
 return '<div class="soft restart">'+reason+' Újrakezdjük?'+btn('restart','Újrakezdem','action green')+btn('hobbies','Másik tanulást választok','action lav')+'</div>'
}
function showStreak(){
 const s=state(),c=progress(me(),day);
 pop(heading('Egészséges napok')+`<div class="topline">${icon('sun',42)}<h2>${sunCount(s.streak)}</h2></div>
 <div class="days">${Array.from({length:7},(_,i)=>{let d=shift(day,i-6);return `<span class="${d===day?'now ':''}${s.days.has(d)?'green':''}">${d===day?'Ma':d.slice(-2)+'.'}${s.days.has(d)?icon('sun',22):'–'}</span>`}).join('')}</div>
 <p>Az egymást követő napok számítanak. Egy naphoz elég egy jóváhagyott, jutalmazható étel.</p>`+
 (c?sub('Most tanulom · '+c.h.name+' · '+sunCount(c.points/3,c.h.need/3,c.bonusDays)+progressBar(c)):'')+
 sub('A tanulás elkezdésekor 0-ról indulsz. Egy étkezésben legfeljebb 3 különböző egészséges étel adhat 1-1 csillagot.')+btn('hobbies','Tanulás','action green'))
}
function hobbyPage(){
 const p=me(),s=state(),c=progress(p,day);
 const active=activeActivity(p,day,meal),known=id=>!hobbies[id]?.retired&&(id==='rest'||id==='brush'||!!p.learned[id]);
 const card=h=>{
  const learned=known(h.id),current=h.id===p.course?.id;
  const info=current?(c.broken?'Újrakezdés':sunCount(c.points/3,h.need/3,c.bonusDays)):learned?(active===h.id?'Kiválasztva':'Már tudom!'):sunCount(h.need/3);
  return btn('lesson:'+h.id,icon(h.ico,38)+'<b>'+h.name+'</b><small>'+info+'</small>','action '+(learned?'green':current?'gold':''))
 };
 const list=Object.values(hobbies).filter(h=>!h.retired&&!known(h.id)&&h.id!==p.course?.id).sort((a,b)=>a.need-b.need);
 const learned=[...new Set(['rest','brush',...Object.keys(p.learned)])].filter(known);
 $('#screen').innerHTML=`<section class="pad">
 <div class="row"><h1 class="grow">Tanulás</h1>${btn('streak',icon('sun',22)+s.streak,'frame power',aria(s.streak+' egymást követő egészséges nap'))}</div>
 ${c?btn('lesson:'+c.h.id,studyStage()+'<span class="grow"><span class="tag">Most tanulom</span><strong>'+c.h.name+'</strong>'+progressBar(c)+(c.broken?'Újrakezdés':sunCount(c.points/3,c.h.need/3,c.bonusDays))+'</span>'+icon('play',22),'frame adventure studying'):
 '<div class="studyIntro">'+icon(list.length?'learn':'star',37)+'<span><b>'+(list.length?'Mit tanuljak?':'Mindent megtanultam!')+'</b><br>'+(list.length?'Bökj egy képre, és megmutatom!':'Válassz egy kedvencet!')+'</span></div>'}
 ${c?.broken?interruption(s):''}
 ${learned.length?'<h2>Már tudom</h2><div class="poster">'+learned.map(id=>card(hobbies[id])).join('')+'</div>':''}
 ${list.length?'<h2>Mit tanuljak?</h2><div class="poster">'+list.map(card).join('')+'</div>':''}</section>`;
 resumeStudy()
}
function studyStage(){
 return '<span class="stage demo"><canvas width="192" height="144" aria-hidden="true"></canvas></span>'
}
function resumeStudy(){
 const el=$('.studying canvas'),p=me();
 if(el&&p?.course)animate(el,p,true,p.course.id,false,false,true)
}
function lesson(id){
 const p=me(),h=hobbies[id],s=state(),known=id==='rest'||id==='brush'||!!p.learned[id],c=progress(p,day),current=p.course?.id===id;
 if(!h||h.retired)return;
 const details=known?'Már megtanultam!':sunCount(h.need/3)+' egészséges nap kell';
 let action='';
 if(known)action=s.night?sub('Alvás közben csak alszom.'):btn('play:'+id,id==='rest'?'Pihenek':activeActivity(p,day,meal)===id?'Pihenőt kérek':'Ezt csinálom!','action green');
 else if(current)action=progressBar(c)+sub(sunCount(c.points/3,h.need/3,c.bonusDays))+(c.broken?interruption(s):sub(c.next>day?'Holnap indul a következő nap a sorozatban.':'Ma még elindulhat az egészséges napod.'));
 else action=(c?sub('Ha váltasz, ennél a tanulásnál 0-ról kezdesz.'):sub(s.lesson||(currentClock().late&&!s.days.has(day))?'Az új tanulás holnaptól indul.':'A tanulás elkezdésekor 0-ról indulsz; a mai jóváhagyott étel is beleszámít.'))+
 btn('begin:'+id,c?'Átváltok erre':'Ezt tanulom!','action green');
 pop(heading(h.name)+stage(known?'':'lockedActivityPreview')+sub(details)+(known?sub(s.night?'A ligetben most alszom.':s.awake||id==='brush'?h.tip:'A ligetben étkezés után játszom.'):'')+action+back('close','Vissza'));
 preview(p,true,id,true)
}
function refreshDay(){
 const at=currentClock();
 const timeChanged=day!==at.day||meal!==at.meal,p=me();
 const activityExpired=!!(p?.activity&&p.activityPeriod?.until!==undefined&&p.activityPeriod.until<=Date.now());
 if(!timeChanged&&!activityExpired)return false;
 if(activityExpired){p.activity=null;p.activityPeriod=null}
 if(timeChanged){
  const changed=day!==at.day;
  day=at.day;meal=at.meal;entryMeal=meal;
  if(tour.open)finishTour(false);
  move('home');msg(changed?'Új nap a ligetben!':meal<0?'Jó éjszakát!':meals[meal].name+' ideje!');return true
 }
 const play=inside.querySelector('button[data-go^="play:"]');
 if(modal.open&&play)lesson(play.dataset.go.slice(5));else draw();
 return false
}
