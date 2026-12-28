// A bemutató helyi beállítás. Nem része a családi játékállásnak.
const ONBOARD='kapiliget.guide.v4',tour=$('#tour'),toast=$('#toast');
let stepNo=0,tourSteps=[],firstTour=false;
function dismissNotice(){
 clearTimeout(toastTimer);toast.replaceChildren()
}
function msg(message,pic='check',ms=4800,help=false){
 dismissNotice();
 toast.innerHTML=icon(pic,32)+(help?
 '<button type="button" class="openGuide"><span><strong>Hogyan működik?</strong><small>'+esc(message)+'</small></span>'+icon('forward',22)+'</button>':
 '<span class="grow">'+esc(message)+'</span>')+
 '<button type="button" class="dismiss" aria-label="Értesítés bezárása">'+icon('cross',20)+'</button>';
 toast.querySelector('.dismiss').onclick=dismissNotice;
 if(help)toast.querySelector('.openGuide').onclick=()=>{dismissNotice();howItWorks()};
 toastTimer=setTimeout(dismissNotice,ms)
}
function howItWorks(){
 const parent=modal.open&&adultUntil>Date.now();
 const sections=[
  ['lock','Egy felnőtt kezdi','A Szülői sarokban állítsatok be 4–6 jegyű PIN-t. A jóváhagyás alapból PIN-es, és itt lehet kikapcsolni vagy visszakapcsolni. Ugyanitt található az app kétszeres megerősítést kérő törlése.'],
  ['home','Főképernyő','A rövidebb főképernyőn együtt látszik az étkezés, a napi tanulás és a sorozat. Az alsó menüből eléred a naplót, a kincseket és a Tanulást.'],
  ['profiles','Profil és Kapi','Új játékban az alapnév „Én”, Kapi neve pedig „Kapi”. A profilban csak a születési évet kell kiválasztani; a jeled neve „Jelem”. A főképernyő ceruzájával Kapi nevét és bundáját is szerkesztheted.'],
  ['basket','Étel rögzítése','Reggel 7-től 11-ig a reggelit, 11-től 16-ig az ebédet, 16-tól 21-ig a vacsorát rögzítheted. Még aznap a korábbi étkezési sávra koppintva oda is felvihetsz ételt. Ugyanazt az ételt ugyanahhoz az étkezéshez csak egyszer lehet hozzáadni.'],
  ['smile','Mit jelentenek a jelzések?','A zöld mosoly azt jelzi, hogy az étkezéshez már rögzítettél valamit; a csillag csak jóváhagyás után jár. A sárga sávban még rögzíthetsz ételt, a szürke óra későbbi étkezést jelez. Este 9 és reggel 7 között Kapi alszik.'],
  ['star','Mikor jár csillag?','Egy új játékos 10 csillaggal indul. Minden étkezésben legfeljebb 3 különböző, jutalmazható étel adhat 1-1 csillagot. Így naponta legfeljebb 9 csillag szerezhető; az adag mennyisége nem változtat a jutalmon.'],
  ['learn','Hogyan tanul Kapi?','A Tanulás fülön válassz egy mozdulatot: a haladás 0-ról indul. Egy jóváhagyott, jutalmazható étel egy egymást követő egészséges napot ad. A szükséges napok száma a tevékenység kártyáján látszik; ha kimarad egy nap, újrakezdheted vagy válthatsz.'],
  ['chest','Hogyan válasszak bundát?','A palettával azonnal választhatsz bundaszínt, a ceruzával pedig Kapi nevét és bundáját is szerkesztheted. A Kincsekben próbáld fel a ruhákat, és válassz kedvencet mind a hat kategóriából!'],
  ['sound','Olvasd fel nekem!','A hangszóró elmeséli, hogy van Kapi. Ha rajta tartod az ujjad egy gombon, hallhatod a nevét is. Ehhez a készüléken magyar beszédhang kell.'],
  ['book','Szülőknek','Az Ételtárban állítható be, mely ételek adhatnak jutalmat. A napló a böngészőben marad; telefonváltás előtt készítsetek biztonsági mentést. Az app alaphelyzetbe állítása a profilokat, naplót és PIN-t is törli.']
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
  ['.scene','heart','Szia, '+p.pet+' vagyok!','A rövidebb főképernyőn együtt találod az étkezést és a tanulást. Simogass meg egy koppintással!'],
  ['header .name',p.icon,'Ki játszik?','Most '+p.name+' játszik. A jeledre bökve válthatsz profilt.'],
  ['.home .row','palette','Válassz bundát!','A palettán válassz színt, a ceruzával Kapi nevét és bundáját is szerkesztheted. A hangszóró elmeséli, hogy vagyok.'],
  ['.feed',meal<0?'moon':'basket',meal<0?'Most szundítok':'Mit ettél?',meal<0?'Reggel hétkor felkelek. Napközben itt tudsz ételt rögzíteni.':'Bökj a gombra! Válaszd ki az étel képét, és mutasd meg, mennyit ettél. '+backfill],
  ['header .pin','lock','Most jön a szülő','A szülő itt állíthat be PIN-t és kapcsolhatja ki vagy be a jóváhagyást. Ha a PIN-es jóváhagyás ki van kapcsolva, a gomb felirata „Tényleg megettem!”. Az app törléséhez két külön megerősítés kell.'],
  ['.meals','smile','Három étkezés','A zöld mosoly jelzi, hogy valami már rögzítve van. A sárga sávban ételt adhatsz hozzá; még aznap a korábbi étkezés is megnyitható.'],
  ['nav [data-go="book"]','book','Az én naplóm','Itt látod, mit ettél. Ha valamit másképp írtál be, egy felnőttel kijavíthatod.'],
  ['nav [data-go="hobbies"]','learn','Mit tanuljak?','A Tanulás fülön nézd meg a mozdulatokat, és válassz egyet. A haladás 0-ról indul; a kártyán látod, hány egymást követő egészséges nap kell.'],
  ['.home .adventure','learn','Mai tanulás',course?'Most '+course.name+' van kiválasztva; '+(course.need/3)+' egymást követő egészséges nap kell hozzá.':'Itt láthatod a kiválasztott tanulást és a haladást. Még nem választottál tanulást.'],
  ['nav [data-go="chest"]','chest','Kincsek várnak!','Itt választhatsz ruhát, sapkát és kiskedvencet. Egy étkezésben legfeljebb három különböző jutalmazható étel ad csillagot.']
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
 if(firstTour)msg('Étkezés, tanulás és kincsek egy helyen.','book',14500,true);
 else msg('Indulhat a tanulás!','star')
}
tour.addEventListener('cancel',e=>{e.preventDefault();finishTour()});
tour.addEventListener('click',ev=>{
 const a=ev.target.closest('[data-tour]')?.dataset.tour;
 if(!a)return;
 window.speechSynthesis?.cancel();
 if(a==='exit'||a==='prev'&&!stepNo||a==='next'&&stepNo===tourSteps.length-1)return finishTour();
 stepNo+=a==='next'?1:-1;showStep()
});
window.addEventListener('resize',positionTour);
document.fonts?.ready.then(positionTour);
