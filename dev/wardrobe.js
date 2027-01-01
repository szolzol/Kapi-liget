// A fej díszei a szemhez és a fejtetőhöz igazodnak.
function cap(g,i){
 const {oval:o,box:b,block:k,line:l,poly:q,flower,star,heart,gem}=g;
 if(i===0){o(39,7,9,10,R,2);o(48,7,9,10,R,2);o(43,7,10,9,R);b(37,3,4,4,W);l(43,0,45,-6,N,2);o(50,-5,5,3,G,1);return}
 if(i===1){o(44,7,22,10,W,2);k(25,10,39,7,T,2);star(44,7);return}
 if(i===2){o(44,11,21,13,G,2);for(let x of [32,56]){o(x,0,7,7,G,1);o(x,-1,5,5,W);o(x,-1,3,3,D);b(x-1,-3,2,2,W)}k(20,12,48,5,V);b(41,7,6,2,D);return}
 if(i===3){o(44,9,20,16,R,2);o(44,-8,6,5,W,1);for(let x=28;x<=60;x+=8)b(x,6,4,6,P);k(22,11,44,7,W,2);return}
 if(i===4){o(44,9,19,13,Y,2);b(26,7,36,6,R);o(44,15,32,5,Y,2);flower(63,11,W);return}
 if(i===5){q([26,14,39,-13,55,-16,48,-10,62,14],D);q([29,13,40,-11,52,-14,46,-10,59,13],U);o(44,14,27,5,U,2);b(30,8,28,5,L);star(43,0);gem(45,11,Y);return}
 if(i===6||i===9){
  for(let x of [32,56]){
   if(i===6){o(x,0,6,15,W,2);o(x,0,3,11,P)}
   else{q([x-9,11,x-7,-7,x+11,8],D);q([x-5,8,x-5,-2,x+6,7],P)}
  }
  o(44,13,22,8,i===6?W:D,2);o(44,14,3,2,P);return
 }
 if(i===10){o(44,9,22,14,B,2);o(44,10,19,11,T);q([26,13,63,13,72,17,20,17],D);q([27,13,63,13,70,16,22,16],B);o(43,8,7,7,W,1);q([41,4,46,7,41,10],R);return}
 if(i===11){o(44,9,22,14,L,2);o(44,8,18,11,U);q([27,13,62,13,71,17,20,17],D);q([28,13,62,13,69,16,22,16],L);for(const [x,y] of [[36,6],[51,4],[57,10]]){o(x,y,3,3,Y,1);l(x+2,y+2,46,9,W,1)}star(44,8,Y);return}
 if(i===12){o(39,7,9,9,'#ffb075',2);o(48,7,9,9,'#ffb075',2);o(44,8,9,8,'#ffc091');b(37,3,4,3,W);l(44,0,46,-5,N,2);o(51,-4,5,3,G,1);return}
 o(44,9,22,14,i===7?P:R,2);
 if(i===7){for(const x of [32,40,48,56]){o(x,9,5,5,R);o(x-1,8,4,4,P);b(x-1,6,2,2,W)}o(49,-4,8,4,V,1);o(38,-4,8,4,G,1)}
 else{for(const x of [30,44,58])o(x,x===44?2:8,4,4,W)}
 k(22,13,45,5,W)
}
function lashes(g,i,closed=false){
 const {line:l,oval:o,box:b,sparkle}=g,f=[P,L,B,'#f95975','#43d9a1',Y,'#25202b'][i];
 const dy=closed?5:0;
 for(let a=0;a<3;a++)l(57+a*2,32+dy+a,58+a*3,27+dy+a*2,D,2);
 l(52,30+dy,58,29+dy,f,2);l(58,29+dy,63,33+dy,f,2);
 if(i===0||i===3){o(64,39,2,2,f);o(67,36,2,2,f)}
 else if(i===5||i===2)sparkle(67,39,f);else b(63,38,3,2,f)
}
// Hat mozgó társ az Extrák között.
function companion(g,i,t,sleep=false){
 const {oval:o,box:b,poly:q,line:l,sparkle,at}=g;
 const beat=Math.sin(t*4+i),jump=sleep?0:Math.max(0,beat)*[6,2,2,10,4,1,7,5][i];
 const f=[W,'#eeaa66','#e59546',G,Y,W,'#965934','#7bcce5'][i],ear=[W,N,'#e59546',G,O,D,'#d58a55',Y][i];
 if(i===6){
  at(0,-jump,()=>{
   l(6,8,13,3,D,3);o(14,2+Math.sin(t*4)*3,5,5,f,1);o(0,9,9,8,f,1);o(0,-4,12,10,f,1);
   o(-7,-5,5,5,ear,1);o(7,-5,5,5,ear,1);o(0,-3,7,6,H,1);
   for(const x of [-4,4]){o(x,-6,2,2,D);o(x,-7,1,1,W)}
   l(-4,3,-8,8,D,3);l(4,3,8,8,D,3);o(-7,9,4,3,ear,1);o(7,9,4,3,ear,1);
   l(-5,15,-9,16,D,2);l(5,15,9,16,D,2);l(-2,1,2,1,D,1)
  });return
 }
 if(i===7){
  const wing=Math.sin(t*10);
  at(0,-jump,()=>{
   o(0,3,9,12,B,1);o(0,-6,7,7,Y,1);o(-7,3,6,9,wing>0?T:B,1);o(7,3,6,9,wing<0?T:B,1);
   q([6,-7,13,-4,6,-2],O);o(-2,-7,2,2,D);o(-3,-8,1,1,W);
   l(-3,13,-5,17,D,1);l(3,13,5,17,D,1);l(-6,8,-11,5,B,2);l(6,8,11,5,B,2)
  });return
 }
 at(0,-jump,()=>{
  if(i===1||i===2){l(8,9,17,5,D,4);l(17,5,17+beat*3,-5,D,4);l(9,10,18,6,f,2);l(18,6,18+beat*3,-4,W,2)}
  o(0,8,10,8,f,1);o(-1,8,6,6,W);for(const x of [-7,6])o(x,14,4,2,f,1);
  if(i===4){o(-10,6+beat*3,4,5,O,1);o(10,6-beat*3,4,5,O,1);l(0,-13,-3,-18,O,2)}
  for(const x of [-8,8]){
   if(i===0){o(x,-15,4,10,W,1);o(x,-15,2,7,P)}
   if(i===2){q([x-5,-8,x-3,-19,x+6,-10],D);q([x-3,-10,x-2,-16,x+4,-10],P)}
   if(i===5)o(x,-12,5,5,D);
  }
  o(0,-4,12,10,f,1);
  if(i===1)for(const x of [-11,11])o(x,-4+beat*1.6,4,7,N,1);
  if(i===2)for(let x=-4;x<5;x+=4)b(x-1,-13,2,4,N);
  for(const x of [-5,5]){
   let y=i===3?-12:-5;
   if(i===3)o(x,y,5,5,W,1);
   if(i===5)o(x,y,4,4,D);
   if(sleep||t%3.8>3.64)b(x-2,y,5,1,i===5?W:D);
   else{o(x,y,2,2,D);b(x-1,y-1,1,1,W)}
   b(x-1+(x>0?2:-2),0,3,2,P)
  }
  if(i===4)o(0,0,3,2,O,1);else if(i===3){b(-3,1,7,1,D);b(0,2,3,1,P)}
  else{o(0,-1,1,1,i===0?P:D);b(-1,1,3,1,D)}
 })
}
function sleepySky(g,t,room){
 const {oval:o,box:b,sparkle}=g;
 if(!room){o(28,21,11,11,'#fff5b3');o(32,18,9,9,'#303567');}
 for(let i=0;i<14;i++){const x=(i*67+11)%191,y=(i*41+8)%43;
  if((x<46||x>138)&&Math.sin(3*t+i)>.2)sparkle(x,y,'#fff8cd')}
 for(let i=0;i<3;i++){
  const u=(t*.33+i/3)%1,x=Math.round(127+31*u),y=Math.round(54-42*u),z=u>.62?3:2;
  for(let m of [1,0]){
   const f=m?'#2a2449':'#fffbe8';
   for(let j=0;j<5;j++)for(const v of [[j,0],[j,4],[4-j,j]])b(x+v[0]*z-m,y+v[1]*z-m,z+2*m,z+2*m,f)
  }
 }
}
function extraMove(g,id,t,actorX=49,actorY=23,fur={base:N,nose:N,edge:D}){
 const {oval:o,box:b,block:k,poly:q,line:l,star,sparkle,flower,at,ball}=g,s=Math.sin(t*5);
 if(id==='ball'){
  const u=(t%1.35)/1.35,h=4*u*(1-u),bx=47+4*Math.sin(u*Math.PI),by=117-42*h;
  o(bx,129,12-5*h,3,'#47713d88');ball(bx,by,11,P);
  if(u<.12||u>.88){b(bx-14,126,5,2,W);b(bx+10,126,5,2,W)}
 }
 if(id==='keepup'){
  const u=(t%1.4)/1.4,flight=Math.sin(Math.PI*u),kick=Math.max(0,1-Math.min(u,1-u)/.16);
  const bx=actorX+5-26*flight,by=actorY+79-42*flight;
  const kneeX=actorX+23-3*kick,kneeY=actorY+88-5*kick;
  const footX=actorX+18-7*kick,footY=actorY+97-9*kick;
  l(actorX+28,actorY+83,kneeX,kneeY,fur.edge,11);l(actorX+30,actorY+84,kneeX+2,kneeY+1,fur.base,7);
  l(kneeX,kneeY,footX,footY,fur.edge,10);l(kneeX+2,kneeY+1,footX+2,footY+1,fur.base,6);
  o(footX,footY,8,5,fur.nose,1,fur.edge);o(footX+1,footY-2,5,2,fur.base);b(footX-5,footY,2,2,fur.edge);
  o(bx,129,9-4*flight,2,'#47713d88');ball(bx,by,8,B);
  if(kick>.8){b(bx-8,by+9,4,2,Y);b(bx+3,by+10,3,2,W)}
 }
 if(id==='boardgame'){
  k(17,113,158,17,N,2);k(23,105,146,11,H,2);k(28,94,88,28,'#fff2ce',2);
  for(const [x,y,f] of [[32,97,R],[103,97,Y],[32,112,B],[103,112,G]]){k(x,y,9,7,f,1);o(x+4,y+3,1,1,W)}
  for(let j=0;j<10;j++){o(43+j*6,99,2,2,j<5?R:Y,1);o(43+j*6,115,2,2,j<5?B:G,1)}
  for(let j=0;j<4;j++){const x=48+j*16+(j===0?Math.floor(t*1.6)%3*5:0);o(x,107,3,3,[R,Y,B,G][j],1);b(x-1,104,2,1,W)}
  const dy=Math.abs(Math.sin(t*3))*5;k(136,91-dy,13,13,W,2);
  for(const [x,y] of [[139,94],[145,94],[142,97],[139,100],[145,100]])b(x,y-dy,2,2,D);
  l(121,98,136,100-dy,N,5);o(133,99-dy,5,4,H,1)
 }
 if(id==='goalcelebrate'){
  const leap=Math.max(0,Math.sin(t*2.7));
  for(let j=0;j<12;j++){const x=12+j*15,y=12+(j*19+t*22)%82;b(x,y,3,5,[Y,P,W,B,G,L][j%6])}
  o(98,130,30-8*leap,4,'#47713d88');
  for(const dx of [-1,1]){l(98+dx*45,110,98+dx*57,103-leap*8,W,2);l(98+dx*47,118,98+dx*60,115,Y,2)}
 }
 if(id==='dollhouse'){
  q([3,91,30,66,59,91],D);q([7,90,30,70,55,90],P);k(8,90,45,38,'#f4d8ba',2);
  k(12,94,15,12,B,2);k(34,94,15,12,B,2);l(19,95,19,104,W);l(41,95,41,104,W);
  k(12,110,15,13,L,2);k(34,110,15,13,G,2);k(27,92,5,33,N,1);k(10,106,41,4,W,1);
  const dx=61+Math.round(6*Math.sin(t*2)),dy=116-Math.round(3*Math.abs(Math.sin(t*2)));
  o(dx,dy+5,5,5,L,1);o(dx,dy-3,5,5,H,1);o(dx-2,dy-4,1,1,D);o(dx+2,dy-4,1,1,D);b(dx-2,dy-8,5,2,N);
  l(75,106,dx+5,dy,N,5);o(dx+5,dy,4,3,H,1)
 }
 if(id==='guitar'){
  o(106,108,18,14,'#dc6732',2);o(91,104,11,10,O,2);
  l(92,100,47,83,D,7);l(94,103,48,86,N,3);k(42,80,11,10,H);
  o(102,106,6,6,D);for(let a=-1;a<=1;a++)l(48,85+a*2,113,109+a*2,W);
  o(113,102+6*s,6,5,N,1);o(72,95,5,5,N,1);
  for(let j=0;j<3;j++){const v=(j/3+t*.52)%1,x=131+23*v,y=95-58*v;let f=[Y,P,W][j];o(x,y,3,2,f,1);b(x+2,y-9,2,9,f);b(x+3,y-9,4,3,f)}
 }
 if(id==='piano'){
  k(27,96,133,27,U,2);k(32,101,123,17,D,1);
  for(let j=0;j<14;j++){k(34+j*8,103,8,14,j===Math.floor((t*4)%14)?Y:W,1);if(j%7!==2&&j%7!==6)b(39+j*8,103,4,8,D)}
  for(let x of [35,148])k(x,123,6,10,N);
  o(76,101+3*Math.sin(t*5),7,4,N,1);o(116,101-3*Math.sin(t*5),7,4,N,1);
  for(let j=0;j<3;j++){const u=(t*.35+j/3)%1,x=145+j*10,y=77-u*29;o(x,y,3,2,[P,Y,B][j],1);l(x+2,y,x+2,y-7,[P,Y,B][j],2)}
 }
 if(id==='fish'){
  o(34,124,32,10,B,1);l(76,110,35,48+s*4,N,3);l(35,49+s*4,24,109+s*11,W);
  at(24,111+s*11,()=>{q([-6,0,-13,-5,-13,5],O);o(0,0,8,5,O,1);b(3,-2,2,2,D)});sparkle(48,119,Y);
 }
 if(id==='magic'){
  l(74,108,37,77+s*6,D,4);star(39,78+s*6,Y);
  for(let i=0;i<9;i++){let u=(t*.5+i/9)%1;sparkle(34+18*Math.sin(i+u*3),80-u*70,[P,Y,L,W][i%4])}
 }
 if(id==='pancake'){
  const u=(t%2)/2,h=4*u*(1-u),px=35+3*Math.sin(u*Math.PI),py=105-43*h;
  l(75,104,52,111,D,7);l(75,104,52,111,N,3);o(40,112,21,6,D);o(40,109,19,4,T);
  o(px,py,13,Math.max(1,Math.round(4*Math.abs(Math.cos(u*Math.PI)))),H,1);
  if(h>.3){b(px-6,py-1,3,2,O);b(px+4,py,2,2,O)}
  for(let j=0;j<2;j++){const a=(t*.5+j*.5)%1;l(21+j*13,103-a*14,24+j*13,98-a*14,W,1)}
 }
 if(id==='plane'){
  let u=(t*.36)%1,x=71-66*u+101*u*u,y=107-92*Math.sin(u*1.85);
  at(x,y,()=>{q([-15,-2,14,-9,4,10,-1,3],D);q([-12,-2,12,-8,4,8,-1,2],W);q([-3,2,12,-8,2,4],B)});
  for(let i=0;i<3;i++)b(x-i*6-7,y+6+i*4,4,2,W)
 }
 if(id==='skating'){
  const dx=16*Math.sin(2*t);for(const x of [80,119]){k(x-12+dx,111,24,11,L,2);l(x+dx,121,x+dx,125,D,3);k(x-15+dx,124,28,4,W)}
  for(let i=0;i<4;i++)b(18+i*24+dx,132+i%2*4,15,2,W)
 }
 if(id==='space'){
  o(22,72,13,13,'#a484eb',2);o(18,68,4,4,U);l(6,80,40,63,Y,2);
  o(167,27,9,9,O,1);o(164,24,3,3,Y);for(let j=0;j<4;j++)sparkle(145+j*13,45+5*Math.sin(j+t*3),W)
 }
 if(id==='bouquet'){
  const u=(t%2.4)/2.4,place=Math.min(1,u/.55),ease=place*place*(3-2*place);
  const fx=31+27*ease,fy=96-3*Math.sin(Math.PI*ease);
  k(9,124,75,7,N,2);k(15,130,6,9,D,1);k(72,130,6,9,D,1);
  k(17,111,21,14,T,2);b(19,114,17,2,B);
  for(const [x,y,c] of [[21,101,W],[36,99,L]]){l(27,117,x,y,V,2);flower(x,y,c)}
  for(const [x,y,c] of [[45,98,P],[54,93,Y],[66,98,R]]){l(57,120,x,y,V,2);flower(x,y,c)}
  l(57,120,fx,fy,V,2);flower(fx,fy,L);
  q([42,108,72,108,63,123,51,123],D);q([44,109,70,109,62,121,52,121],H);
  l(49,111,64,118,O,2);
  if(u>=.55)g.bow(57,115,P);
  const hx=u<.55?fx+2:60+3*Math.sin((u-.55)*Math.PI*4),hy=u<.55?fy+15:115;
  l(actorX+21,actorY+73,actorX+10,actorY+80,fur.edge,11);
  l(actorX+23,actorY+74,actorX+12,actorY+81,fur.base,7);
  l(actorX+10,actorY+80,hx,hy,fur.edge,10);l(actorX+12,actorY+81,hx+2,hy+1,fur.base,6);
  o(hx,hy,6,4,fur.nose,1,fur.edge);o(hx+1,hy-2,4,2,fur.base)
 }
 if(id==='brush'){
  const dx=Math.round(3*Math.sin(t*8));
  at(actorX,actorY,()=>{
   l(25,67,15+dx,75,fur.edge,13);l(26,68,16+dx,75,fur.base,9);
   o(16+dx,75,7,5,fur.base,1,fur.edge);l(15+dx,73,21+dx,58,D,5);l(15+dx,72,21+dx,58,T,3);
   k(16+dx,54,13,4,B,1);for(let j=0;j<4;j++)b(18+dx+j*3,52,2,3,W);
   o(20,56,4,3,W);o(25,54,3,2,W);o(15,53,2,2,W);
   for(let j=0;j<3;j++){const u=(t*.45+j/3)%1;o(10+j*5,51-u*13,1+j%2,1+j%2,'#d7f8ff',1,W)}
  })
 }
 if(id==='shower'){
  k(143,17,7,93,T,2);k(107,14,43,7,T,2);k(101,20,20,6,B,1);
  for(let j=0;j<9;j++){const x=104+j*2,y=29+(j*13+t*38)%65;b(x,y,2,5,j%2?B:W)}
  for(let j=0;j<5;j++){const x=70+j*12,y=78+(j*7+t*16)%25;o(x,y,3+j%2,3+j%2,'#d7f8ff',1,W)}
  k(60,125,81,5,T,1);for(let j=0;j<5;j++)b(67+j*14,123,7,2,B)
 }
}
