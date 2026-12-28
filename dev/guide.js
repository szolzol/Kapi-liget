// A bemutató helyi beállítás. Nem része a családi játékállásnak.
const ONBOARD='kapiliget.guide.v4',tour=$('#tour'),toast=$('#toast');
let stepNo=0,tourSteps=[],firstTour=false;
function dismissNotice(){
 clearTimeout(toastTimer);toast.replaceChildren()
}
function msg(message,pic='check',ms=4800,help=false){
 dismissNotice();
 toast.innerHTML=icon(pic,32)+(help?
 '<button type="button" class="openGuide"><span><strong>'+esc(message)+'</strong></span>'+icon('forward',22)+'</button>':
 '<span class="grow">'+esc(message)+'</span>')+
 '<button type="button" class="dismiss" aria-label="Értesítés bezárása">'+icon('cross',20)+'</button>';
 toast.querySelector('.dismiss').onclick=dismissNotice;
 if(help)toast.querySelector('.openGuide').onclick=()=>{dismissNotice();howItWorks()};
 toastTimer=setTimeout(dismissNotice,ms)
}
function modalNotice(message){modal.append(toast);msg(message)}
function howItWorks(){
 const parent=modal.open&&adultUntil>Date.now();
 const s=scheduleOf(data);
 const sections=[
  ['lock','Szülői beállítások','A szülő állítsa be a PIN-t. A jóváhagyás alapból PIN-es; a Szülői sarokban kikapcsolható.'],
  ['home','Főképernyő','Itt látod az étkezést, a tanulást és az egészséges napok sorozatát.'],
  ['profiles','Profil és Kapi','Az alapnév „Én”, a kapibaráé „Kapi”. A ceruzával a nevét és a bundáját szerkesztheted.'],
  ['basket','Étel rögzítése',`A reggeli ${timeText(s.breakfast)}-kor, az ebéd ${timeText(s.lunch)}-kor, a vacsora ${timeText(s.dinner)}-kor kezdődik. A napirendet a szülő módosíthatja. Még aznap a korábbi sávba is felvihetsz ételt; egy étel ott csak egyszer szerepelhet.`],
  ['smile','Étkezési jelzések','A zöld mosoly rögzített ételt jelez. A csillag jóváhagyás után jár; a sárga sáv még nyitott. Alváskor Kapi alszik.'],
  ['star','Csillagok','Ételenként 1, étkezésenként legfeljebb 3 csillag jár. Napi maximum 9. Az adag mérete nem számít.'],
  ['learn','Tanulás','Válassz egy mozdulatot: a tanulás nulláról indul. A mai jóváhagyott, jutalmazható étel akkor is beleszámít, ha a tanulás elkezdése előtt került a naplóba. A már megtanult mozdulatot bármikor bekapcsolhatod; legfeljebb 5 percig tart, utána Kapi visszatér az éhes vagy boldog állapotába. Alváskor sötét témára váltok, és csak alszom; a szülő a napirendben kikapcsolhatja az alvást.'],
  ['chest','Kincsek','Próbáld fel a ruhákat, és válassz kincset mind a hat kategóriából. A felszerelés a tanult mozdulatok közben is látszik.'],
  ['sound','Felolvasás','A főoldali kép bal alsó sarkában lévő hangszóró Kapi állapotát és aktuális tanulását olvassa fel. Tartsd nyomva a gombot vagy képet a felirat felolvasásához. Magyar beszédhang szükséges.'],
  ['book','Szülőknek','Az Ételtárban állítható az ételek jutalmazhatósága. A biztonsági mentés egy nem titkosított fájl; a PIN-beállítást is tartalmazza, ezért őrizd bizalmasan.']
 ];
 pop(heading('Hogyan működik?')+(me()?btn('tour','Képes bemutató','action gold'):'')+sections.map(([key,title,copy])=>
 '<section class="helpPart"><h3>'+icon(key,27)+title+'</h3><p>'+copy+'</p></section>').join('')+back(parent?'adminBack':'close',parent?'Vissza a szülői sarokba':'Bezárás'))
}
function firstVisit(){
 if(!me()||raw===undefined)return;
 try{if(localStorage.getItem(ONBOARD))return}catch{return}
 beginTour(true)
}
function beginTour(first=false){
 if(!me())return;
 dismissNotice();move('home');firstTour=first;stepNo=0;
 const p=me(),course=p.course&&hobbies[p.course.id],backfill=meal===2?'Vacsora idején a reggelihez vagy ebédhez is felvihetsz mai ételt.':meal===1?'Ebédidőben a reggelihez is felvihetsz mai ételt.':'Még aznap a korábbi étkezési sávra koppintva oda is felvihetsz ételt.';
 tourSteps=[
  ['.scene','heart','Szia, '+p.pet+' vagyok!','Koppints a kiemelt képre, és simogasd meg Kapit!'],
  ['header .name',p.icon,'Ki játszik?','Itt látszik a profilom, de ne aggódj, mindent meg tudtok változtatni.'],
  ['.home .row','pencil','Válassz bundát!','A ceruzával a nevemet és a bundámat szerkesztheted.'],
  ['.feed',meal<0?'moon':'basket',meal<0?'Most szundítok':'Mit ettél?',meal<0?'Reggel hétkor felkelek. Napközben itt tudsz ételt rögzíteni.':'Bökj a gombra! Válaszd ki az étel képét, és mutasd meg, mennyit ettél. '+backfill],
  ['header .pin','lock','Szülői sarok','A szülő itt állíthat be PIN-t, napirendet és ételjóváhagyást.'],
  ['.meals','smile','Napszakok','A napkelte, a déli nap és a napnyugta jelzi az étkezéseket. A zöld mosoly rögzített ételt mutat.'],
  ['nav [data-go="book"]','book','Napló','Itt tudod visszanézni miket ettél, mennyi tápértéket vittél be és módosíthatod is az egyes tételeket.'],
  ['nav [data-go="hobbies"]','learn','Tanulás','Itt tudsz új tevékenységeket tanítani nekem, ehhez több napi elhivatott egészséges életmódra van szükség.'],
  ['.home .adventure','learn','Tanulás',course?'Most '+course.name+' van kiválasztva.':'Itt látod a tanulást és a haladást.'],
  ['nav [data-go="chest"]','chest','Kincsek várnak!','Minden egészséges étkezés után csillagokat kapsz, amiből tudsz nekem új dolgokat vásárolni.']
 ];
 tour.showModal();document.documentElement.classList.add('touring');showStep()
}
function showStep(){
 const [,pic,title,copy]=tourSteps[stepNo],end=stepNo===tourSteps.length-1;
 const coach=tour.querySelector('.coach');
 coach.innerHTML=`<div class="tourHead"><span class="stepIndex">${stepNo+1} / ${tourSteps.length}</span>
 <div class="dots" aria-hidden="true">${tourSteps.map((_,i)=>'<i class="'+(i<=stepNo?'on':'')+'"></i>').join('')}</div>
 ${sayBtn(title+'. '+copy)}
 <button type="button" data-tour="exit" aria-label="Bemutató kihagyása">${icon('cross',20)}</button></div>
 <div aria-live="polite"><h2 id="tourTitle">${icon(pic,32)}${esc(title)}</h2><p id="tourCopy">${esc(copy)}</p></div>
 <small id="tourVoice" role="status"></small>
 <div class="tourActions"><button type="button" data-tour="prev">${icon(stepNo?'back':'cross',21)}${stepNo?'Vissza':'Kihagyom'}</button>
 <button class="action gold" type="button" data-tour="next">${end?'Játsszunk!':'Tovább'}${icon(end?'check':'forward',23)}</button></div>`;
 coach.scrollTop=0;positionTour();
 coach.querySelector('[data-tour="next"]').focus({preventScroll:true})
}
function positionTour(){
 if(!tour.open)return;
 const target=$(tourSteps[stepNo][0]);
 if(!target){finishTour(false);return}
 const beam=tour.querySelector('.beam'),coach=tour.querySelector('.coach');
 const interactive=stepNo===0;
 beam.style.pointerEvents=interactive?'auto':'none';beam.tabIndex=interactive?0:-1;beam.setAttribute('aria-hidden',String(!interactive));
 const height=tour.clientHeight,width=tour.clientWidth;
 const place=(el,r)=>{for(const [k,v] of Object.entries(r))el.style[k]=Math.round(v)+'px'};
 let rect=target.getBoundingClientRect();
 const bottomLimit=$('nav').getBoundingClientRect().top;
 if(rect.top<4||(!target.closest('nav')&&rect.bottom>bottomLimit-3)){
  target.scrollIntoView({block:stepNo===0?'start':'center',behavior:'instant'});rect=target.getBoundingClientRect()
 }
 const pad=4,left=Math.max(4,rect.left-pad),right=Math.min(width-4,rect.right+pad);
 const top=Math.max(4,rect.top-pad),bottom=Math.min(height-4,rect.bottom+pad);
 place(beam,{left,top,width:right-left,height:bottom-top});
 const above=top>height-bottom;
 const room=above?top:height-bottom;
 const max=Math.min(height-24,Math.max(164,room-35));
 place(coach,{maxHeight:max});
 const h=coach.offsetHeight;
 let start=above?top-20-h:bottom+20;
 start=Math.min(height-h-12,Math.max(12,start));
 place(coach,{top:start});

}
function finishTour(completed=true){
 if(!tour.open)return;
 tour.close();document.documentElement.classList.remove('touring');window.speechSynthesis?.cancel();
 window.scrollTo(0,0);
 if(!completed)return;
 try{localStorage.setItem(ONBOARD,'seen')}catch{}
 if(firstTour){msg('Részletes kézikönyv','book',14500,true);scheduleInstallNotice(14800)}
 else{msg('Indulhat a tanulás!','star');scheduleInstallNotice(5300)}
}
tour.addEventListener('cancel',e=>{e.preventDefault();finishTour()});
tour.addEventListener('click',ev=>{
 if(ev.target.closest('.beam')&&stepNo===0){animate($('.scene canvas'),me(),state().awake,'',true,true);return}
 const a=ev.target.closest('[data-tour]')?.dataset.tour;
 if(!a)return;
 window.speechSynthesis?.cancel();
 if(a==='exit'||a==='prev'&&!stepNo||a==='next'&&stepNo===tourSteps.length-1)return finishTour();
 stepNo+=a==='next'?1:-1;showStep()
});
window.addEventListener('resize',positionTour);
document.fonts?.ready.then(positionTour);
