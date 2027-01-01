// 32×32 pixel, színes árnyékok és olvasható körvonal. Minden azonosítóhoz külön kép tartozik.
const plateCache=new Map();
const artCode=f=>!f?'book':f.src==='family'||f.src==='history'?f.ico:f.id;
function img(id,n=36){
 if(!Object.hasOwn(foodById,id))return icon('book',n);
 if(!plateCache.has(id)){
  const cv=document.createElement('canvas');cv.width=cv.height=32;
  foodArt(cv.getContext('2d'),id);plateCache.set(id,cv.toDataURL())
 }
 return '<img class="plate" width="'+n+'" height="'+n+'" alt="" src="'+plateCache.get(id)+'">'
}
function foodArt(ctx,id){
 const g=pixel(ctx),{oval:o,block:k,box:b,poly:q,line:l}=g;
 const lime='#aadd49',leaf='#44b947',forest='#237349',egg='#ffcc40',sand='#ffe397',cream='#fff0c8',peach='#ff936a',red='#ff4747',wine='#ae2c50',pink='#ff86ad',brown='#ba6436',tan='#da914b',milk='#fffdf1',white='#ffffff',violet='#9967ce',plum='#693273',ice='#9be2fa',sky='#349bda',navy='#3e448d',mint='#78ddb8',shade='#e3ba94';
 const n=Number(id.slice(1)),one=(...ns)=>ns.includes(n);
 function pearl(x,y,s,r,f,z,shine=true){o(x,y,s,r,z,1);o(x-1,y-1,s-2,r-2,f);if(shine)b(x-Math.floor(s*.58),y-Math.floor(r*.6),Math.max(1,Math.floor(s*.43)),Math.max(1,Math.floor(r*.26)),white)}
 function stem(x=16,y=7){l(x,y,x+1,y-5,D,2);o(x+5,y-3,5,2,forest,1);b(x+3,y-4,5,1,lime)}
 function leafy(x,y){for(let i=-1;i<2;i++){l(x,y,x+5*i,y-6,forest,2);o(x+5*i,y-6,3,3,i?leaf:lime,1)}}
 function dots(tints,x,y,w,h,count=16,seed=n||3){
  for(let i=0;i<count;i++){const u=(i+seed)*2.3999,r=Math.sqrt(i/count);b(x+Math.sin(u)*r*w,y+Math.cos(u)*r*h,i%3+1,i%2+1,tints[i%tints.length])}
 }
 function bowl(f,tints,rim=sky,dome=false){
  o(16,26,8,2,D);b(9,24,15,3,rim);o(16,14,13,13,rim,1);o(15,14,11,11,milk);ctx.clearRect(0,0,32,14);o(16,15,14,6,D);o(16,14,13,5,ice);o(16,14,12,4,f);
  if(dome){o(16,12,11,6,f,1);o(16,14,11,4,f)}
  dots(tints,15,dome?12:14,10,dome?5:3,27);
  b(8,21,3,2,white);b(12,23,4,1,white);b(19,22,4,1,rim);
 }
 function plate(){o(16,19,15,10,ice,1);o(16,18,14,9,white);o(16,18,12,7,'#e4f3fa')}
 function slices(f,z,shape=0){
  plate();for(let j=0;j<3;j++){const x=9+j*6,y=15+(j%2)*4;
   if(shape){o(x,y,5,7,z,1);o(x,y,3,5,f)}
   else{l(x-4,y+4,x+3,y-3,D,6);l(x-3,y+4,x+3,y-2,z,4);l(x-3,y+4,x+3,y-2,f,2)}}
 }
 function pod(f,z){q([2,22,7,17,14,14,22,6,29,6,27,15,20,24,11,26,3,25],D);q([4,22,13,16,24,7,28,8,24,17,16,24,6,24],z);for(let i=0;i<3;i++)pearl(9+6*i,21-5*i,4,4,f,z)}
 function toast(f,z,grain=false){
  k(6,12,21,16,z,2);o(16,11,13,8,z,1);o(16,11,10,6,f);b(9,13,15,12,f);b(9,9,4,1,white);
  if(grain)dots([cream,brown,D],15,15,8,8,16);else dots([shade,cream],15,15,6,6,7)
 }
 function cubes(f,z){plate();for(let [x,y] of [[5,13],[15,15],[11,8]]){k(x,y,11,10,z);b(x+1,y+1,7,7,f);b(x+2,y+2,5,1,white);b(x+3,y+5,2,1,z)}}
 function blob(f,z){pearl(16,17,11,11,f,z);stem(15,9)}
 switch(id){
 case 'milk-35':k(8,9,16,19,milk,2);k(10,4,12,6,red);b(9,15,14,9,red);b(11,17,10,3,white);b(13,20,6,2,milk);b(9,13,14,1,wine);break;
 case 'milk-15':k(8,9,16,19,milk,2);k(10,4,12,6,sky);b(9,15,14,9,sky);b(11,17,10,3,white);b(13,20,6,2,milk);break;
 case 'plant-milk':k(8,9,16,19,cream,2);k(10,4,12,6,leaf);b(9,15,14,10,mint);l(15,23,17,16,forest,1);o(14,18,3,2,leaf);o(19,16,3,2,leaf);break;
 case 'fruit-yogurt':k(7,10,18,17,milk,2);k(6,7,20,4,pink);b(9,15,14,9,pink);o(16,19,4,4,red,1);b(14,14,4,2,leaf);break;
 case 'bread-jam':toast(cream,brown);o(16,17,8,6,wine,1);o(16,16,6,4,red);b(12,14,5,1,white);break;
 case 'bread-liver':toast(cream,brown);o(16,17,8,6,brown,1);o(16,16,6,4,shade);b(11,15,8,1,cream);break;
 case 'bread-lard':toast(cream,brown);o(16,17,8,6,shade,1);o(16,16,6,4,milk);b(12,14,6,1,white);break;
 case 'sweet-pastry':o(16,18,12,10,brown,1);o(16,17,10,8,egg);for(let j=0;j<3;j++)l(8+j*4,13,12+j*4,21,tan,2);for(let x of [10,16,22])b(x,12,2,1,white);break;
 case 'cheese-smoked':plate();q([4,13,22,6,28,14,26,23,5,24],brown);q([6,14,22,8,26,15,24,21,6,22],egg);b(9,15,11,2,sand);break;
 case 'cheese-trappista':plate();q([4,14,23,7,28,15,26,24,5,24],tan);q([6,15,23,9,26,15,25,22,6,22],sand);for(const [x,y] of [[12,18],[21,15],[19,20]])o(x,y,2,2,O);break;
 case 'cheese-cream':k(5,12,22,14,sky,2);o(16,12,11,5,D);o(16,11,10,4,cream);b(11,10,8,2,white);b(8,19,16,3,milk);break;
 case 'cheese-cube':plate();q([6,9,25,9,27,23,8,25],tan);q([8,11,23,11,25,21,9,23],cream);b(11,13,10,2,white);q([15,17,22,17,19,22],egg);break;
 case 'meat-sausage':plate();for(const [x,y] of [[10,16],[19,14],[16,21]]){o(x,y,6,5,wine,1);o(x,y,4,3,red);b(x-2,y-1,2,1,cream);b(x+1,y+1,2,1,cream)}break;
 case 'meat-liver':k(5,12,22,15,brown,2);o(16,12,11,4,D);o(16,11,10,3,tan);b(9,18,14,5,cream);b(11,20,9,2,red);break;
 case 'meat-parizsi':plate();for(const [x,y] of [[11,16],[20,19]]){o(x,y,7,6,brown,1);o(x,y,5,4,pink);b(x-2,y-2,3,1,cream)}break;
 case 'drink-apple':k(8,6,16,22,sky,2);b(10,12,12,14,egg);b(11,8,3,13,white);o(20,18,3,3,red,1);b(20,14,2,2,leaf);break;
 case 'snack-wafer':plate();for(let j=0;j<3;j++){k(6+j*3,9+j*4,17,6,tan,1);b(8+j*3,11+j*4,13,1,cream);b(8+j*3,13+j*4,13,1,brown)}break;
 case 'snack-sweet-biscuit':plate();for(const [x,y] of [[6,10],[15,16]]){k(x,y,11,9,tan,1);b(x+2,y+2,7,1,cream);for(let z=0;z<3;z++)b(x+2+z*3,y+5,1,1,brown)}break;
 case 'snack-millet':bowl(egg,[cream,sand,tan],violet,true);for(const [x,y] of [[9,11],[16,9],[22,12]])o(x,y,3,3,sand,1);break;
 case 'bread-roll':o(16,17,13,8,brown,1);o(16,16,11,6,sand);o(16,11,8,5,milk);l(10,15,12,20,tan,2);l(21,15,19,20,tan,2);break;
 case 'bread-bun':o(16,19,13,8,brown,1);o(16,17,11,7,sand);l(11,12,19,22,tan,2);l(20,12,12,22,tan,2);break;
 case 'bread-white':toast(milk,tan);b(10,12,9,1,white);break;
 case 'c440':case 'c516':{
  const c=n===440?leaf:forest;
  l(6,20,19,5,D,10);l(6,20,19,6,c,8);l(6,20,19,6,lime,3);
  o(23,9,6,6,c,1);o(9,24,6,6,c,1);o(9,24,4,4,n===440?'#ceef89':cream);dots([forest],9,24,3,3,4);b(21,5,4,2,lime);break}
 case 'c507':o(16,18,13,11,wine,1);o(15,17,11,9,red);b(7,13,4,3,white);b(12,10,2,2,peach);for(let j=-1;j<2;j++)l(15,7,15+j*7,12-Math.abs(j)*3,forest,2);k(15,3,3,6,leaf);break;
 case 'c471':case 'c469':case 'c474':{
  const [f,z]=n===471?[red,'#c3223f']:n===469?[leaf,forest]:[egg,O];
  for(let x of [9,22,15])pearl(x,x===15?19:17,6,10,f,z);
  b(9,10,14,7,f);b(7,11,3,5,white);l(14,9,15,3,D,4);l(15,8,16,3,leaf,2);b(12,8,9,2,forest);break}
 case 'c492':case 'c417':l(16,24,19,29,n===417?wine:D,2);pearl(16,18,10,9,n===492?pink:plum,n===492?red:wine);if(n===492)o(16,23,7,3,milk);leafy(16,10);break;
 case 'c432':leafy(22,10);q([2,30,9,13,18,7,26,14,19,22],D);q([4,28,10,14,18,9,24,14,17,22],O);l(7,22,16,12,egg,2);b(17,17,5,2,brown);b(10,21,3,1,brown);break;
 case 'c431':slices(O,peach,true);break;
 case 'c421':case 'c433':k(13,13,7,16,lime);for(let x of [6,23])l(15,21,x,11,leaf,4);for(let [x,y] of [[8,13],[23,13],[16,8],[15,15]])pearl(x,y,7,6,n===421?leaf:milk,n===421?forest:sand);break;
 case 'c465':pod(lime,leaf);break;
 case 'c441':pod('#e5e690',forest);break;
 case 'c415':slices(leaf,forest);break;
 case 'c424':for(let [x,y] of [[16,11],[9,21],[22,21]]){pearl(x,y,7,7,lime,leaf);l(x-3,y+3,x+4,y-2,forest)}break;
 case 'c427':case 'c429':case 'c450':case 'c452':{
  const [f,z]=n===429?[violet,plum]:n===450?['#d7f297',lime]:n===452?[leaf,forest]:[lime,leaf];
  for(let j of [-1,1,0]){let x=16+j*6;pearl(x,16+j,7,n===452?12:10,f,z);l(x-4,14,x+1,21,z);l(x+4,11,x,20,z);l(x,18,16,26,milk)}
  break}
 case 'c439':pearl(16,15,8,13,egg,O);for(let j=0;j<5;j++)for(let x=11;x<=21;x+=4)k(x,6+4*j,4,4,egg,0);dots([sand,O],14,14,6,9,20);q([4,12,16,24,27,14,21,29,12,29],forest);l(6,16,15,27,lime,3);break;
 case 'c496':bowl(forest,[leaf,lime],leaf,true);break;
 case 'c498':for(let [x,y] of [[8,13],[23,14],[16,10]]){pearl(x,y,6,9,leaf,forest);l(16,28,x,y-2,lime,2)}break;
 case 'c500':for(let x of [9,23,16])pearl(x,17,7,10,O,brown);k(14,3,5,6,forest);break;
 case 'c517':slices(cream,forest,true);break;
 case 'c410':for(let j=0;j<3;j++){l(6+j*5,25,12+j*5,6,forest,3);l(7+j*5,25,13+j*5,6,lime);o(13+j*5,6,2,4,leaf,1)}b(7,18,14,4,red);break;
 case 'c460':pearl(16,18,10,10,tan,brown);q([8,12,16,3,23,11],brown);b(15,3,3,5,sand);l(14,12,13,23,cream);l(19,11,20,24,O);break;
 case 'c458':for(let [x,y] of [[10,14],[21,20]]){k(x-3,y,7,9,sand);pearl(x,y-2,8,6,tan,brown)}break;
 case 'c442':pearl(12,20,9,9,violet,plum);l(10,17,20,7,plum,8);l(10,17,20,7,violet,5);o(23,7,5,4,forest,1);b(24,2,3,5,leaf);break;
 case 'c539':case 'c570':for(let x of [10,21])pearl(x,17,8,11,n===539?red:peach,wine);b(10,12,12,12,n===539?red:peach);stem(15,9);break;
 case 'c544':o(14,13,14,14,O,1);o(14,12,13,13,egg);o(10,7,13,12,D);ctx.clearRect(0,0,22,17);for(let x=0;x<21;x++)for(let y=16;y<21;y++)if((x-10)**2+(y-7)**2<134)ctx.clearRect(x,y,1,1);l(6,21,16,22,milk);k(23,3,5,6,brown);b(3,18,4,3,brown);break;
 case 'c593':q([5,12,9,7,22,7,27,12,25,21,16,30,7,22],D);q([6,13,11,8,22,9,26,13,24,20,16,28,8,21],red);leafy(16,10);for(let j=0;j<3;j++)for(let x=10+j*3;x<=22-j*3;x+=6)b(x,13+j*5,2,2,sand);break;
 case 'c578':pearl(16,20,10,9,lime,leaf);o(16,12,6,7,lime,1);b(11,12,10,8,lime);stem(15,7);break;
 case 'c596':pearl(16,18,13,10,O,tan);stem(15,10);break;
 case 'c572':blob('#ffa422',O);dots([peach,egg],16,18,8,8,10);break;
 case 'c542':case 'c574':blob(n===542?O:'#ffad87',n===542?tan:pink);l(16,10,18,17,n===542?tan:red);l(18,17,15,24,n===542?tan:red);break;
 case 'c586':blob(violet,plum);break;
 case 'c549':l(9,19,16,5,forest,2);l(22,21,17,5,forest,2);stem(16,7);pearl(8,20,7,7,red,wine);pearl(23,22,6,6,red,wine);break;
 case 'c562':case 'c591':case 'c545':{
  let [f,z]=n===562?[violet,plum]:n===591?[pink,wine]:[navy,plum];
  const count=n===562?3:4;
  for(let j=0;j<count;j++)for(let i=0;i<count-j;i++)pearl(16+(i-(count-j-1)/2)*(count===3?8:6),10+j*(count===3?7:5),count===3?5:4,count===3?5:4,f,z);
  stem(15,7);break}
 case 'c548':for(const [x,y] of [[10,10],[22,13],[14,23]]){pearl(x,y,7,7,'#7682ec',navy);g.star(x,y,navy)}break;
 case 'c564':case 'c560':case 'c587':case 'c543':{
  const [f,z]=n===564?[lime,brown]:n===560?[peach,O]:n===587?[red,wine]:['#d9f692',forest];
  let s=n===543?10:13;o(16,16,s,13,z,1);o(16,16,s-2,11,f);
  if(n===543)o(16,19,6,6,brown,1);
  else if(n===560){for(let u=0;u<6.28;u+=.785)l(16,16,16+10*Math.cos(u),16+10*Math.sin(u),milk)}
  else{dots(n===564?[D]:[pink,wine,cream],15,15,9,9,n===564?13:24);o(16,16,3,4,milk)}
  break}
 case 'c569':case 'c567':for(let [x,f] of [[0,forest],[2,milk],[4,n===569?red:O]]){q([2+x,20,16,3+x,30-x,20,24,27-x,8,27-x],f)}dots([n===569?D:egg],15,17,6,4,6);break;
 case 'c584':pearl(16,19,10,11,egg,O);for(let j=0;j<4;j++)for(let i=0;i<3;i++)b(10+i*5+(j%2)*2,13+j*4,2,2,tan);leafy(16,10);break;
 case 'c566':pearl(15,18,11,11,O,red);o(20,12,7,8,egg);stem(21,7);break;
 case 'c540':bowl(sand,[tan,cream],red);break;
 case 'c149':case 'c144':case 'c137':toast(n===149?cream:n===144?tan:sand,brown,n===137);break;
 case 'c141':case 'c168':case 'c156':o(16,20,13,7,tan,1);pearl(16,15,13,n===156?9:6,n===168?egg:n===141?cream:tan,brown);dots([cream,brown],15,14,10,4,13);break;
 case 'c478':case 'c477':case 'c502':pearl(15,17,13,10,n===478?sand:n===477?tan:plum,brown);dots([brown,cream],14,16,9,7,8);if(n!==478){o(17,14,10,5,n===477?milk:O,1);b(11,13,7,2,egg)}break;
 case 'c635':case 'c638':case 'c672':case 'water':case 'c674':{
  let f=id==='water'?ice:n===635?sky:n===638?red:n===672?leaf:violet;
  if(id==='water'){k(7,4,18,24,white);b(9,12,14,14,ice);b(11,9,3,12,white);b(18,14,2,2,white);break}
  if(n===674){k(7,10,18,18,milk);k(5,7,22,5,violet);b(9,16,14,7,mint);o(16,19,4,3,white);break}
  k(7,10,18,19,milk);k(10,3,12,6,f);k(8,7,16,6,f);b(8,16,16,10,f);o(16,20,4,4,white);b(11,8,6,1,milk);break}
 case 'c687':q([3,14,22,5,28,13,27,24,3,26],D);q([4,15,22,7,27,14,26,23,4,25],egg);b(5,15,21,2,sand);for(let [x,y]of [[10,21],[18,12],[23,20]])o(x,y,2,2,O);break;
 case 'c699':plate();for(let [x,y] of [[10,18],[17,12],[22,20]])pearl(x,y,6,6,milk,shade);break;
 case 'c694':case 'c1028':cubes(n===694?white:cream,n===694?ice:tan);break;
 case 'c753':o(16,16,10,14,milk,1);o(16,18,7,7,egg,1);b(13,14,3,2,white);break;
 case 'c756':plate();for(let j=0;j<10;j++)o(9+(j*7)%15,14+3*(j%3),5,4,j%2?egg:O);dots([V,milk],15,17,8,5);break;
 case 'c922':l(7,24,21,12,D,6);l(8,24,22,12,cream,4);o(6,24,3,3,milk,1);o(10,27,3,3,milk,1);pearl(19,13,10,10,tan,brown);break;
 case 'c920':case 'c942':case 'c903':case 'c852':plate();pearl(15,16,13,8,n===920?tan:n===942?sand:n===903?peach:wine,brown);for(let x=8;x<23;x+=5)l(x,18,x+4,12,brown,2);break;
 case 'c776':case 'c789':case 'c806':case 'c807':plate();q([2,11,13,17,2,24],navy);pearl(18,16,11,7,n===776?milk:n===789?peach:n===806?ice:shade,n===789?O:sky);b(23,13,2,2,D);l(11,18,15,14,navy);break;
 case 'virsli':l(5,21,20,5,D,7);l(6,21,21,6,peach,5);l(12,23,24,9,D,6);l(13,23,25,10,brown,4);break;
 case 'snack-chocolate':k(5,8,22,17,brown,2);for(let y of [10,16])for(let x of [7,13,19])k(x,y,5,5,tan);break;
 case 'snack-nutella':k(7,8,18,19,brown,2);k(6,5,20,4,white);b(9,14,14,7,cream);o(16,18,4,3,tan,1);break;
 case 'snack-rudi':k(3,10,26,12,red,2);k(6,12,20,8,white);for(let x of [9,15,21])o(x,16,2,2,red);break;
 case 'snack-chips':k(6,5,20,23,red,2);b(8,7,16,19,egg);o(16,17,7,5,O,1);b(11,10,10,2,white);break;
 case 'snack-cola':k(11,3,10,5,red);k(9,8,14,20,wine,2);b(10,13,12,8,red);b(12,16,8,2,white);break;
 case 'drink-orange-juice':q([5,8,27,8,24,28,8,28],D);q([7,10,25,10,22,26,10,26],ice);q([9,13,23,13,21,25,11,25],tan);b(11,14,3,9,white);o(23,9,6,6,egg,1);o(23,9,4,4,peach);l(23,5,23,12,white);l(19,9,26,9,white);break;
 case 'drink-soft':k(7,8,18,21,violet,2);b(9,12,14,11,pink);o(16,18,5,5,peach,1);o(15,17,3,3,egg);b(10,9,12,2,white);l(18,8,21,3,D,3);l(21,3,26,3,red,2);b(10,25,8,2,plum);break;
 case 'snack-icecream':q([8,15,24,15,16,30],tan);for(let i=0;i<3;i++)l(10+i*3,17,16+i,27-i*2,brown);o(16,12,9,8,cream,1);o(13,9,4,3,white);break;
 case 'snack-biscuit':for(let x of [9,19]){o(x,17,8,8,brown,1);o(x,17,5,5,cream);o(x,17,3,3,tan)}break;
 case 'snack-gummy':for(const [x,y,f] of [[9,11,red],[21,12,leaf],[15,21,O]]){o(x,y,5,6,f,1);o(x-1,y-2,2,2,white)}break;
 case 'snack-pretzel':for(const [x,y] of [[10,14],[21,19]]){o(x,y,7,6,brown,1);o(x-3,y-1,2,2,cream);o(x+3,y-1,2,2,cream);b(x-1,y+2,2,1,white)}break;
 case 'x-cocoa':k(8,7,16,20,brown,2);b(10,9,12,16,shade);b(11,10,10,10,brown);o(25,15,4,5,cream,1);o(25,15,2,3,milk);break;
 case 'x-honeybread':toast(sand,brown);for(let i=0;i<4;i++)l(8,13+i*3,23,11+i*3,egg,2);break;
 case 'x-frenchtoast':toast(egg,brown);dots([O,cream],15,15,7,7,18);break;
 case 'x-bacon':plate();for(let j=0;j<3;j++){l(7+j*6,11,8+j*6,23,wine,4);l(7+j*6,12,8+j*6,22,cream,1)}break;
 case 'x-cornflakes':bowl(brown,[egg,tan,sand],sky,true);for(let x of [10,16,22])o(x,10,3,2,brown,1);break;
 case 'x-croissant':o(16,16,13,9,brown,1);o(16,15,11,7,egg);o(16,10,8,6,milk);l(8,15,10,21,tan,2);l(23,15,21,21,tan,2);break;
 case 'x-cocoa-roll':case 'x-cinnamon-roll':{
  const fill=id==='x-cocoa-roll'?brown:tan;
  o(16,16,12,12,fill,1);o(16,16,10,10,sand);o(16,16,7,7,fill);o(16,16,5,5,egg);o(16,16,2,2,fill);if(id==='x-cinnamon-roll')b(7,11,18,1,white);break}
 case 'x-curd-pastry':q([4,8,25,6,28,23,8,26],brown);q([6,9,23,8,26,22,9,24],sand);q([6,9,16,17,23,8],cream);b(13,16,7,3,white);break;
 case 'x-hotdog':o(16,18,14,7,tan,1);l(5,16,27,16,wine,6);l(7,14,25,14,red,2);l(8,16,24,16,egg,1);break;
 case 'x-burger':o(16,21,13,5,brown,1);b(4,17,24,4,forest);b(5,14,22,4,wine);o(16,12,12,6,tan,1);b(8,10,2,1,cream);b(18,9,2,1,cream);break;
 case 'x-fries':for(let x=8;x<25;x+=4)k(x,6+(x%3),3,15,egg);q([5,15,27,15,24,28,8,28],red);b(11,19,10,3,white);break;
 case 'x-ketchup':case 'x-mayo':{
  const fill=id==='x-ketchup'?red:cream;
  k(12,3,8,5,fill);k(8,8,16,20,fill,2);b(10,15,12,7,id==='x-ketchup'?white:egg);b(13,17,6,3,id==='x-ketchup'?red:milk);break}
 case 'x-shake':k(8,8,16,20,pink,2);b(10,10,12,15,milk);o(16,15,6,3,pink);l(20,9,24,3,red,2);o(16,7,7,3,cream,1);break;
 case 'x-fried-cheese':plate();q([5,13,25,10,27,20,8,24],brown);q([7,14,23,12,24,19,9,22],egg);b(12,15,8,3,cream);break;
 case 'x-meatballs':plate();for(const [x,y] of [[10,15],[17,12],[23,16],[12,21],[20,21]])pearl(x,y,4,4,tan,brown);b(14,10,3,1,sand);break;
 case 'x-salami':plate();for(const [x,y] of [[11,14],[21,14],[16,21]]){o(x,y,6,6,wine,1);o(x,y,5,5,red);dots([cream,white,pink],x,y,4,4,9,x+y)}b(23,8,5,3,shade);b(24,7,3,1,white);break;
 case 'x-schnitzel':plate();o(16,16,12,8,brown,1);o(16,15,10,6,tan);dots([egg,sand],15,15,8,4,16);break;
 case 'x-pancake':plate();for(let y of [20,17,14]){o(16,y,11,4,brown,1);o(16,y-1,10,3,sand)}b(13,12,6,2,red);break;
 case 'x-semolina-milk':bowl(cream,[sand,milk,white],pink);b(12,11,8,2,brown);break;
 case 'x-semolina-pasta':bowl(egg,[tan,cream,brown],violet,true);b(14,9,6,3,red);break;
 case 'x-veg-soup':bowl(lime,[forest,cream,leaf],leaf);o(16,13,4,2,cream);break;
 case 'x-chicken-soup':bowl(sand,[tan,O,leaf],sky);k(10,12,4,3,milk);k(20,14,4,3,O);break;
 case 'x-fruit-soup':bowl(pink,[red,peach,cream],violet);o(12,12,3,3,red,1);o(21,14,3,3,violet,1);break;
 case 'x-cake':q([4,22,24,9,28,24],brown);q([6,21,23,12,25,22],cream);l(8,20,23,16,wine,2);o(23,10,3,3,red,1);break;
 case 'x-drink-yogurt':k(9,8,14,20,milk,2);k(11,4,10,5,leaf);b(10,15,12,7,mint);o(16,18,3,2,white);break;
 case 'c1185':case 'c1186':case 'r129':plate();k(5,8,22,16,cream);for(let j=0;j<3;j++)b(6,11+4*j,20,2,id==='r129'?sand:n===1185?brown:forest);dots([egg,O,leaf],15,9,9,2,12);break;
 case 'r131':toast(cream,brown);b(5,12,22,3,leaf);b(4,15,24,3,red);b(5,18,22,2,egg);break;
 default:{
  const recipe={
   c215:[cream,tan,milk],c186:[sand,brown,milk],c187:[tan,sand,cream],c188:[sand,O,white],c189:[cream,wine,brown],c198:[tan,cream,brown],c199:[white,ice,shade],c190:[egg,cream,O],c205:[tan,brown,cream],c197:[white,sand,cream],c487:[sand,milk,egg],c690:[white,shade,ice],c707:[milk,cream,ice],turo:[milk,white,shade],c857:[brown,tan,wine],
   c1050:[tan,brown,sand],c1051:[O,peach,tan],c1052:[egg,tan,cream],c1047:[sand,cream,O],c1044:[milk,shade,tan],c1040:[wine,red,brown],c1049:[cream,sand,brown],
   c1190:[egg,red,brown],c1181:[lime,red,sand],c1204:[tan,lime,O],c1222:[egg,leaf,cream],c1227:[sand,O,leaf],c1234:[red,peach,wine],c1218:[egg,cream,O],
   r114:[lime,forest,leaf],r115:[cream,leaf,lime],r116:[tan,brown,cream],r117:[forest,leaf,lime],r118:[leaf,cream,lime],r119:[cream,lime,O],r120:[sand,egg,cream],r121:[egg,tan,O],r122:[leaf,forest,milk],r123:[O,egg,cream],r124:[milk,leaf,lime],r125:[milk,tan,O],r126:[tan,red,forest],r127:[cream,milk,sand],r128:[leaf,lime,cream],r130:[egg,cream,leaf],r132:[sand,egg,cream],r133:[cream,red,lime],r134:[milk,red,pink],r135:[cream,leaf,red],r136:[milk,egg,sand]
  }[id];
  if(!recipe)throw Error('Hiányzó ételikon '+id);
  const [f,a,z]=recipe,isSoup=n>=1218||id[0]==='r'&&n<=123;
  bowl(f,[a,z,f],[sky,pink,leaf,violet,O][(n||2)%5],!isSoup);
  if(one(190,205,197,1190,127,128)){for(let j=0;j<5;j++)for(let x=8;x<24;x++)b(x,7+2*j+Math.sin(x*.65),1,1,j%2?z:a)}
  if(one(132,136))for(let x of [10,17,22]){o(x,10+x%3,4,3,egg,1);o(x,10+x%3,2,2,cream)}
  if(one(134,135,133)){for(let x of [10,21]){o(x,9,4,4,red,1);b(x-2,5,4,2,leaf)}}
 }
 }
}
