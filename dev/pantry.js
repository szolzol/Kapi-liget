// A törlés visszavonható. A napló rögzítéskori adatai ettől függetlenek.
let pantryQuery='',pantryFilter='all',pantryHealth='all';
function pantry(reset=false,focusId=''){
 if(reset){pantryQuery='';pantryFilter='all';pantryHealth='all'}
 if(focusId){
  const f=food(focusId);
  if(f&&!norm(f.name+' '+f.group+' '+(aliases[f.id]||'')).includes(norm(pantryQuery)))pantryQuery='';
  if(f&&((pantryHealth==='healthy'&&!eligible(f))||(pantryHealth==='other'&&eligible(f))))pantryHealth='all';
  if(f&&((pantryFilter==='hidden')!==data.hidden.includes(f.id)||(pantryFilter==='factory'&&!foodById[f.id])||(pantryFilter==='own'&&f.src!=='family')))pantryFilter=data.hidden.includes(f.id)?'hidden':'all';
 }
 pop(heading('Ételtár')+btn('custom','Új étel','action green')+
 `<input id="pantryQuery" type="search" aria-label="Keresés az ételtárban" placeholder="Keresés név vagy csoport szerint" value="${esc(pantryQuery)}">
 <select aria-label="Ételek szűrése" id="pantryFilter">${opts([['all','Minden aktív étel'],['factory','Gyári ételek'],['own','Saját és módosított ételek'],['hidden','Törölt ételek']],pantryFilter)}</select>
 <select aria-label="Egészségesség szerinti szűrés" id="pantryHealth">${opts([['all','Minden besorolás'],['healthy','Egészséges'],['other','Nem egészséges']],pantryHealth)}</select><div id="pantryRows"></div>`+
 back('close','Bezárás'));
 $('#pantryQuery').oninput=e=>{pantryQuery=e.target.value;rows()};
 $('#pantryFilter').onchange=e=>{pantryFilter=e.target.value;rows()};
 $('#pantryHealth').onchange=e=>{pantryHealth=e.target.value;rows()};
 function rows(){
  const list=catalog(data).filter(f=>(pantryFilter==='hidden')===data.hidden.includes(f.id)&&
   (pantryFilter!=='factory'||!!foodById[f.id])&&(pantryFilter!=='own'||f.src==='family')&&
   (pantryHealth==='all'||eligible(f)===(pantryHealth==='healthy'))&&
   norm(f.name+' '+f.group+' '+(aliases[f.id]||'')).includes(norm(pantryQuery)))
   .sort((a,b)=>a.name.localeCompare(b.name,'hu'));
  $('#pantryRows').innerHTML=sub(list.length+' találat')+'<div class="list">'+list.map(f=>btn('custom:'+f.id,img(artCode(f),34)+
   '<span class="grow">'+esc(f.name)+'<small>'+fmt(f.k,2)+' kcal / 100 '+f.base+' · '+(f.src==='family'?(foodById[f.id]?'Módosított':'Saját'):'Gyári')+'</small></span>'+icon('pencil',21),'frame'+(eligible(f)?' rewardFood':''))).join('')+'</div>';
 }
 rows();
 if(focusId){
  const row=inside.querySelector('[data-go="custom:'+focusId+'"]');
  if(row){const r=row.getBoundingClientRect(),m=modal.getBoundingClientRect();modal.scrollTop+=r.top-m.top-modal.clientHeight/2+r.height/2}
 }
}
function hideFood(id){
 const f=food(id);
 pop(heading('Törlöd az ételt?')+img(artCode(f),62)+'<p>'+esc(f.name)+'</p>'+
 sub('Minden profil étellistájáról eltűnik. A korábbi naplóbejegyzések megmaradnak. Később a Törölt ételek közül visszaállíthatod.')+
 btn('stockFlip:'+id,'Törlés az ételtárból','action pink')+back('custom:'+id))
}
function customDialog(id,returnToPortion=null){
 const fresh=!id,f=fresh?{name:'',base:'g',k:'',pr:null,size:100,group:'Készételek',unit:'adag',ico:'c1185',src:'family',reward:true}:food(id);
 const hidden=data.hidden.includes(id);
 const val=key=>' value="'+esc(f[key])+'"';
 const select=(key,xs)=>'<select name="'+key+'">'+opts(xs.map(v=>[v,v]),f[key])+'</select>';
 const ico=artCode(f),palette=[foodById[ico],...FOODS.filter(x=>x.id!==ico)];
 pop(heading(fresh?'Új étel':'Étel szerkesztése')+
 (hidden?btn('stockFlip:'+id,'Visszaállítás az ételtárba','action gold'):'')+
 `<form id="customForm">
 ${label('Étel neve','<input required name="title" maxlength="40"'+val('name')+'>')}
 <div class="cols">${label('Alapegység',select('base',['g','ml']))}${label('kcal / 100 g vagy ml','<input required name="k" type="number" inputmode="decimal" step="0.01" min="0" max="1000"'+val('k')+'>')}</div>
 ${label('Fehérje g / 100 g vagy ml (opcionális)','<input name="pr" type="number" inputmode="decimal" step="0.01" min="0" max="100"'+val('pr')+'>')}
 <div class="cols">${label('Egység',select('unit',['adag','db','szelet','pohár','kanál','szem','tojás']))}${label('Egység g vagy ml','<input required type="number" inputmode="decimal" name="size" step="0.1" min="0.1" max="5000"'+val('size')+'>')}</div>
 ${label('Ételcsoport',select('group',categories))}
 <label class="check"><input type="checkbox" name="reward" ${eligible(f)?'checked':''}>Egészséges · tanulási napot és csillagot adhat</label>
 ${sub('Ez a család által módosítható játékbeállítás, nem orvosi besorolás.')}
 <h3>Ételikon</h3><div class="signs iconpicker">${palette.map(x=>radio('ico',x.id,img(x.id,38),x.id===ico,x.name)).join('')}</div>
 <p class="error" role="alert"></p>${okButton(fresh?'Jóváhagyom és mentem':'Módosítások mentése')}</form>`+
 (!fresh&&!hidden&&!returnToPortion?btn('hideFood:'+id,'Étel törlése','action pink'):'')+back(returnToPortion?'portionBack':'foodsBack',returnToPortion?'Vissza az adaghoz':'Vissza az ételtárhoz'));
 const form=$('#customForm');
 if(returnToPortion)inside.querySelector('[data-go="portionBack"]').onclick=returnToPortion;
 form.onsubmit=ev=>{
  ev.preventDefault();if(Date.now()>=adultUntil)return exitModal();
  const v=Object.fromEntries(new FormData(form)),name=v.title.trim();
  if(!name||catalog(data).some(x=>x.id!==id&&norm(x.name)===norm(name))){
   form.querySelector('.error').textContent='Írj be egyedi nevet! A törölt ételek neveit is ellenőrizd.';return
  }
  const fv=v.base!==f.base||v.group!==f.group||fresh?(v.base==='g'&&['Zöldség','Gyümölcs'].includes(v.group)?1:0):f.fv;
  const item={id:id||'u'+uid(),name,ico:v.ico,group:v.group,unit:v.unit,size:+v.size,base:v.base,k:+v.k,pr:v.pr===''?null:+v.pr,src:'family',reward:!!v.reward,fv};
  if(save((p,d)=>editFood(d,item))){
   draw();
   if(returnToPortion)returnToPortion();
   else pantry(false,item.id);
   modalNotice('Az ételt elmentettük.');
  }
 }
}
