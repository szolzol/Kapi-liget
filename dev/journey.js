function setScene(el,p,night){
 const index=shop[p.wear[4]]?.i;
 for(let i=0;i<4;i++)el.classList.toggle('bg'+i,index===i);
 el.classList.toggle('night',night);
}
const progressBar=c=>`<span class="meter" role="progressbar" aria-label="Tanulás" aria-valuenow="${c.points}" aria-valuemin="0" aria-valuemax="${c.h.need}">${Array.from({length:c.h.need/3},(_,i)=>'<i class="'+(i<c.points/3?'full':'')+'"></i>').join('')}</span>`;
function homePage(m,s,el){
 const c=progress(m,day),act=hobbies[m.activity],h=c?.h;
 const mood=s.night?'Alszik':s.awake?'Vidám':'Éhes';
 const caption=meal<0?'Jó éjszakát!':meals[meal].action;
 const desc=c?.broken?'Megszakadt a sorozat':h?c.points+' / '+h.need+' energia':act?'Már tudom!':'Mit tanuljunk?';
 const reward=rewardInfo(m,day,meal);
 const pending=s.pending.find(e=>e.day===day&&e.meal===meal)||s.pending[0];
 const title=h?h.name:act?act.name:'Válassz kalandot!';
 el.innerHTML=`<button class="scene" data-go="pet" ${aria(m.pet+' · '+mood+(s.awake&&act?' · '+act.name:''))}><canvas width="192" height="144"></canvas>${s.awake&&!act?'<span class="float">'+icon('heart',32)+'</span>':''}</button>
 <div class="home"><div class="row"><button class="petname" data-go="petedit" ${aria('Kapibara beállításai, '+m.pet)}><span class="trunc">${esc(m.pet)}</span>${icon('pencil',21)}</button>
 <span class="pill ${s.awake?'green':s.night?'':'peach'}">${icon(s.night?'moon':s.awake?'heart':'basket',21)}${mood}</span>
 ${btn('colors',icon('palette',29),'furPick',aria('Szőrszín választása'))}
 ${sayBtn(narration(m,s,c))}</div>
 <div class="feed">
 ${btn(s.night?'sleep':'menu',icon(s.night?'moon':'basket',35)+caption+(s.night?'':'<span class="prize '+(reward.earned?'paid':'')+'">'+icon(reward.earned?'paid':'star',21)+(reward.earned?'Megvan':'+3')+'</span>'),'big '+(s.night?'sleepbtn':''),aria(caption+(s.night?'':reward.earned?'. A 3 csillagot már megkaptad. További étel felvihető.':'. 3 csillag szerezhető.')))}
 ${!s.night&&reward.earned?'<div class="earnedHint">Már kaptál 3 csillagot. Mást is beírhatsz!</div>':''}
 </div>
 ${mealStrip(s,meal,clock().late)}
 ${pending?btn('review:'+pending.id,icon('lock',22)+'Jóváhagyásra vár · '+s.pending.length,'action lav'):''}
 ${btn(c?.broken?'break':h?'lesson:'+h.id:'hobbies',icon(h?.ico||act?.ico||'book',41)+
 `<span class="grow"><span class="tag">Mai kaland</span><strong>${title}</strong>${h?progressBar(c):''}<span class="desc">${desc}</span></span>`+icon('play',22),'frame adventure')}
 ${c?.broken?interruption(s):''}</div>`;
 animate()
}
function interruption(s){
 const reason=s.days.has(shift(day,-1))?'Kimaradt egy nap a tanulásból.':'Tegnap nem került jóváhagyott étel a naplóba.';
 return '<div class="soft restart">'+reason+' Újrakezdjük?'+btn('restart','Újrakezdem','action green')+btn('hobbies','Másik kalandot választok','action lav')+'</div>'
}
function showEnergy(){
 const s=state(),c=progress(me(),day);
 pop(heading('Kapi energiája')+`<div class="topline">${icon('bolt',42)}<h2>${s.energy} energia · ${s.streak} nap</h2></div>
 <div class="days">${Array.from({length:7},(_,i)=>{let d=shift(day,i-6);return `<span class="${d===day?'now ':''}${s.days.has(d)?'green':''}">${d===day?'Ma':d.slice(-2)+'.'}${s.days.has(d)?icon('bolt',22):'–'}</span>`}).join('')}</div>
 <p>Minden egymást követő kalandnap 3 energiát ér. Ehhez elég naponta egy jóváhagyott kalandétel.</p>`+
 (c?sub('Most tanulom · '+c.h.name+' · '+c.points+' / '+c.h.need+' energia'+progressBar(c)):'')+
 sub('A választott kaland a kezdésétől gyűjti az energiát. A villám a teljes sorozatot mutatja. A reggeli, az ebéd és a vacsora külön-külön 3 csillagot érhet.')+btn('hobbies','Tanulás','action green'))
}
function hobbyPage(){
 const p=me(),s=state(),c=progress(p,day);
 const card=h=>{
  const known=!!p.learned[h.id],current=h.id===p.course?.id;
  const info=current?(c.broken?'Újrakezdés':c.points+' / '+h.need):known?(p.activity===h.id?'Kiválasztva':'Már tudom!'):h.need+' energia';
  return btn('lesson:'+h.id,icon(h.ico,38)+'<b>'+h.name+'</b><small>'+(known?'':icon('bolt',17))+info+'</small>','action '+(known?'green':current?'gold':''))
 };
 const list=Object.values(hobbies).filter(h=>!p.learned[h.id]&&h.id!==p.course?.id).sort((a,b)=>a.need-b.need);
 $('#screen').innerHTML=`<section class="pad">
 <div class="row"><h1 class="grow">Tanulás</h1>${btn('energy',icon('bolt',22)+s.energy,'frame power',aria('Energia részletei'))}</div>
 ${c?btn('lesson:'+c.h.id,studyStage()+'<span class="grow"><span class="tag">Most tanulom</span><strong>'+c.h.name+'</strong>'+progressBar(c)+(c.broken?'Újrakezdés':c.points+' / '+c.h.need+' energia')+'</span>'+icon('play',22),'frame adventure studying'):
 '<div class="studyIntro">'+icon(list.length?'learn':'star',37)+'<span><b>'+(list.length?'Mit tanuljak?':'Mindent megtanultam!')+'</b><br>'+(list.length?'Bökj egy képre, és megmutatom!':'Válassz egy kedvencet!')+'</span></div>'}
 ${c?.broken?interruption(s):''}
 ${s.learned.length?'<h2>Már tudom</h2><div class="poster">'+s.learned.map(id=>card(hobbies[id])).join('')+'</div>':''}
 ${list.length?'<h2>Új kalandok</h2><div class="poster">'+list.map(card).join('')+'</div>':''}</section>`;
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
 const details=known?'Már megtanultam!':h.need+' energia · '+h.need/3+' egymást követő nap';
 let action='';
 if(known)action=btn('play:'+id,p.activity===id?'Pihenőt kérek':'Ezt csinálom!','action green');
 else if(current)action=progressBar(c)+sub(c.points+' / '+h.need+' energia')+(c.broken?interruption(s):sub(c.next>day?'Holnap gyűjthetünk újra energiát.':'Ma még gyűjthetünk 3 energiát.'));
 else action=(c?sub('Ha váltasz, az eddigi tanulásod ennél a kalandnál elölről indul.'):sub(s.lesson||(clock().late&&!s.days.has(day))?'Az új kaland holnaptól gyűjt energiát.':'Napi egy jóváhagyott kalandétellel már haladunk. A mai nap is beleszámít.'))+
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
 day=at.day;meal=at.meal;
 if(tour.open)finishTour(false);
 move('home');msg(changed?'Új nap a ligetben!':meal<0?'Jó éjszakát!':meals[meal].name+' ideje!');return true
}
