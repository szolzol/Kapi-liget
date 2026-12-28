function setScene(el,p,night){
 const index=shop[p.wear[4]]?.i;
 for(let i=0;i<4;i++)el.classList.toggle('bg'+i,index===i);
 el.classList.toggle('night',night);
}
const progressBar=c=>`<span class="meter" role="progressbar" aria-label="Egymást követő egészséges napok" aria-valuenow="${c.points/3}" aria-valuemin="0" aria-valuemax="${c.h.need/3}">${Array.from({length:c.h.need/3},(_,i)=>'<i class="'+(i<c.points/3?'full':'')+'"></i>').join('')}</span>`;
function homePage(m,s,el){
 const c=progress(m,day),act=hobbies[m.activity],h=c?.h;
 const mood=s.night?'Alszik':s.awake?'Vidám':'Éhes';
 const caption=meal<0?'Jó éjszakát!':meals[meal].action;
 const desc=c?.broken?'Megszakadt a sorozat':h?c.points/3+' / '+h.need/3+' egészséges nap':act?'Már tudom!':'Mit tanuljunk?';
 const reward=meal<0?null:rewardInfo(m,day,meal),logged=meal>=0&&s.recorded.has(meal);
 const pending=s.pending.find(e=>e.day===day&&e.meal===meal)||s.pending[0];
 const title=h?h.name:act?act.name:'Válassz tanulást!';
 el.innerHTML=`<button class="scene homeScene" data-go="pet" ${aria(m.pet+' · '+mood+(s.awake&&act?' · '+act.name:''))}><canvas width="192" height="144"></canvas>${s.awake&&!act?'<span class="float">'+icon('heart',32)+'</span>':''}</button>
 <div class="home"><div class="row"><button class="petname" data-go="petedit" ${aria('Kapibara nevének és bundájának szerkesztése, '+m.pet)}><span class="trunc">${esc(m.pet)}</span>${icon('pencil',21)}</button>
 <span class="pill ${s.awake?'green':s.night?'':'peach'}">${icon(s.night?'moon':s.awake?'heart':'basket',21)}${mood}</span>
 ${btn('colors',icon('palette',29),'furPick',aria('Szőrszín választása'))}
 ${sayBtn(narration(m,s,c))}</div>
 <div class="feed">
 ${btn(s.night?'sleep':'meal:'+meal,icon(s.night?'moon':logged?'check':'basket',35)+caption+(s.night||logged?'':`<span class="mealPotential">${reward.remaining} csillag</span>`),'big '+(s.night?'sleepbtn':logged?'green':''),aria(caption+(s.night?'':logged?'. Étkezés rögzítve.':'. Még '+reward.remaining+' csillag szerezhető.')))}
 </div>
 ${mealStrip(s,meal,clock().late,m)}
 ${pending?btn('review:'+pending.id,icon('lock',22)+'Jóváhagyásra vár · '+s.pending.length,'action lav'):''}
 ${btn(c?.broken?'break':h?'lesson:'+h.id:'hobbies',icon(h?.ico||act?.ico||'book',41)+
 `<span class="grow"><span class="tag">Mai tanulás</span><strong>${title}</strong>${h?progressBar(c):''}<span class="desc">${desc}</span></span>`+icon('play',22),'frame adventure')}
 ${c?.broken?interruption(s):''}</div>`;
 animate()
}
function interruption(s){
 const reason=s.days.has(shift(day,-1))?'Kimaradt egy nap a tanulásból.':'Tegnap nem került jóváhagyott étel a naplóba.';
 return '<div class="soft restart">'+reason+' Újrakezdjük?'+btn('restart','Újrakezdem','action green')+btn('hobbies','Másik tanulást választok','action lav')+'</div>'
}
function showStreak(){
 const s=state(),c=progress(me(),day);
 pop(heading('Egészséges napok')+`<div class="topline">${icon('sun',42)}<h2>${s.streak} napos sorozat</h2></div>
 <div class="days">${Array.from({length:7},(_,i)=>{let d=shift(day,i-6);return `<span class="${d===day?'now ':''}${s.days.has(d)?'green':''}">${d===day?'Ma':d.slice(-2)+'.'}${s.days.has(d)?icon('sun',22):'–'}</span>`}).join('')}</div>
 <p>Az egymást követő napok számítanak. Egy naphoz elég egy jóváhagyott, jutalmazható étel.</p>`+
 (c?sub('Most tanulom · '+c.h.name+' · '+c.points/3+' / '+c.h.need/3+' egészséges nap'+progressBar(c)):'')+
 sub('A tanulás elkezdésekor 0-ról indulsz. Egy étkezésben legfeljebb 3 különböző egészséges étel adhat 1-1 csillagot.')+btn('hobbies','Tanulás','action green'))
}
function hobbyPage(){
 const p=me(),s=state(),c=progress(p,day);
 const card=h=>{
  const known=!!p.learned[h.id],current=h.id===p.course?.id;
  const info=current?(c.broken?'Újrakezdés':c.points/3+' / '+h.need/3+' egészséges nap'):known?(p.activity===h.id?'Kiválasztva':'Már tudom!'):h.need/3+' egymást követő nap';
  return btn('lesson:'+h.id,icon(h.ico,38)+'<b>'+h.name+'</b><small>'+info+'</small>','action '+(known?'green':current?'gold':''))
 };
 const list=Object.values(hobbies).filter(h=>!p.learned[h.id]&&h.id!==p.course?.id).sort((a,b)=>a.need-b.need);
 $('#screen').innerHTML=`<section class="pad">
 <div class="row"><h1 class="grow">Tanulás</h1>${btn('streak',icon('sun',22)+s.streak,'frame power',aria(s.streak+' egymást követő egészséges nap'))}</div>
 ${c?btn('lesson:'+c.h.id,studyStage()+'<span class="grow"><span class="tag">Most tanulom</span><strong>'+c.h.name+'</strong>'+progressBar(c)+(c.broken?'Újrakezdés':c.points/3+' / '+c.h.need/3+' egészséges nap')+'</span>'+icon('play',22),'frame adventure studying'):
 '<div class="studyIntro">'+icon(list.length?'learn':'star',37)+'<span><b>'+(list.length?'Mit tanuljak?':'Mindent megtanultam!')+'</b><br>'+(list.length?'Bökj egy képre, és megmutatom!':'Válassz egy kedvencet!')+'</span></div>'}
 ${c?.broken?interruption(s):''}
 ${s.learned.length?'<h2>Már tudom</h2><div class="poster">'+s.learned.map(id=>card(hobbies[id])).join('')+'</div>':''}
 ${list.length?'<h2>Új tanulások</h2><div class="poster">'+list.map(card).join('')+'</div>':''}</section>`;
 resumeStudy()
}
function studyStage(){
 return '<span class="stage demo"><canvas width="192" height="144" aria-hidden="true"></canvas></span>'
}
function resumeStudy(){
 const el=$('.studying canvas'),p=me();
 if(el&&p?.course)animate(el,p,true,p.course.id)
}
function lesson(id){
 const p=me(),h=hobbies[id],s=state(),known=!!p.learned[id],c=progress(p,day),current=p.course?.id===id;
 const details=known?'Már megtanultam!':h.need/3+' egymást követő egészséges nap';
 let action='';
 if(known)action=btn('play:'+id,p.activity===id?'Pihenőt kérek':'Ezt csinálom!','action green');
 else if(current)action=progressBar(c)+sub(c.points/3+' / '+h.need/3+' egészséges nap')+(c.broken?interruption(s):sub(c.next>day?'Holnap indul a következő nap a sorozatban.':'Ma még elindulhat az egészséges napod.'));
 else action=(c?sub('Ha váltasz, ennél a tanulásnál 0-ról kezdesz.'):sub(s.lesson||(clock().late&&!s.days.has(day))?'Az új tanulás holnaptól indul.':'A tanulás elkezdésekor 0-ról indulsz; a választás után rögzített mai étel már beleszámíthat.'))+
 btn('begin:'+id,c?'Átváltok erre':'Ezt tanulom!','action green');
 pop(heading(h.name)+studyStage()+sub('Bemutató · '+details)+(known?sub(s.night?'A ligetben most alszom.':s.awake?h.tip:'A ligetben étkezés után játszom.'):'')+action+back('close','Vissza'));
 preview(p,true,id)
}
function chooseColor(){
 const p=me();
 pop(heading('Milyen legyen a bundám?')+stage()+'<div class="swatches">'+furs.map((s,k)=>btn('fur:'+k,'<canvas width="96" height="76"></canvas>'+s,'coat',aria(s+' bunda')+' aria-pressed="'+(k===p.fur)+'"')).join('')+'</div>'+back('close','Vissza a ligetbe'));
 preview(p);
 inside.querySelectorAll('.swatches canvas').forEach((el,k)=>{
  const ctx=el.getContext('2d');ctx.translate(-44,-26);actor(ctx,{...p,fur:k,wear:kinds.map(()=>null)},'happy','',0)
 })
}
function refreshDay(){
 const at=clock();
 if(day===at.day&&meal===at.meal)return false;
 const changed=day!==at.day;
 day=at.day;meal=at.meal;entryMeal=meal;
 if(tour.open)finishTour(false);
 move('home');msg(changed?'Új nap a ligetben!':meal<0?'Jó éjszakát!':meals[meal].name+' ideje!');return true
}
