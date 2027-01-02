// Rétegezhető kapibara. A fej, a mancsok és az eszközök külön képkockát kapnak.
const coats=[
 ['#e99752','#ffbf75','#bf6337','#9e4b2d','#612e23'],
 ['#a7a5ba','#d2d7e4','#827c94','#6a647e','#3d344e'],
 ['#fff8df','#ffffff','#e3cda9','#ca9b7c','#6d4440'],
 ['#484259','#696280','#342d46','#716174','#201b2b'],
 ['#f2a7bf','#ffd3de','#d9809e','#bb6183','#6e3148'],
 ['#a5d3ef','#d5eefc','#78b1d6','#5b8fba','#2e4c6e'],
 ['#d6b088','#f1d6b0','#b98e63','#9a704b','#5a3f2a'],
 ['#c9b3ec','#e8ddfa','#a88dd4','#8b6fba','#4a3669']
];
function actor(ctx,p,mood='happy',act='',t=0,petting=false){
 const {box,oval,line,poly,at,star,heart,gem,ball,flower,sparkle,block,bow,toy,outfit,jewel}=pixel(ctx);
 const [base,hi,lo,nose,edge]=coats[p.fur]||coats[0],wear=p.wear;
 const cloth=wear[0]==null?null:shop[wear[0]]?.i,jewelry=wear[1]==null?null:shop[wear[1]]?.i;
 const sin=Math.sin,cos=Math.cos,pi=Math.PI,beat=sin(t*5),cycle=(t%1.6)/1.6;
 const is=k=>act===k;
 let x=49,y=23,lift=0,other=0,tilt=0;
 const rest=mood==='sleep',hungry=mood==='hungry'&&!petting&&act!=='brush';
 const g=pixel(ctx);
 if(is('rest')){y+=Math.round(1.4*sin(t*1.4));lift=-3+2*beat;other=lift;tilt=.025*sin(t*1.2)}
 if(rest){act='';y+=Math.round(1.6*Math.sin(t*2));sleepySky(g,t,wear[4]===79)}
 if(hungry){tilt=.023*sin(t*2.1)-.022}
 if(is('space')||is('balloon')){y-=9+Math.round(3*sin(t*2));tilt=.035*sin(t*2);other=-12;lift=-13}
 if(is('goalcelebrate')){const leap=Math.max(0,sin(t*2.7));y-=Math.round(leap*15);tilt=.045*sin(t*2.7);other=-18-leap*9;lift=-18-leap*9}
 if(is('space')){
  for(let i=0;i<18;i++)sparkle((i*53+7)%192,(i*31+9)%110,i%3?W:Y);
  block(135,y+53,24,31,T,2);block(139,y+57,15,20,B,1);box(142,y+60,8,3,W);
  for(let i=0;i<120;i++){const a=i*pi*2/120,cx=93+44*cos(a),cy=y+42+37*sin(a);box(cx,cy,3,3,T);box(cx,cy,1,1,W)}
  line(157,y+80,177,73,W,2);line(177,73,190,78,B,2)
 }
 if(is('balloon')){
  const drift=3*sin(t*2);
  for(let j=0;j<3;j++){
   const bx=19+j*19+drift,by=20+(j===1?-5:2)+2*sin(t*2+j);
   line(bx,by+13,74,y+79,W,2);oval(bx,by,10,14,[P,B,Y][j],2);oval(bx-3,by-5,2,4,W);
   poly([bx-3,by+12,bx+3,by+12,bx,by+16],[R,T,O][j])
  }
 }
 if(is('skating')){x+=16*sin(2*t);y-=7;tilt=.05*beat;box(0,108,192,36,'#a9ebff');lift=-17;other=-17}
 if(['pancake','magic','fish','guitar','piano','bouquet','plane','boardgame','dollhouse','brush','shower'].includes(act)){lift=-6+6*beat;other=-6*beat}
 if(is('tramp')){y-=Math.abs(sin(t*3))*21;lift=y-23;other=lift}
 if(is('dance')){x+=beat*10;lift=-10+beat*10;other=-10-beat*10;tilt=beat*.12}
 if(is('ball')){lift=-Math.max(0,cos(t*4))*12}
 if(is('keepup')){lift=-4;other=-4}
 if(is('bouquet'))x+=6;
 if(is('juggle')){lift=-7+beat*6;other=-7-beat*6;y+=beat*2}
 if(is('hoop')){x+=8*sin(t*7);tilt=.075*sin(t*7);lift=-13;other=-13}
 const arc=Math.min(33,(t%4)*16);
 if(is('paint')){lift=-13-8*sin(pi*arc/33)}
 if(is('garden')){lift=-7+3*beat}
 if(is('drum')){lift=-9+beat*8;other=-9-beat*8}
 if(is('swim')){x+=18*sin(t*2);y+=10+beat*2;other=6*beat;lift=-6*beat}
 if(is('ski')||is('skate')){x+=sin(2.4*t)*17;y-=is('skate')?9:4;lift=-11;other=-3;tilt=.095*cos(t*2.4)}
 if(is('ski')){
  poly([0,72,35,48,90,64,146,50,192,60,192,144,0,144],'#d2f3ff');poly([0,97,74,73,118,90,192,74,192,144,0,144],W);
  for(let i=0;i<30;i++)sparkle((i*37+t*35)%199-3,(i*17+t*16)%133,W)
 }
 if(is('swim')){box(0,89,192,55,'#33b5d8');for(let i=0;i<18;i++)box((13*i+22*t)%192,90+i%5*11,9,2,B)}
 if(!is('swim'))oval(x+51,124,49,6,is('ski')?'#8ecde6':'#437943aa');
 if(is('rest')){oval(136,119,27,9,'#8979b4');oval(133,117,19,6,'#c7b9ed');sparkle(151,88+Math.round(2*sin(t*1.4)),W)}
 if(is('tramp')){block(55,125,5,11,D);block(135,125,5,11,D);oval(97,124,50,8,D);oval(97,122,50,7,U,2);oval(97,121,45,5,B)}
 if(is('hoop'))oval(x+52,103,54,10,P,2);
 if(is('paint')){block(3,62,53,52,H,2);box(7,66,45,44,W);for(let i=0;i<5;i++)for(let j=0;j<arc;j++)box(12+j,86+i*4-10*sin(pi*j/33),2,4,[P,O,Y,G,B][i]);line(11,114,6,130,N,4);line(42,114,51,130,N,4)}
 ctx.save();ctx.translate(Math.round(x+50),Math.round(y+96));if(tilt)ctx.rotate(tilt);ctx.translate(-50,-96);
 // Far paws, haunches, garment and feet
 oval(53,73,36,26,base,2,edge);oval(53,74,34,23,lo);oval(50,67,33,23,base);
 oval(65,81,24,17,base,2,edge);oval(62,78,24,16,base);oval(51,85,32,14,lo);
 if(cloth!=null)outfit(cloth);
 for(let a of [31,70]){oval(a,96,12,6,nose,2,edge);oval(a-2,94,8,2,lo);box(a-6,97,2,4,edge);box(a,97,2,5,edge)}
 const arm=(a,l)=>{
  const left=a<45,k=left?-1:1;
  const u=a+k*Math.min(is('goalcelebrate')?20:9,-l*(is('goalcelebrate')?0.8:0.5)),v=87+l;
  line(a-7,65,u-7,v-4,edge,15);line(a-5,66,u-5,v-3,base,11);
  oval(u,v,8,7,nose,2,edge);oval(u,v-3,6,4,base);box(u-4,v+2,1,3,edge);box(u,v+2,1,3,edge);
  if(cloth!=null){const colors=['#327eab',R,Y,O,B,U,V,P,G,W,P,R,R,N,L,B,G,U,D,W,R,R];
   oval(a,67,10,9,colors[cloth],2);box(a-6,69,13,3,W)}
 };
 if(!hungry){arm(25,lift);arm(71,other)}else arm(24,-1+sin(t*2.2));
 const headY=rest?3:hungry?1+Math.round(1.3*sin(t*2.1)):Math.round(sin(t*2.8));
 at(0,headY,()=>{
  // Little ears and a wide rounded snout
  for(const a of [25,68]){oval(a,18,9,9,base,2,edge);oval(a,19,5,5,nose);box(a-4,12,6,2,hi)}
  oval(44,42,36,29,base,2,edge);
  oval(45,42,33,27,lo);oval(43,39,33,24,base);
  oval(54,48,23,16,base);oval(47,27,22,10,hi);oval(48,33,26,13,base);
  box(33,18,11,3,hi);box(27,21,6,2,hi);
  oval(25,49,23,19,nose,2,edge);oval(27,48,21,18,nose);
  for(let a of [12,25]){box(a,41,3,5,edge);box(a+1,41,3,2,edge)}
  if(hungry){box(18,56,2,2,edge);box(20,55,5,2,edge);box(25,56,2,2,edge);box(21,58,4,1,lo)}else if(petting||act){oval(22,56,5,3,D);box(16,53,13,2,D);oval(22,58,3,1,P)}else{line(16,54,19,57,edge,2);box(19,57,5,2,edge);line(24,56,26,54,edge,2)}
  oval(59,46,7,5,'#ff9b88');for(let j=0;j<3;j++)box(55+3*j,45,1,3,'#ea796c');
  if(rest||petting||t%4.5>4.33){
   line(50,36,53,39,edge,2);box(53,39,5,2,edge);line(58,38,60,36,edge,2)
  }else{
   if(p.fur===3)oval(55,35,6,6,hi);
   oval(55,35,5,5,'#301d29');box(53,32,3,3,W);box(57,37,1,1,H)
  }
  if(hungry){
   // Puha szemöldök, csillanás és egy apró könnycsepp.
   line(49,25,53,24,edge,2);line(54,25,59,27,edge,2);
   if(t%4.5<=4.33){
    oval(55,35,6,6,'#382133');oval(55,38,4,2,'#854654');
    box(51,31,4,4,W);box(52,30,2,1,W);box(57,36,2,2,W);
    const drop=41+Math.round(Math.max(0,Math.sin(t*2))*2);
    oval(58,drop,2,2,B);box(57,drop-1,2,1,W)
   }
  }
  if(wear[5]!=null)lashes(g,shop[wear[5]].i,rest||petting||t%4.5>4.33);
  if(wear[3]!=null)cap(g,shop[wear[3]].i)
 });
 if(jewelry!=null){
  if(jewelry>=18&&jewelry<=19&&wear[3]!=null){gem(49,75,jewelry===18?Y:B);sparkle(48,74,W)}
  else jewel(jewelry)
 }
 if(hungry){
   const theta=t*3.25,u=Math.round(48+8*cos(theta)),v=Math.round(85+4*sin(theta));
   if(cloth==null){oval(49,85,16,10,hi);oval(49,85,13,8,'#ffe7bd88')}
   // A jobb mancs a vállhoz kapcsolódva, lassan köröz a pocakon.
   const elbow=68+Math.round(2*cos(theta)),ey=80+Math.round(2*sin(theta));
   for(const [color,n] of [[edge,14],[base,10]]){
    const l=n/2;
    line(72-l,69-l,elbow-l,ey-l,color,n);
    line(elbow-l,ey-l,u-l,v-l,color,n)
   }
   if(cloth!=null){const colors=['#327eab',R,Y,O,B,U,V,P,G,W,P,R,R,N,L,B,G,U,D,W,R,R];
    oval(72,69,9,8,colors[cloth],2);box(66,72,12,2,W)}
   oval(u,v,8,6,nose,2,edge);oval(u+1,v-1,6,4,base);box(u-6,v-1,3,1,edge);box(u-6,v+2,3,1,edge);
   box(u,v-4,4,1,hi);
 }
 if(is('ski')){
  for(let a of [14,83]){line(a,68,a+12,104,D,2);box(a+7,99,10,2,U)}
  for(let j=0;j<2;j++){let v=101+5*j;line(1+j*9,v-4,9+j*9,v,D,4);block(8+j*9,v,87,5,j?B:R)}
 }
 if(is('skate')){for(let a of [22,79])oval(a,107,5,5,Y,2);block(5,100,92,6,P,2);line(5,100,0,95,D,3);line(96,100,101,95,D,3)}
 if(is('drum')){toy(7,48,95);line(24,85+lift,45,90+lift,D,2);line(70,85+other,52,90+other,D,2);oval(45,90+lift,3,3,Y,1);oval(52,90+other,3,3,Y,1)}
 if(is('paint')){let a=12+arc-x,b=94-10*sin(pi*arc/33)-y;line(24,88+lift,a,b,N,3);oval(a,b,4,3,[P,Y,G,B][Math.floor(t*4)%4],1)}
 if(is('garden')){
  block(-3,74+lift,23,17,B,2);block(1,69+lift,15,7,T,2);line(1,84+lift,-11,78+lift,T,4);heart(7,82+lift);
  for(let i=0;i<6;i++)oval(-13+i%3*3,76+(i*11+t*40)%19,1,2,B)
 }
 if(is('bubbles')){line(16,85,2,61,V,2);oval(1,59,5,5,B,2)}
 ctx.restore();
 if(is('tramp')){sparkle(40,78+y,Y);sparkle(153,64+y,P)}
 if(is('dance')){for(let i=0;i<5;i++)star(34+i*31,19+7*Math.sin(t*5+i),[P,B,Y,G,L][i])}
 if(is('garden')){for(let j=0;j<3;j++){let z=120-10*Math.min(1,t/2)+sin(j+t)*3;box(25+j*11,z,2,128-z,V);flower(25+j*11,z,[P,Y,L][j])}}
 if(is('juggle'))for(let j=0;j<3;j++){let a=t*3.4+j*2*pi/3;oval(95+57*cos(a),92-80*Math.abs(sin(a)),7,7,[P,Y,B][j],1);oval(93+57*cos(a),90-80*Math.abs(sin(a)),2,2,W)}
 if(is('hoop')){for(let i=-54;i<=54;i++)box(x+50+i,102+9*Math.sqrt(1-(i/54)**2)+i*.12*beat,3,4,i%8<3?P:Y)}
 if(is('bubbles'))for(let j=0;j<8;j++){let f=(j/8+t*.5)%1,a=51-35*f+9*sin(t*4+j),b=83-81*f;oval(a,b,3+j%5,3+j%5,'#b3edff9e',1,W);box(a-2,b-2,2,2,W)}
 if(is('swim')){for(let j=-1;j<11;j++){oval(j*23+beat*4,111+sin(j+t*4)*3,15,6,W);oval(j*23+beat*4,114+sin(j+t*4)*3,16,7,B)}box(0,116,192,28,B);for(let j=0;j<5;j++)sparkle((30*j+27*t)%192,124+j%2*9,W)}
 if(is('skate'))for(let j=0;j<4;j++)box(18+j*4,91+j*7,12+5*beat,2,W);
 extraMove(g,act,t,x,y,{base,nose,edge});
 if(wear[2]!=null){
  const aa=shop[wear[2]].i;
  if(aa>=20&&aa<=27){oval(165,129,15,3,'#48273555');at(165,113,()=>companion(g,aa-20,t,rest))}
  else{oval(162,126,16,3,'#47713d88');toy(aa,162,112)}
 }
 if(petting)for(let j=0;j<4;j++)heart(44+34*j,39-32*cycle+[0,-7,4,-3][j],j%2?P:R);
}
function itemArt(canvas,id){
 const ctx=canvas.getContext('2d'),g=pixel(ctx),i=shop[id];
 ctx.imageSmoothingEnabled=false;
 if(i.group===0){ctx.translate(-9,-32);ctx.scale(.8,.8);g.outfit(i.i)}
 else if(i.group===1){
  if(i.i<=10||i.i===21){ctx.translate(-17,-31);g.jewel(i.i)}
  else{ctx.scale(2,2);ctx.translate(i.i<18?-57:-25,i.i<14?-7:i.i<18?-12:6);if(i.i===20)ctx.setTransform(1.35,0,0,1.35,-25,-2);else if(i.i>=18)ctx.setTransform(1.35,0,0,1.35,-25,17);g.jewel(i.i)}
 }else if(i.group===2){
  if(i.i>=20&&i.i<=27){ctx.translate(32,38);ctx.scale(1.45,1.45);companion(g,i.i-20,.2)}
  else{ctx.scale(2,2);g.toy(i.i,16,16)}
 }else if(i.group===3){ctx.translate(-12,28);cap(g,i.i)}
 else if(i.group===5){ctx.scale(2,2);ctx.translate(-42,-18);g.oval(55,35,5,5,D);g.box(53,32,3,3,W);lashes(g,i.i)}
}
