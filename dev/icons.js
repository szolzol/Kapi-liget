// Kézzel rajzolt, 18×18-as ikonok, egy közös palettával.
const iconCache = {};
function icon(type, size=32) {
 if(!iconCache[type]) {
 const g=Array.from({length:18},()=>Array(18).fill(''));
 const ink='#492b37', w='#fffbe9', y='#ffca3f', o='#f5882e', p='#fc7590', r='#de4356', a='#85d842', v='#36a061', b='#6edbea', t='#298fba', l='#cba1ff', u='#8b69c7', c='#da844c', d='#9d5338', h='#ffda91';
 const rect=(x,z,m,n,f)=>{for(let j=z;j<z+n;j++)for(let i=x;i<x+m;i++)if(g[j]&&i>=0&&i<18)g[j][i]=f};
 const dot=(x,z,f)=>rect(x,z,1,1,f);
 const oval=(x,z,m,n,f)=>{for(let j=0;j<n;j++)for(let i=0;i<m;i++)if(((i+.5-m/2)/(m/2))**2+((j+.5-n/2)/(n/2))**2<=1)dot(x+i,z+j,f)};
 const line=(x,z,X,Z,f,N=1)=>{const len=Math.max(1,Math.abs(X-x),Math.abs(Z-z));for(let i=0;i<=len;i++)rect(Math.round(x+(X-x)*i/len),Math.round(z+(Z-z)*i/len),N,N,f)};
 switch(type){
 case 'smile':case 'sad':{
  const happy=type==='smile';oval(2,2,14,14,happy?a:p);oval(3,2,12,11,happy?'#bcf681':'#ffb3af');
  if(happy){rect(4,7,1,1,ink);rect(5,6,2,1,ink);rect(7,7,1,1,ink);rect(10,7,1,1,ink);rect(11,6,2,1,ink);rect(13,7,1,1,ink)}
  else{rect(5,6,2,3,ink);rect(11,6,2,3,ink)}
  rect(4,9,2,1,happy?v:r);rect(12,9,2,1,happy?v:r);
  rect(7,happy?12:10,4,1,ink);rect(6,11,1,1,ink);rect(11,11,1,1,ink);break}
 case 'clock':oval(2,2,14,14,'#928e98');oval(3,3,12,12,'#fcfaf3');rect(8,5,2,5,ink);rect(10,9,3,2,ink);break;
 case 'paid':{
  for(let j=0;j<14;j++){let i=[1,1,2,2,7,7,6,5,4,4,5,5,5,4][j];rect(9-i,j+2,i*2,1,'#bbb7bc')}
  rect(7,13,4,3,'');rect(6,14,6,2,'');rect(8,5,2,2,w);rect(5,7,3,1,w);rect(8,10,5,2,'#918b96');
  line(9,12,11,14,ink,2);line(11,14,15,10,ink,2);break}
 case 'back':case 'forward':{
  const x=n=>type==='back'?n:17-n;
  for(let j=0;j<13;j++){const off=Math.abs(6-j);for(let z=2+off;z<=8;z++)rect(x(z),j+3,1,1,j<9?b:t)}
  rect(type==='back'?8:2,7,8,5,b);rect(type==='back'?8:2,10,8,2,t);rect(type==='back'?6:8,7,4,1,w);break}
 case 'cross':line(4,4,12,12,p,3);line(12,4,4,12,r,3);break;
 case 'off':oval(2,2,14,14,r);oval(4,4,10,10,w);line(4,4,12,12,r,2);break;
 case 'check':line(2,8,6,12,v,3);line(6,12,13,4,a,3);break;
 case 'retry':oval(3,3,12,12,v);oval(6,6,6,6,'');rect(2,8,6,3,'');line(2,6,5,9,a,2);line(5,9,8,6,a,2);break;
 case 'bin':rect(4,6,10,10,r);rect(4,6,9,9,p);rect(3,4,12,2,r);rect(7,2,4,2,c);rect(6,8,1,5,w);rect(10,8,1,5,w);break;
 case 'save':rect(3,2,12,14,t);rect(4,2,10,13,b);rect(6,2,6,5,ink);rect(9,2,2,4,w);rect(5,9,8,6,w);rect(6,11,6,1,t);rect(6,13,4,1,t);break;
 case 'add':case 'minus':rect(3,7,12,4,type==='add'?a:p);if(type==='add')rect(7,3,4,12,a);break;
 case 'scale':rect(2,12,14,4,b);rect(5,13,8,2,w);oval(6,6,6,6,t);rect(3,4,12,3,y);rect(5,6,8,2,o);break;
 case 'cutlery':{
  for(const x of [3,5,7])rect(x,2,1,5,ink);rect(3,6,5,2,ink);rect(5,8,2,8,ink);
  rect(4,6,3,1,w);rect(5,9,1,6,w);
  rect(12,2,2,14,ink);rect(11,4,2,7,ink);rect(10,7,2,4,ink);rect(12,3,1,7,w);rect(12,12,1,3,w);break
 }
 case 'palette':oval(2,3,14,12,c);oval(2,3,13,10,h);oval(4,6,3,3,r);oval(8,4,3,3,y);oval(11,7,3,3,v);oval(7,10,3,3,b);oval(12,11,4,4,'');break;
 case 'shirt':rect(5,3,8,13,p);rect(3,4,12,5,p);rect(2,5,14,3,p);rect(7,3,4,2,w);rect(5,13,8,2,r);rect(8,8,2,3,y);rect(7,9,4,1,y);break;
 case 'pendant':line(3,3,7,10,y,2);line(13,3,9,10,y,2);oval(5,9,8,7,o);oval(6,9,6,6,p);rect(7,10,2,2,w);break;
 case 'hat':oval(4,4,10,10,r);oval(4,4,8,7,p);rect(2,11,14,3,w);oval(7,1,4,4,y);break;
 case 'land':rect(2,3,14,12,b);oval(10,4,4,4,y);for(let j=0;j<6;j++)rect(7-j,8+j,2*j+1,1,v);rect(2,13,14,2,a);break;
 case 'eye':oval(2,7,14,7,w);oval(6,6,6,8,u);rect(8,7,3,4,ink);rect(7,7,2,2,w);line(3,7,7,5,ink,2);rect(8,5,6,2,ink);line(13,6,15,4,ink,2);rect(10,3,2,3,ink);break;
 case 'learn':rect(4,8,10,6,u);rect(6,13,6,2,l);for(let z=0;z<4;z++){rect(8-z*2,3+z,2+4*z,1,t);rect(8-z*2,10-z,2+4*z,1,b)}rect(13,7,2,7,y);rect(12,13,4,2,o);break;
 case 'guitar':line(6,10,13,3,c,2);rect(12,2,4,3,d);oval(3,8,7,7,o);oval(6,6,6,6,h);oval(7,8,3,3,ink);line(5,11,7,13,w);break;
 case 'piano':rect(2,4,14,10,u);for(let x=3;x<16;x+=2){rect(x,7,1,6,w);rect(x+1,7,1,4,ink)}break;
 case 'brush':line(3,13,12,4,t,3);line(3,12,11,4,b,2);rect(10,2,5,4,w);rect(11,1,1,3,p);rect(13,1,1,3,p);break;
 case 'shower':rect(12,2,3,13,t);rect(5,2,9,2,t);rect(3,4,6,3,b);for(const [x,z] of [[4,8],[7,9],[5,12],[8,13]])rect(x,z,2,3,b);break;
 case 'dance':oval(7,2,4,4,h);line(7,7,10,10,p,3);line(7,7,3,4,p,2);line(10,8,14,5,p,2);line(8,10,5,14,u,2);line(10,10,13,13,u,2);rect(3,1,1,3,t);rect(2,3,2,1,t);rect(15,9,1,3,y);rect(14,11,2,1,y);break;
 case 'fish':oval(5,5,11,9,o);line(2,5,6,9,y,2);line(2,12,6,8,y,2);rect(12,7,2,2,ink);rect(8,10,3,2,w);break;
 case 'wand':line(3,13,12,4,u,2);oval(10,2,5,5,y);rect(3,4,3,1,p);rect(4,3,1,3,p);oval(12,11,2,2,b);break;
 case 'pan':oval(2,11,10,4,t);line(11,12,15,9,c,2);oval(3,4,9,4,o);rect(5,4,3,2,y);break;
 case 'plane':for(let x=0;x<13;x++)rect(x+2,8-Math.floor(x/2),1,2+Math.min(x,12-x),w);line(8,9,14,3,b,2);rect(7,11,3,4,t);break;
 case 'skate':rect(9,3,5,9,l);oval(3,9,11,4,p);rect(2,14,13,1,t);rect(6,12,1,3,t);rect(12,12,1,3,t);break;
 case 'balloon':oval(4,2,10,11,r);oval(5,2,7,8,p);rect(6,4,2,3,w);line(9,12,8,15,d);break;
 case 'ice':for(let j=0;j<9;j++){let i=Math.floor((8-j)/2);rect(8-i,7+j,i*2+2,1,j%2?h:o)}oval(4,2,10,9,p);rect(3,8,12,2,w);rect(6,4,2,2,w);break;
 case 'cloud':oval(2,7,14,7,b);oval(5,4,9,8,w);oval(2,7,6,5,w);oval(11,8,5,4,w);dot(6,9,ink);dot(11,9,ink);break;
 case 'dotball':oval(2,2,14,14,r);oval(2,2,12,12,p);for(let [x,z] of [[4,5],[9,3],[8,9],[12,7],[4,10],[11,12]])oval(x,z,3,3,w);break;
 case 'sleepmoon':oval(3,3,12,13,y);oval(7,3,10,9,'');rect(2,6,9,2,w);oval(3,2,7,4,t);rect(8,3,6,2,b);oval(12,4,3,3,w);dot(5,9,ink);break;
 case 'sun':for(let i=0;i<8;i++)rect(8+Math.round(6*Math.cos(i*.785)),8+Math.round(6*Math.sin(i*.785)),2,2,o);oval(4,4,10,10,y);dot(7,8,ink);dot(10,8,ink);rect(8,10,2,1,r);break;
 case 'sunrise':{
  for(const [x,z] of [[8,1],[3,4],[13,4]])rect(x,z,2,2,y);
  oval(5,5,8,8,o);rect(4,9,10,5,'');rect(2,11,14,2,t);rect(4,14,10,1,b);break
 }
 case 'noon':{
  for(let i=0;i<8;i++)rect(8+Math.round(7*Math.cos(i*.785)),8+Math.round(7*Math.sin(i*.785)),2,2,o);
  oval(4,4,10,10,y);rect(8,7,2,5,o);rect(6,9,6,2,o);break
 }
 case 'sunset':{
  for(const [x,z] of [[8,1],[3,4],[13,4]])rect(x,z,2,2,o);
  oval(5,5,8,8,r);rect(4,9,10,5,'');rect(2,11,14,2,u);rect(4,14,10,1,l);break
 }
 case 'butterfly':for(let i of [2,10]){oval(i,3,6,7,l);oval(i+1,9,5,6,p);rect(i+2,5,2,2,w)}rect(8,5,2,8,ink);dot(7,4,ink);dot(10,4,ink);break;
 case 'mush':oval(5,7,8,9,h);oval(2,2,14,9,r);rect(4,6,3,2,w);rect(8,3,2,3,w);rect(11,7,3,2,w);dot(7,12,ink);dot(10,12,ink);break;
 case 'boat':rect(2,11,14,2,b);rect(4,13,10,2,t);rect(8,2,1,10,d);for(let j=0;j<6;j++){rect(9,4+j,1+j,1,r);rect(7-j,4+j,1+j,1,w)}break;
 case 'bolt':line(10,2,5,8,y,3);rect(4,8,10,2,y);line(10,9,6,14,o,2);break;
 case 'bulb':oval(3,2,12,11,ink);oval(4,3,10,9,y);oval(5,4,4,3,w);rect(6,11,6,2,o);rect(6,13,6,2,ink);rect(7,15,4,1,d);break;
 case 'banana':oval(2,3,14,12,o);oval(2,2,13,12,y);oval(1,1,11,10,'');rect(12,2,2,3,d);rect(2,10,2,2,d);line(11,10,8,12,w);break;
 case 'radish':oval(4,5,10,10,w);oval(4,5,10,8,p);rect(6,7,2,2,w);rect(9,14,1,2,w);oval(5,2,4,4,a);oval(9,1,5,4,v);break;
 case 'drum':rect(3,6,12,9,r);rect(3,13,12,2,y);oval(3,4,12,5,h);line(2,2,6,6,d);line(14,2,11,6,d);break;
 case 'tramp':rect(3,11,2,4,t);rect(12,11,2,4,t);oval(2,6,14,6,l);oval(3,6,12,4,b);oval(7,2,4,4,r);break;
 case 'board':oval(2,8,14,4,p);oval(4,11,3,3,y);oval(11,11,3,3,y);rect(5,7,8,2,u);break;
 case 'keepup':oval(2,2,14,14,w);oval(5,4,5,5,ink);oval(10,9,5,5,ink);rect(7,2,3,2,r);rect(3,10,3,2,b);rect(11,4,3,2,y);break;
 case 'boardgame':rect(2,3,14,12,h);rect(4,5,10,10,w);for(let i=0;i<4;i++){rect(5+i*2,6,1,1,[r,y,b,v][i]);rect(5+i*2,13,1,1,[r,y,b,v][i])}rect(5,8,2,2,r);rect(11,10,2,2,b);break;
 case 'cheer':line(8,7,3,3,p,2);line(9,7,15,2,p,2);rect(6,7,7,6,b);rect(7,13,2,3,t);rect(11,13,2,3,t);rect(6,2,2,2,y);rect(13,5,2,2,y);rect(2,8,2,2,y);break;
 case 'dollhouse':for(let i=0;i<7;i++)rect(2+i,7-i,14-2*i,1,r);rect(4,7,10,9,h);rect(8,10,3,6,u);rect(5,8,2,2,b);rect(12,8,2,2,b);break;
 case 'catdoll':rect(3,7,12,9,h);rect(2,4,4,5,p);rect(12,4,4,5,p);for(let i=0;i<7;i++)rect(2+i,7-i,14-2*i,1,u);rect(8,11,3,5,o);rect(5,9,2,2,w);rect(11,9,2,2,w);break;
 case 'ski':line(2,12,13,5,b,2);line(3,14,14,7,r,2);line(13,5,13,3,b,2);line(14,7,14,5,r,2);break;
 case 'pencil':line(3,11,11,3,y,4);line(4,12,12,4,o);rect(11,3,4,4,p);rect(2,14,2,2,ink);break;
 case 'tomato':oval(2,5,14,11,r);oval(2,5,12,9,'#fe694e');rect(5,4,8,2,v);rect(8,2,2,6,a);rect(5,7,2,2,w);break;
 case 'pepper':oval(3,5,7,10,v);oval(8,5,7,10,v);oval(6,5,6,11,a);rect(8,2,2,4,v);rect(5,7,2,3,w);break;

 case 'apple': oval(2,5,14,11,r);oval(2,5,12,9,'#ff6165');rect(8,3,2,4,d);oval(10,2,5,3,a);rect(5,7,2,2,w);dot(4,9,w);break;
 case 'berry': for(let j=0;j<11;j++){let i=Math.max(0,Math.floor((j-1)/2));rect(3+i,5+j,12-2*i,1,j>6?r:p)}
 oval(6,2,5,5,v);rect(4,3,10,2,a);rect(8,4,2,3,a);for(let i of [5,8,11])rect(i,7,1,2,w);dot(7,11,y);dot(10,11,y);dot(8,13,y);break;
 case 'flower':for(const [x,z] of [[6,2],[2,5],[10,5],[4,10],[9,10]]){oval(x,z,6,6,u);oval(x,z,6,5,l)}oval(6,6,6,6,y);rect(7,7,3,1,w);break;
 case 'star':for(let j=0;j<13;j++){const i=[1,1,2,2,7,7,6,5,4,4,5,5,5][j];rect(9-i,j+2,2*i,1,j>=10?o:y)}rect(8,13,2,2,'');rect(6,14,6,1,'');rect(3,6,5,1,w);rect(8,4,1,2,w);rect(7,8,1,2,ink);rect(10,8,1,2,ink);break;
 case 'lock':oval(5,2,8,10,u);oval(7,4,4,7,'');rect(3,8,12,8,u);rect(3,8,12,6,l);rect(5,9,3,1,w);rect(8,10,2,3,ink);break;
 case 'home':rect(4,7,10,8,h);rect(12,3,2,4,d);for(let j=0;j<7;j++)rect(8-j,2+j,2+2*j,1,j>4?r:p);rect(7,10,4,5,d);rect(8,11,2,4,b);rect(5,6,3,1,w);break;
 case 'book':rect(4,2,11,14,d);rect(5,3,10,12,w);rect(4,2,11,11,p);rect(5,2,1,11,r);rect(8,5,5,4,w);rect(9,6,3,1,c);[4,7,10].forEach(z=>rect(3,z,3,1,ink));break;
 case 'chest':oval(2,3,14,10,c);rect(2,7,14,8,d);rect(2,9,14,4,c);for(let i of [3,13])rect(i,5,2,10,y);rect(2,8,14,1,ink);rect(7,7,4,5,y);rect(8,8,2,2,ink);rect(5,4,7,1,h);break;
 case 'ball':oval(2,2,14,14,r);oval(2,2,13,12,w);for(let j=0;j<14;j++)for(let i=0;i<14;i++){if(g[j+2][i+2]){let k=(6.283+Math.atan2(j-5,i-5))%6.283;let f=[p,w,b,y,w,r][Math.floor(k*3/Math.PI)];dot(i+2,j+2,j>10&&f===w?h:f)}}oval(5,5,5,5,o);oval(5,5,4,4,w);break;
 case 'basket':line(5,9,8,3,d,2);line(9,3,12,9,d,2);oval(3,6,6,5,r);oval(9,5,6,5,a);rect(3,9,12,6,c);rect(2,8,14,2,y);rect(4,11,10,3,h);for(let x of [5,8,11])rect(x,11,1,3,c);rect(4,8,5,1,w);break;
 case 'cucumber':line(3,10,10,3,v,5);line(2,10,10,2,a,4);line(5,10,11,4,v);line(4,9,9,4,'#c9ef74');oval(2,9,7,7,v);oval(3,10,5,5,'#def69a');dot(5,11,a);dot(4,13,a);dot(6,13,a);break;
 case 'drop':for(let j=0;j<8;j++){let i=Math.floor(j*.65);rect(8-i,2+j,2+2*i,1,b)}oval(3,6,12,10,t);oval(3,6,11,8,b);line(6,8,5,10,w);dot(5,11,w);break;
 case 'carrot':line(10,6,14,2,v,2);rect(10,2,2,5,a);rect(12,6,4,2,a);line(3,13,10,6,o,2);line(4,10,9,5,o,3);line(6,10,10,6,o,3);line(6,9,9,6,y);dot(10,9,d);dot(6,11,d);break;
 case 'bread':rect(4,7,10,8,c);oval(2,3,14,8,c);rect(5,7,8,7,h);oval(3,4,12,6,h);rect(5,5,5,1,w);dot(7,11,c);dot(11,8,c);break;
 case 'egg':oval(2,4,14,11,h);oval(2,3,13,11,w);oval(6,5,7,7,o);oval(6,5,6,6,y);rect(7,6,2,1,w);break;
 case 'jar':rect(4,3,10,2,w);rect(5,5,8,2,d);rect(3,7,12,8,d);rect(3,8,12,5,w);rect(5,9,3,2,r);oval(9,9,4,3,c);rect(6,3,1,2,h);break;
 case 'yogurt':rect(4,6,10,6,w);rect(5,10,8,5,t);rect(5,8,8,5,b);rect(2,4,14,2,l);oval(7,8,4,4,p);rect(8,8,2,1,a);break;
 case 'heart':oval(2,3,7,7,r);oval(9,3,7,7,r);for(let j=0;j<=6;j++)rect(2+j,8+j,14-2*j,1,j>3?r:p);rect(4,5,2,2,w);break;
 case 'sound':rect(2,7,5,5,t);for(let j=0;j<5;j++)rect(5+j,7-j,1,5+2*j,b);rect(12,7,1,4,ink);line(14,5,15,7,ink);line(15,8,15,11,ink);line(14,13,15,11,ink);break;
 case 'moon':oval(3,2,12,13,y);oval(7,1,10,10,'');rect(12,4,3,1,l);rect(13,3,1,3,l);rect(5,10,1,2,w);break;
 case 'play':for(let j=0;j<6;j++)rect(5,3+j,2+2*j,12-2*j,v);break;
 case 'bow':for(let i=0;i<6;i++)for(let x of [2+i,15-i])rect(x,4+Math.floor(i/2),1,10-2*Math.floor(i/2),i>3?r:p);rect(7,7,4,4,y);rect(3,5,2,1,w);rect(13,5,2,1,w);break;
 case 'paint':oval(2,3,14,12,h);oval(10,11,5,4,'');oval(4,6,3,3,r);oval(8,4,3,3,b);oval(11,7,3,3,v);oval(6,10,3,3,l);break;
 case 'hoop':oval(2,4,14,11,u);oval(2,3,14,10,p);oval(4,5,10,6,'');rect(5,4,3,1,w);break;
 case 'swim':for(let j of [9,13])for(let i=0;i<14;i++)rect(i+2,j+Math.round(Math.sin(i)),1,2,j===9?b:t);oval(7,2,6,6,y);break;
 case 'flag':rect(3,2,2,14,c);rect(5,3,5,6,p);rect(10,5,5,6,r);rect(7,4,1,3,w);break;
 }
 let groups={};
 for(let j=0;j<18;j++)for(let i=0;i<18;i++){
 let f=g[j][i];if(!f&&[g[j-1]?.[i],g[j+1]?.[i],g[j][i+1],g[j][i-1]].some(Boolean))f=ink;
 if(f)groups[f]=(groups[f]||'')+'M'+i+' '+j+'h1v1h-1z';
 }
 iconCache[type]=Object.entries(groups).map(([f,path])=>'<path fill="'+f+'" d="'+path+'"/>').join('');
 }
 return '<svg class="pix" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 18 18" shape-rendering="crispEdges">'+iconCache[type]+'</svg>';
}
