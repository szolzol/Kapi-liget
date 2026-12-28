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
  ['lock','Egy felnőtt kezdi','A lakatnál állítsatok be egy 4–6 jegyű szülői PIN-t. Itt vehettek fel új profilt is. A bal felső ovis jellel válasszátok ki, ki játszik.'],
  ['basket','Mit ettél?','Reggel 7-től 11-ig a reggelit, 11-től 16-ig az ebédet, 16-tól 21-ig a vacsorát írhatod be. Válassz ételt és mennyiséget, majd mutasd meg egy szülőnek! A naplóban később javíthatjátok is.'],
  ['smile','Mit jelentenek az arcok?','A zöld mosoly azt jelzi, hogy van jóváhagyott kalandétel. A piros arc azt, hogy még nincs. A szürke óra egy későbbi étkezést jelez. Este kilenctől reggel hétig Kapi alszik.'],
  ['star','Mikor jár csillag?','Egy új játékos 10 csillaggal indul. A szülő által jóváhagyott első kalandétel reggel, délben és este is 3 csillagot érhet. A szürke csillag azt jelenti, hogy az étkezésért már járt jutalom. További ételeket is beírhatsz.'],
  ['bolt','Hogyan tanul Kapi?','A Tanulás fülön nézz meg egy bemutatót, majd válaszd az „Ezt tanulom!” gombot. Minden egymást követő napon egy jóváhagyott kalandétel 3 energiát ér. A gitározás 9 energia, vagyis három ilyen nap. A mai nap már beleszámíthat.'],
  ['learn','Mi lesz, ha kimarad egy nap?','A Mai kaland mutatja, hol tartasz. Egy teljes nap kihagyása után újrakezdheted, vagy másik kalandot választhatsz. Amit Kapi már tud, azt megőrzi. A Már tudom részből válaszd ki, mit mutasson étkezés után.'],
  ['chest','Hogyan öltöztethetem fel?','A palettával válassz bundát. A Kincsekben próbáld fel a ruhákat, és válassz egy-egy kedvencet mind a hat kategóriából! A Tavacska kezdettől a tiéd.'],
  ['sound','Olvasd fel nekem!','A hangszóró elmeséli, hogy van Kapi. Ha rajta tartod az ujjad egy gombon, hallhatod a nevét is. Ehhez a készüléken magyar beszédhang kell.'],
  ['book','Szülőknek','Az Ételtárban állítható be, mely ételek adhatnak jutalmat. Az adag és a becsült kalória nem befolyásolja a jutalmat. A napló a böngészőben marad. Telefonváltás előtt készítsetek biztonsági mentést a Szülői sarokban.']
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
 const p=me();
 tourSteps=[
  ['.scene','heart','Szia, '+p.pet+' vagyok!','Simogass meg egy koppintással! Megmutatom, hogyan tudunk együtt játszani.'],
  ['header .name',p.icon,'Ki játszik?','Most '+p.name+' játszik. A saját ovis jeledre bökve átválthatsz a kapibarádra.'],
  ['.home .row','palette','Válassz bundát!','A palettán válassz színt, a ceruzával adj új nevet. A hangszóró elmeséli, hogy vagyok.'],
  ['.feed',meal<0?'moon':'basket',meal<0?'Most szundítok':'Mit ettél?',meal<0?'Reggel hétkor felkelek. Itt tudod majd kiválasztani, mit reggeliztél.':'Bökj a sárga gombra! Válaszd ki az étel képét, és mutasd meg, mennyit ettél.'],
  ['header .pin','lock','Most jön a szülő','Kérj meg egy felnőttet, hogy a titkos számaival hagyja jóvá az étkezést. A szülő itt állíthatja be a PIN-t.'],
  ['.meals','smile','Három étkezés','A zöld mosoly azt jelenti, hogy megvan az étkezés. A piros arc még vár. A szürke óra későbbi étkezést mutat.'],
  ['nav [data-go="book"]','book','Az én naplóm','Itt látod, mit ettél. Ha valamit másképp írtál be, egy felnőttel kijavíthatod.'],
  ['nav [data-go="hobbies"]','learn','Mit tanuljak?','Nézd meg a mozdulatokat, és válassz egy kalandot! Minden kalandnap 3 energiát ér.'],
  ['.home .adventure','bolt','Mai kaland','Itt láthatod, hogy haladok. Például három egymást követő kalandnap alatt megtanulok gitározni.'],
  ['nav [data-go="chest"]','chest','Kincsek várnak!','Minden étkezésért egyszer kaphatsz 3 csillagot. Itt választhatsz ruhát, sapkát, sőt egy kiskedvencet is!']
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
 else msg('Indulhat a kaland!','star')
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
