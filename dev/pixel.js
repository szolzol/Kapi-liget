// A kabala, az öltözék és a mozdulatok közös, egész pixeles rajzolója.
const D='#442435',W='#fffbed',P='#ff789c',R='#e24156',Y='#ffcf39',O='#f78030',B='#69d9fc',T='#287baf',L='#be8bff',U='#8452b5',G='#87dc72',V='#248966',H='#ffcf95',N='#b86538';
function pixel(ctx){
 let c=ctx; c.imageSmoothingEnabled=false;
 const round=Math.round;
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))}
 function line(x,y,a,b,f,n=1){
  let t=Math.max(1,Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))));
  for(let i=0;i<=t;i++)box(x+(a-x)*i/t,y+(b-y)*i/t,n,n,f)
 }
 function oval(x,y,r,h,f,edge=0,col=D){
  x=round(x);y=round(y);r=round(r);h=round(h);
  for(let j=-h;j<=h;j++){let i=Math.floor((r+.48)*Math.sqrt(1-(j/(h+.48))**2));box(x-i,y+j,i*2+1,1,edge?col:f)}
  if(edge&&r>=edge&&h>=edge)oval(x,y,r-edge,h-edge,f)
 }
 function block(x,y,w,h,f,e=1){box(x,y,w,h,D);box(x+e,y+e,w-2*e,h-2*e,f)}
 function poly(arr,f){
  let ys=arr.filter((_,i)=>i%2);
  for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
   let xs=[];
   for(let i=0;i<arr.length;i+=2){let j=(i+2)%arr.length;let a=arr[i+1],b=arr[j+1];
    if((a<=y&&b>y)||(b<=y&&a>y))xs.push(round(arr[i]+(arr[j]-arr[i])*(y-a)/(b-a)))}
   xs.sort((a,b)=>a-b);for(let n=0;n<xs.length;n+=2)box(xs[n],y,xs[n+1]-xs[n]+1,1,f);
  }
 }
 function at(x,y,fn){c.save();c.translate(round(x),round(y));fn();c.restore()}
 function heart(x,y,k=P){at(x,y,()=>{oval(-2,-1,2,2,k);oval(2,-1,2,2,k);poly([-4,0,4,0,0,5],k);box(-3,-2,2,1,W)})}
 function sparkle(x,y,k=Y){box(x-3,y,7,1,k);box(x,y-3,1,7,k);box(x-1,y-1,3,3,k);box(x,y,1,1,W)}
 function star(x,y,k=Y){at(x,y,()=>{poly([0,-5,2,-2,5,-2,3,1,3,4,0,3,-3,4,-3,1,-5,-2,-2,-2],k);box(-1,-2,1,2,W)})}
 function flower(x,y,k=W){for(let i=0;i<5;i++)oval(x+3*Math.sin(i*1.257),y-3*Math.cos(i*1.257),2,2,k);oval(x,y,2,2,Y)}
 function bow(x,y,k){at(x,y,()=>{for(const t of [-1,1]){oval(t*5,0,5,5,k,1);line(2*t,0,5*t,2,D);box(t*6-1,-3,3,1,W)}oval(0,0,3,3,Y,1)})}
 function gem(x,y,f){at(x,y,()=>{poly([0,-6,6,0,0,7,-6,0],D);poly([0,-4,4,0,0,5,-4,0],f);box(-1,-2,2,3,W)})}
 function ball(x,y,r=10,main=P){
  oval(x,y,r,r,W,1);
  for(let j=1-r;j<r;j++)for(let i=1-r;i<r;i++){
   if(i*i+j*j<(r-.7)**2){let a=(Math.atan2(j+2,i+2)+Math.PI)*3/Math.PI;box(x+i,y+j,1,1,[Y,W,main,W,B,W][Math.floor(a)%6])}
  }
  oval(x-2,y-2,2,2,Y);box(x-4,y-5,3,2,W)
 }
 function face(x,y){box(x-4,y-1,2,2,D);box(x+2,y-1,2,2,D);box(x-1,y+2,2,1,D)}
 function toy(i,x,y){
  at(x,y,()=>{
   switch(i){
    case 0:ball(0,0,12);break;
    case 1:case 13:{
     let f=i===1?H:W;
     for(let q of [-1,1]){oval(6*q,-9,4,i===1?4:7,f,1);oval(6*q,-9,2,i===1?2:4,P)}
     oval(0,5,8,7,f,1);oval(0,-3,10,8,f,1);oval(0,0,4,3,W);face(0,-3);box(-1,-1,2,1,D);
     for(const q of [-1,1])oval(6*q,10,4,3,f,1);break}
    case 2:case 3:case 19:{
     let f=[R,B,R][i===19?2:i-2];
     block(-12,-1,25,10,f);block(-9,-7,14,8,f);box(-7,-5,5,4,W);box(0,-5,4,4,W);box(9,1,3,3,Y);
     if(i===2){block(7,-8,4,8,D);block(6,-9,6,3,Y);block(-11,-9,18,3,G)}
     if(i===19){block(-12,-11,25,4,H);for(let j=-10;j<13;j+=4)box(j,-10,2,2,D);box(-11,3,16,2,W)}
     for(let q of [-7,7]){oval(q,8,4,4,D);oval(q,8,2,2,W)}break}
    case 4:oval(1,5,11,7,Y,1);oval(-3,-3,8,8,Y,1);block(-14,-2,7,4,O);box(-7,-5,2,2,D);oval(4,5,5,3,O);box(-3,-1,3,2,P);break;
    case 5:poly([-11,11,-8,0,0,-12,9,0,12,11,0,7],D);poly([-9,9,-7,1,0,-9,7,1,9,9,0,4],R);oval(0,-1,6,12,W,1);box(-4,-10,9,3,R);oval(0,-2,4,4,B,1);box(-3,9,7,3,R);break;
    case 6:for(let [x1,y1,f] of [[-12,0,P],[0,0,B],[-6,-11,Y]]){block(x1,y1,12,12,f);box(x1+2,y1+2,8,2,W);box(x1+5,y1+5,3,4,D)}break;
    case 7:block(-11,-3,23,14,R);for(let j=-10;j<10;j+=5){line(j,7,j+3,-2,Y);line(j+3,-2,j+5,7,Y)}box(-10,8,21,2,B);oval(0,-4,11,4,H,1);line(-12,-12,-2,-4,D,2);line(12,-12,3,-4,D,2);break;
    case 8:poly([-13,4,13,4,8,12,-8,12],D);poly([-11,5,11,5,7,10,-7,10],T);box(-1,-12,2,16,D);poly([1,-11,11,2,1,2],R);poly([-2,-7,-10,2,-2,2],W);box(-7,6,14,1,W);break;
    case 9:poly([-11,1,11,1,0,14],D);poly([-9,2,9,2,0,11],P);oval(0,0,12,5,Y,1);oval(0,-2,9,3,B);block(-2,-10,5,9,L);break;
    case 10:line(0,4,5,12,D);bow(5,11,P);poly([0,-13,10,-4,0,9,-10,-4],D);poly([0,-11,8,-4,0,7,-8,-4],Y);poly([0,-11,8,-4,0,-4],R);poly([-8,-4,0,7,0,-4],T);break;
    case 11:line(0,2,3,12,D);oval(0,-4,8,10,P,1);oval(-3,-8,2,3,W);box(-1,6,3,2,R);break;
    case 12:block(-7,0,15,12,T);block(-10,-9,21,12,B);block(-7,-6,15,6,D);box(-4,-4,2,2,Y);box(3,-4,2,2,Y);line(0,-12,0,-9,D);oval(0,-12,2,2,R,1);for(let q of [-9,9])block(q-1,4,3,6,H);heart(0,7,P);break;
    case 14:poly([-14,1,-7,-3,-2,-3,5,-12,8,-12,5,-3,10,-3,12,-7,14,-7,14,4,6,4,8,12,4,12,-3,4,-11,4],D);box(-11,-2,24,5,Y);box(-8,-2,4,3,B);poly([0,-2,5,-11,7,-11,4,-2],R);poly([-2,3,5,11,7,11,4,3],R);break;
    case 15:line(-8,11,4,-4,D,4);line(-7,11,5,-4,U,2);oval(5,-5,7,7,P,1);star(5,-5);sparkle(-7,-6);sparkle(10,6);break;
    case 16:box(-1,-1,3,15,N);for(let f of [P,Y,B,G]){poly([0,-2,5,-11,-4,-11],D);poly([0,-3,4,-10,-3,-10],f);c.rotate(Math.PI/2)}oval(0,0,3,3,W,1);break;
    case 17:for(let q of [-11,4]){block(q,-7,8,19,H);block(q-1,-9,10,4,Y);box(q+3,-3,2,4,D)}block(-5,0,11,12,O);oval(0,8,3,4,D);box(-1,-13,2,13,D);box(1,-13,6,4,P);break;
    case 18:for(let q of [-7,7]){oval(q,8,5,4,V,1);oval(q,-6,5,5,G,1)}oval(0,2,11,9,G,1);for(let q of [-7,7]){oval(q,-6,3,3,W);box(q-1,-7,2,3,D)}box(-3,4,7,1,D);box(-8,2,3,2,P);box(6,2,3,2,P);break;
   case 28:poly([-12,2,0,-13,12,2],D);poly([-9,1,0,-11,9,1],G);poly([-7,-5,0,-15,7,-5],D);poly([-5,-5,0,-12,5,-5],G);block(-3,3,6,9,N);for(const [x,y,f] of [[-5,-3,R],[4,-1,Y],[-1,5,B],[5,4,P]])oval(x,y,2,2,f,1);star(0,-14,Y);break;
   case 29:block(-7,-13,14,26,D,2);block(-5,-10,10,18,B,1);box(-3,-8,3,2,W);oval(0,10,2,2,W);break;
   case 30:poly([-12,-10,12,-10,9,7,-9,7],D);poly([-9,-7,9,-7,7,4,-7,4],B);block(-15,8,30,4,D,1);for(let x=-11;x<12;x+=5)box(x,9,3,1,W);break;
   case 31:block(-11,-11,22,18,D,2);block(-8,-8,16,12,B,1);for(let x=-5;x<6;x+=5)box(x,-5,2,2,[P,Y,G][(x+5)/5]);block(-3,8,6,4,N);block(-9,12,18,3,D,1);block(13,-6,5,18,D,1);box(14,-2,3,2,R);break;
   case 32:block(-11,-13,22,26,D,2);block(-8,-9,16,18,L,1);oval(0,11,2,2,W);star(0,0,B);break;
   case 33:poly([-12,4,12,4,8,11,-8,11],D);poly([-10,5,10,5,7,9,-7,9],T);box(-1,-12,2,16,D);poly([1,-11,9,1,1,1],W);box(-6,6,9,1,B);break;
   }
  })
 }
 const clothColors=[
 [T,B,W],[R,P,W],[O,Y,D],['#e68624',Y,W],[T,'#549df5',Y],[U,L,Y],[V,G,W],[U,P,W],[V,'#62ca99',Y],[T,W,T],[P,W,B],[R,W,G],[R,'#ff6165',W],[N,O,H],[U,L,P],[T,B,W],[V,'#98e6cd',W],['#483596',U,Y],[D,'#60516f',W],[T,'#f0eef9',B], [V,W,G],[R,'#ff9bb5',W],['#1f2748','#3a4a7e',W]];
 function outfit(i){
  if(i==null)return;
  const [sh,f,g]=clothColors[i];
  const skirt=[1,7,9,14,16].includes(i),a=skirt?13:17,b=skirt?94:90;
  poly([a,92,17,75,25,59,62,47,80,54,88,67,b,92,77,97,30,97],D);
  poly([a+2,91,19,75,26,61,62,49,79,56,86,67,b-2,91,76,95,31,95],sh);
  poly([a+3,88,20,73,28,61,62,50,78,56,84,67,b-6,88,75,92,32,92],f);
  if(skirt){box(22,79,66,3,sh);for(let j=21;j<88;j+=9)line(j,83,j-2,91,sh,2);box(24,92,60,2,g)}
  if([0,2,10,12,15].includes(i))for(let j=0;j<3;j++)box(23,69+j*8,62,4,i===10?[P,Y,G][j]:g);
  if([1,5,7,11,16].includes(i))for(let y of [70,85])for(let x=28;x<=80;x+=17){
    if(i===1)heart(x,y);if(i===5)star(x,y);if(i===7)oval(x,y,2,2,W);
    if(i===11){oval(x-2,y,2,2,R);oval(x+2,y,2,2,R);line(x-1,y-2,x+1,y-6,V)}
    if(i===16)flower(x,y,y===70?P:W)
  }
  if([3,8,13].includes(i)){box(45,68,3,26,sh);for(let j=0;j<3;j++)oval(50,72+8*j,2,2,g,1);block(62,78,16,11,sh);box(62,78,16,4,g)}
  if(i===4||i===19){box(29,63,46,16,i===4?W:B);box(32,64,5,19,sh);box(65,62,5,21,sh);block(40,77,21,12,sh);box(43,79,15,3,g);oval(34,75,2,2,Y);oval(67,75,2,2,Y);if(i===19){box(44,84,3,2,P);box(53,84,3,2,G)}}
  if(i===0){poly([23,63,49,82,74,55,59,55,47,69,32,57],T);bow(48,76,R)}
  if(i===6){box(42,72,13,4,W);line(51,75,44,89,W,4);box(75,61,3,19,W)}
  if(i===9||i===18){poly([23,63,49,83,74,55,59,55,47,69,32,57],i===9?T:W);bow(48,76,R);if(i===18)box(47,82,3,10,W)}
  if(i===14){for(let j=0;j<7;j++)oval(25+j*10,86,6,6,j%2?P:W);sparkle(49,72,Y)}
  if(i===17){poly([36,70,62,70,60,83,48,93,37,83],Y);poly([38,72,60,72,58,82,48,90,39,82],T);star(49,79)}
  if(i===20){
   poly([28,66,34,64,35,91,29,92],G);poly([40,60,46,58,45,92,39,92],G);poly([66,58,72,60,77,90,70,92],G);
   poly([44,55,50,59,56,55,54,62,47,62],V);
   box(49,70,10,2,V);box(56,72,2,3,V);box(49,75,10,2,V);box(49,77,2,3,V);box(49,81,10,2,V)
  }
  if(i===22){
   poly([33,57,61,53,48,81],g);poly([44,60,51,59,52,72,48,79,44,72],R);box(46,60,4,3,'#b22d43');
   line(32,57,48,81,sh,3);line(61,53,48,81,sh,3);
   for(const y of [84,89])box(47,y,3,2,Y);
   box(63,64,10,3,sh);box(64,62,4,2,W);box(68,62,3,2,P)
  }
 }
 function jewel(i){
  if(i==null)return;
  if(i<=10){
   const f=[P,Y,B,L,W,W,R,G,O,L,P][i];
   for(let j=0;j<21;j++){
    let x=29+2.1*j,y=68-j*.36+7*Math.sin(j/20*Math.PI);
    oval(x,y,2,2,i===9?[P,O,Y,G,B,L][j%6]:[5,8].includes(i)?f:Y,1)
   }
   if(![5,8,9].includes(i)){oval(49,75,7,7,Y,1);oval(49,75,5,5,i===4?V:D);
    if(i===0)heart(49,75);else if(i===1)star(49,75);else if(i===3){oval(49,75,4,4,L);oval(51,74,3,3,D)}
    else if(i===4)flower(49,75);else if(i===10){heart(49,75,R);box(47,71,5,2,G);box(48,75,1,1,W)}else gem(49,75,f)
   }
  }else if(i===21){
   for(let j=0;j<15;j++){const x=33+j*2.2,y=69+5*Math.sin(j/14*Math.PI);oval(x,y,1,1,Y)}
   heart(49,75,P)
  }else if(i===20){
   for(let j=0;j<17;j++){const x=27+j*2.1,y=21+8*Math.sin(j/16*Math.PI);oval(x,y,2,2,j%2?Y:W,1)}
   ball(44,31,7,B);oval(44,31,2,2,D)
  }else if(i<14){if(i===13){flower(72,24,Y);sparkle(73,24,W)}else bow(72,23,i===11?Y:L)}
  else if(i<18){box(74,21,2,12,Y);oval(75,22,3,3,Y,1);if(i===14)flower(75,33,P);if(i===15)oval(75,33,5,5,W,1);if(i===16)gem(75,33,B);if(i===17)heart(75,33)}
  else{let f=i===18?Y:B;poly([23,19,20,5,32,12,42,0,52,12,64,5,61,19],D);poly([25,18,22,8,32,14,42,3,52,14,62,8,60,18],f);box(25,17,35,3,f);gem(42,13,i===18?P:L);sparkle(28,14,W);sparkle(56,14,W)}
 }
 return {box,oval,line,poly,at,star,heart,gem,ball,flower,sparkle,block,bow,toy,outfit,jewel,face}
}
