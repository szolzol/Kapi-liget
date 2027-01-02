const sourceUrls={
 ca:'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/nutrient-value-some-common-foods-2008.html',
 pick:'https://pick.hu/termek/pick-virsli-mubelben',
 mizo:'https://mizo.hu/hu/termek/mizo-felzsiros-turo-450-g',
 who:'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
 energy:'https://www.fao.org/4/y5686e/y5686e06.htm',
 protein:'https://doi.org/10.1186/s13023-017-0685-2',
 okos:'https://www.okostanyer.hu/okostanyer-gyermek-husok-halak-tojas-tej-es-tejtermekek/',
 'snack-chocolate':'https://bevasarlas.tesco.hu/shop/hu-HU/products/2005100889531',
 'snack-nutella':'https://www.nutella.com/hu/hu/termekek/nutella',
 'snack-rudi':'https://www.pottyos.hu/termek-turo-rudi-natur-51g.php',
 'snack-chips':'https://bevasarlas.tesco.hu/shop/hu-HU/products/209851104',
 'snack-cola':'https://www.coca-cola.com/hu/hu/brands/coca-cola',
 'snack-icecream':'https://bevasarlas.tesco.hu/shop/hu-HU/products/2005100569942',
 'snack-biscuit':'https://bevasarlas.tesco.hu/shop/en-HU/products/105015756',
 'snack-gummy':'https://bevasarlas.tesco.hu/shop/hu-HU/products/2005100937071',
 'snack-pretzel':'https://bevasarlas.tesco.hu/shop/hu-HU/products/220336185'
};
const link=(key,label)=>`<a href="${sourceUrls[key]}" rel="noreferrer noopener" target="_blank">${label}</a>`;
function provenance(f){
 if(f.src==='history')return 'A rögzítéskor használt értékek.';
 if(f.src==='water')return 'Ivóvíz, hozzáadott összetevő nélkül.';
 if(f.src==='family')return 'A család által megadott adat.';
 if(f.src==='example')return esc(f.example)+'. <a href="'+esc(f.url)+'" rel="noreferrer noopener" target="_blank">Példa forrása</a>'+(f.url2?' · <a href="'+esc(f.url2)+'" rel="noreferrer noopener" target="_blank">Másik összetevő</a>':'')+(f.sizeUrl?' · <a href="'+esc(f.sizeUrl)+'" rel="noreferrer noopener" target="_blank">Darabtömeg forrása</a>':'')+'. Más recept vagy termék eltérhet. Az adag közelítés, nem ajánlás.';
 if(f.src==='r')return 'Saját mintarecept 100 g kész ételhez. '+f.recipe.map(([id,n])=>esc(food(id).name)+' '+n+' g').join(', ')+'. Más recepttel az érték eltérhet. '+link('ca','Alapanyagok');
 if(f.src==='mizo')return link('mizo','Mizo rögös túró');
 if(f.src==='pick')return link('pick','PICK virsli')+'. Feldolgozott hús. A pontos tömeget a címkén nézd meg.';
 if(f.src.startsWith('snack-'))return link(f.src,'Példatermék tápértéke')+'. Más termék összetétele eltérhet. Az adag közelítés, nem ajánlás.';
 return link('ca','Health Canada · Nutrient Value of Some Common Foods')+' · '+fmt(f.ref[0])+' '+f.base+' / '+fmt(f.ref[1])+' kcal. Az adag és a darabsúly közelítés.'
}
const opts=(xs,v)=>xs.map(([key,name])=>`<option value="${esc(key)}" ${key===v?'selected':''}>${esc(name)}</option>`).join('');
function menuPage(){
 $('#screen').innerHTML=`<section class="pad">
 <div class="row"><h1 class="grow">${editId?'Javítás':meals[entryMeal]?.name||'Ételek'}</h1>${sayBtn('Válassz egy képet, majd mutasd meg, mennyit ettél.')}</div>
 ${editId||entryMeal<0?'':rewardNote(rewardInfo(me(),day,entryMeal))}
 <input id="query" type="search" autocomplete="off" placeholder="Keresés az ételek között" aria-label="Ételkeresés" value="${esc(query)}">
 <div class="cols"><select id="group" aria-label="Ételcsoport vagy egészségesség">${opts([['','Minden étel'],['@healthy','Egészséges'],['@other','Nem egészséges'],...categories.map(g=>[g,g]),['Saját','Saját ételek']],group)}</select>
 <select id="sort" aria-label="Rendezés">${opts([['az','Betűrend'],['recent','Utoljára ettem'],['gyakori','Népszerűség']],sort)}</select></div>
 <div id="foods"></div>${btn('pantry',icon('lock',22)+'Ételtár kezelése','action lav')}${back(editId?'book':'home','Vissza')}</section>`;
 $('#query').oninput=e=>{query=e.target.value;pageLimit=18;refreshGrid()};
 $('#group').onchange=e=>{group=e.target.value;pageLimit=18;refreshGrid()};
 $('#sort').onchange=e=>{sort=e.target.value;pageLimit=18;refreshGrid()};
 refreshGrid()
}
function refreshGrid(){
 const target=slot(editId),targetDay=target?.day||entryDay,targetMeal=target?.meal??entryMeal;
 const used=new Map();
 for(const e of me().entries)if(e.day===targetDay&&e.meal===targetMeal&&e.id!==editId&&!used.has(e.food))used.set(e.food,e);
 const list=selectFoods(data,query,group,sort,me());
 $('#foods').innerHTML=`<div class="stack"><div class="grid">${list.slice(0,pageLimit).map(f=>{
  const entry=used.get(f.id),health=eligible(f);
  return btn(entry?'review:'+entry.id:'food:'+f.id,(health?'<span class="foodBadge" aria-hidden="true">'+icon('smile',22)+'</span>':'')+'<span class="icon">'+img(artCode(f),45)+'</span><span>'+tileName(f.name)+'</span>'+(entry?'<small class="foodLogged">Már a naplóban</small>':''),'tile foodTile'+(health?' rewardFood':'')+(f.name.length>11?' smallTile':''),aria(f.name+' · '+(health?'egészséges':'nem egészséges')+(entry?' · Már a naplóban, megtekintés':'')))
 }).join('')}</div>
 ${!list.length?'<p class="center">Nincs találat. Próbálj másik szót!</p>':''}
 ${list.length>pageLimit?btn('more','Több étel · '+pageLimit+' / '+list.length):sub(list.length+' találat')}</div>`
}
const parseNum=v=>Number(String(v).trim().replace(',','.'));
function portion(id,forEdit='',amountOnly=false,draft=null){
 const old=slot(forEdit),f=amountOnly&&old?recorded(old):food(id),targetDay=old?.day||entryDay,targetMeal=old?.meal??entryMeal;if(!f||(!old&&targetMeal<0))return;
 if(reading)speak(f.name,true);
 const same=old?.food===id&&old.amount!=null;
 let mode=draft?.mode||(same?old.mode:'count');
 const value=draft?.value??(same?old.amount:1);
 pop(heading(f.name)+img(artCode(f),63)+`<div class="pair">${btn('mode:count',esc(f.unit),'')}${btn('mode:base',f.base,'')}</div>
 <form id="quantity"><div class="number">${btn('less','','action',aria('Kevesebb'))}<input inputmode="decimal" type="text" aria-label="Mennyiség" maxlength="8" value="${esc(draft?value:fmt(value,3).replaceAll(' ',''))}">${btn('plus','','action',aria('Több'))}</div>
 <div class="soft" id="portionTotal" aria-live="polite"></div>
 ${sub('1 '+esc(f.unit)+' ≈ '+fmt(f.size)+' '+f.base+' · '+fmt(f.k)+' kcal / 100 '+f.base)}
 ${old?'':eligible(f)?rewardNote(rewardInfo(me(),targetDay,targetMeal)):sub('Ezt beírhatod a naplóba. Ezért nem jár csillag.')}
 <details><summary>Honnan tudjuk?</summary>${sub(provenance(f))}</details>
 ${okButton(data.requireApproval===false?'Tényleg megettem!':forEdit?'Javítom':f.base==='ml'?'Ezt ittam!':'Ezt ettem!')}</form>`+
 (food(id)?btn('portionCatalog',icon('lock',22)+'Étel szerkesztése','action lav'):'')+back('close','Vissza'));
 const form=$('#quantity'),input=form.querySelector('input');
 const editButton=inside.querySelector('[data-go="portionCatalog"]');
 if(editButton)editButton.onclick=()=>{
  const saved={mode,value:input.value};
  gate('Az étel meghatározásának módosításához szülői PIN szükséges.','Szerkesztés',()=>{
   adultUntil=Date.now()+120000;
   customDialog(id,()=>portion(id,forEdit,amountOnly,saved))
  })
 };
 const update=()=>{
  const entry={mode,amount:parseNum(input.value)},a=qty(entry,f);
  const valid=Number.isFinite(a)&&a>0&&a<=10000&&/^\d{1,5}([.,]\d{1,3})?$/.test(input.value.trim());
  form.querySelector('[type=submit]').disabled=!valid;
  $('#portionTotal').innerHTML=valid?`<h3>${fmt(a,2)} ${f.base} · ≈ ${fmt(kcal(entry,f),1)} kcal</h3>`:'Adj meg pozitív mennyiséget!';
  for(const b of inside.querySelectorAll('.pair button'))b.setAttribute('aria-pressed',String(b.dataset.go==='mode:'+mode));
  return valid
 };
 const controls=['less','plus','mode:base','mode:count'];
 for(const key of controls)inside.querySelector('[data-go="'+key+'"]').onclick=()=>{
  const x=parseNum(input.value)||0;
  let v=x;
  if(key.startsWith('mode:')){
   const after=key.slice(5);
   if(mode!==after)v=after==='base'?x*f.size:x/f.size;
   mode=after;
  }else{
   const step=mode==='count'?(f.unit==='db'?1:.5):10;
   v=key==='plus'?x+step:Math.max(mode==='count'?.5:1,x-step)
  }
  input.value=String(+v.toFixed(3)).replace('.',',');update()
 };
 input.oninput=update;update();
 form.onsubmit=ev=>{
  ev.preventDefault();if(!update()||refreshDay())return;
  if(hasMealFood(me(),f.id,targetDay,targetMeal,forEdit)){warn('Ebben az étkezésben ezt az ételt már felvitted.');return}
  const entry={food:f.id,mode,amount:parseNum(input.value),snapshot:amountOnly&&old?.snapshot?old.snapshot:snapshot(f),noReward:amountOnly?old.noReward:!eligible(f),approved:false,createdAt:old?.createdAt??Date.now()};
  const key=forEdit||uid();
  const finish=()=>{
   const grant=mealGrant,autoApproved=data.requireApproval===false||!forEdit&&validMealGrant(grant)&&grant.day===targetDay&&grant.meal===targetMeal;
   if(!save(p=>{
    if(forEdit){if(!revise(p,key,entry))return false}
    else p.entries.unshift({...entry,id:key,day:targetDay,meal:targetMeal});
    return !autoApproved||approve(p,key,day,{day,meal})
   }))return;
   viewDay=slot(key).day;editId='';move('book',false);
   if(autoApproved){
    mealGrant=validMealGrant(grant)?grant:{who:data.who,day:targetDay,meal:targetMeal,until:Date.now()+120000};
    mealSaved()
   }else review(slot(key))
  };
  if(old?.approved&&data.requireApproval)gate('A javított tétel ismét jóváhagyásra vár.','Javítom',finish);else finish()
 }
}
function amountText(e){
 const f=recorded(e);if(!f||e.amount==null)return 'Korábbi tétel, adag nélkül';
 return (e.mode==='count'?fmt(e.amount,3)+' '+esc(f.unit)+' · ':'')+fmt(qty(e,f),2)+' '+f.base+' · ≈ '+fmt(kcal(e,f))+' kcal'
}
function journal(){
 const rows=me().entries.filter(e=>e.day===viewDay),s=summary(rows,food),pending=rows.filter(e=>!e.approved);
 $('#screen').innerHTML=`<section class="pad"><div class="row"><h1 class="grow">Naplóm</h1>${sayBtn('Itt látod, mit ettél. Bökj egy képre, ha javítani szeretnél!')}</div>
 <div class="row diaryDate">${btn('prev','','action',aria('Előző nap'))}<div class="diaryDateValue"><input type="date" id="day" aria-label="Napló dátuma" aria-describedby="weekday" max="${day}" value="${viewDay}"><span id="weekday">${weekdayName(viewDay)}</span></div>${btn('next','','action',aria('Következő nap')+(viewDay>=day?' disabled':''))}</div>
 <div class="kcal"><div class="kcalHead"><span>${rows.length} tétel</span><strong>${s.n?'≈ '+fmt(s.kcal,1)+' kcal':'Nincs összegzett adat'}</strong></div>
 ${s.n?`<div class="kcalSplit"><span class="healthy">${icon('smile',16)}Egészséges · ≈ ${fmt(s.healthy,1)} kcal</span><span>Nem egészséges · ≈ ${fmt(s.other,1)} kcal</span></div>`:''}
 ${s.n&&(s.missing||pending.length)?sub('Részösszeg.'):''}${s.missing?sub(s.missing+' régi tétel adag nélkül.'):''}${pending.length?sub(pending.length+' jóváhagyásra vár.'):''}</div>
 ${viewDay===day?'':btn('book','Vissza a mai naphoz','action gold')}
 <div class="list">${rows.map(e=>{
 const f=recorded(e);
 return btn('review:'+e.id,img(artCode(f),37)+`<span class="grow"><strong>${esc(f?.name||'Régi bejegyzés')}</strong><small>${meals[e.meal]?.name||'Korábbi tétel'} · ${amountText(e)}</small><small>${e.noReward?'':'<span class="healthyMark">'+icon('smile',14)+'Egészséges</span> · '}${e.approved?'Jóváhagyva':'Várakozik'}</small></span>`+icon(e.approved?'pencil':'lock',24),'frame'+(e.noReward?'':' rewardFood'))
 }).join('')||'<div class="center">Erre a napra még nincs bejegyzés.</div>'}</div>
 ${btn('journalGuide',icon('bulb',23)+'Ezt érdemes tudnod','action lav')}${btn('pantry',icon('lock',23)+'Ételtár szerkesztése','action green')}</section>`;
 $('#day').onchange=e=>{if(e.target.value&&e.target.value<=day){viewDay=e.target.value;journal()}}
}
function showChildInfo(){
 const text='A különböző egészséges ételekben olyan tápanyagok vannak, amelyek segítenek növekedni, mozogni és játszani. Kóstoljunk minden nap többféle finomságot együtt!';
 pop(heading('Ezt érdemes tudnod')+`<div class="row"><p class="grow">${esc(text)}</p>${sayBtn(text)}</div>`+back('close','Bezárás'))
}
function review(e){
 if(!e)return;const f=recorded(e);
 pop(heading(f?.name||'Korábbi tétel')+img(artCode(f),52)+`<p>${esc(me().name)} · ${dateName(e.day)} · ${meals[e.meal]?.name||'Korábbi tétel'}</p><p>${amountText(e)}</p>`+
 (e.approved?sub('Jóváhagyva'):btn('approve:'+e.id,icon('lock',24)+'Szülői jóváhagyás','action green'))+
 (f?btn('adjust:'+e.id,'Mennyiség javítása'):'')+btn('edit:'+e.id,'Másik ételt választok')+btn('remove:'+e.id,'Törlés','action pink')+back('close','Vissza'))
}
function validMealGrant(g){
 return !!g&&g.who===data.who&&g.until>Date.now()&&day===today()&&meal>=0&&g.meal>=0&&g.day<=day
}
function mealSaved(){
 pop(heading('Bekerült a naplóba!')+sub('Ugyanahhoz az étkezéshez még hozzáadhatsz valamit.')+
 btn('moreFood','Még valamit ettem','action green')+back('close','Kész'))
}
function approveOne(e){
 if(!e||e.approved)return;
 const s=state(),f=recorded(e),windowName=meals[e.meal]?.name||'Korábbi tétel',reward=rewardInfo(me(),e.day,e.meal),gains=!e.noReward&&reward.remaining>0;
 gate(esc(me().name)+' · '+esc(f?.name||'Régi étel')+' · '+e.day+' · '+windowName+'<br>'+amountText(e)+'<br>'+ (gains?'Jutalom · 1 csillag':e.noReward?'Csak a naplóba kerül.':'Erre az étkezésre már nem jár több csillag.')+'<br>Ugyanebben a folyamatban további ételek külön PIN nélkül is jóváhagyhatók.','Jóváhagyom',()=>{
  if(!save(p=>approve(p,e.id,day,{day,meal})))return;
  viewDay=e.day;move('book',false);mealGrant={who:data.who,day:e.day,meal:e.meal,until:Date.now()+120000};const a=state(),delta=a.stars-s.stars;
  pop(heading(delta>0?'Megvan a jutalom!':'Bekerült a naplóba!')+icon(delta>0?'star':'book',68)+
  (delta>0?`<h3>+${delta} csillag</h3>`:reward.earned?rewardNote(reward):'')+
  (a.learned.length>s.learned.length?'<h3>Megtanultam! '+hobbies[me().activity].name+'</h3>':'')+
  (gains&&e.day===day&&e.meal===meal&&a.awake?`<p>${esc(me().pet)} most vidám!<br>${a.streak} egymást követő egészséges nap</p>`:'<p>Köszönöm, hogy megmutattad!</p>')+
  btn('moreFood','Még valamit ettem','action green')+back('close','Kész'))
 })
}
function showReference(title='Egészségügyi útmutató',showSources=false){
 const p=me(),s=summary(p.entries.filter(e=>e.day===viewDay),food);
 let age=ageAt(p,viewDay),ref=reference(age);
 pop(heading(title)+`<p>${esc(p.name)} · ${dateName(viewDay)}</p>
 <div class="soft left"><h3>A naplózott adagok becslése</h3>
 ${s.n?`<div>${fmt(s.kcal)} kcal · ${fmt(s.fv)} g zöldség és gyümölcs együtt${s.fvMissing?' (részadat; '+s.fvMissing+' tétel aránya ismeretlen)':''}</div><div>Fehérje · ${fmt(s.pr)} g ${s.trace?'(részadat)':''}</div>`:'Még nincs ismert, jóváhagyott adag.'}
 ${sub('A számok csak az ismert, jóváhagyott adagokra vonatkoznak. Egy hiányos naplóból nem állapítható meg a teljes napi bevitel. A nyomnyi vagy ismeretlen fehérje nincs összeadva. A kevert ételekben csak az ismert növényi arány szerepel.')}</div>
 ${ref?`<h3>${age} éves kor ${p.birthday?'':'(becslés)'}</h3>
 ${!p.birthday?sub('Csak születési év van megadva. A betöltött kor év közben egy évvel eltérhet.') :''}
 <div class="soft left"><b>WHO · zöldség és gyümölcs</b><span>Együtt legalább ${ref.fv} g naponta.</span>
 ${ref.protein?`<b>WHO/FAO/UNU · fehérje</b><span>${fmt(ref.protein,2)} g / testtömegkilogramm naponta. Életkorból önmagában nem következik személyes grammérték.</span>`:sub('A fehérjetáblázat itt 2–10 éves korra érhető el.')}
 <b>FAO/WHO/UNU · energia</b>
 <span>Korosztályos átlag lányoknál ${fmt(ref.girls,0)}, fiúknál ${fmt(ref.boys,0)} kcal/nap.</span>
 ${sub('2004-es népességi becslés. Az egyéni igény függ a növekedéstől, a testmérettől és a mozgástól is. Nincs külön „egészséges kcal” keret vagy teljesítendő játékcél.')}</div>`:sub(p.year?'Ehhez a korhoz nincs elérhető korcsoportos adat.':'A korosztályos adatokhoz add meg a születési évet a profilban.')}
 ${showSources?`<details><summary>Források és módszer</summary><div class="stack left">${link('who','WHO · Healthy diet')}${link('energy','FAO/WHO/UNU · 4.2 és 4.3 táblázat')}${link('protein','WHO/FAO/UNU 2007 · összefoglaló, 3. táblázat')}${link('ca','Health Canada · Tápanyagtáblázat')}${link('okos','MDOSZ · OKOSTÁNYÉR 4–17 éveseknek')}
 ${sub('A becsült zöldség-gyümölcs tömeg az önálló nem keményítős zöldségeket és gyümölcsöket, valamint a házi receptekben szereplő ilyen összetevőket tartalmazza. A darabsúly és az adag közelítés. A címke vagy a saját recept pontosabb lehet.')}</div></details>`:''}`+back('close','Bezárás'))
}
