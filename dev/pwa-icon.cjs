// Alkalmazásikon: a játék saját Kapi-rajzolójával készült közeli fejportré, amely kitölti a négyzetet.
// Nem külön rajz: ha Kapi feje a játékban változik, az ikon is vele változik.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const src=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const background='#a6e4dd';
// A 192×144-es jelenet kivágásai: x, y, oldalhossz. A maskable változat tágabb, hogy a szem, az orr és a száj
// a kerek/lekerekített maszkok 80%-os biztonsági körén belül maradjon.
const crops={any:[54,26,64],maskable:[38,10,96]};
let scene=null;
function render(){
 if(scene)return scene;
 const lib=Function('const FOODS='+src('foods.json')+';\n'+['pin','rules','icons','pixel','wardrobe','actor'].map(name=>src(name+'.js')).join('\n')+';return {actor,profile}')();
 const W=192,H=144,pixels=Array.from({length:H},()=>Array(W).fill(null)),stack=[];
 let tx=0,ty=0;
 const ctx={imageSmoothingEnabled:false,fillStyle:'',
  fillRect(x,y,w,h){if(stack.length<2)return;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const X=i+tx,Y=j+ty;if(X>=0&&X<W&&Y>=0&&Y<H)pixels[Y][X]=this.fillStyle.slice(0,7)}},
  clearRect(){},save(){stack.push([tx,ty])},restore(){[tx,ty]=stack.pop()},translate(x,y){tx+=x;ty+=y},
  rotate(a){if(a)throw Error('Az ikonhoz döntés nélküli póz kell.')},setTransform(){},scale(){}};
 // Alapbunda, nyitott szem, mosoly, kiegészítők nélkül; t=1-nél nincs pislogás és fejbillenés.
 // Csak a fej kerül az ikonra: a test az első (testtartás) szinten, a fej egy beágyazott at() rétegben rajzolódik.
 lib.actor(ctx,lib.profile('Kapi','Kapi','berry'),'happy','',1);
 return scene=pixels
}
function grid(maskable=false){
 const [x0,y0,size]=crops[maskable?'maskable':'any'],pixels=render();
 return Array.from({length:size},(_,y)=>Array.from({length:size},(_,x)=>pixels[y0+y]?.[x0+x]||background))
}
function svg(){
 const pixels=grid(),n=pixels.length,parts=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges">`];
 for(let y=0;y<n;y++){
  let x=0;
  while(x<n){
   const color=pixels[y][x];let end=x+1;
   while(end<n&&pixels[y][end]===color)end++;
   parts.push(`<rect x="${x}" y="${y}" width="${end-x}" height="1" fill="${color}"/>`);x=end
  }
 }
 parts.push('</svg>');
 return parts.join('')
}
const crcTable=Array.from({length:256},(_,n)=>{
 let c=n;
 for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;
 return c>>>0
});
function crc32(buffer){
 let c=0xffffffff;
 for(const value of buffer)c=crcTable[(c^value)&255]^(c>>>8);
 return (c^0xffffffff)>>>0
}
function chunk(name,data){
 const type=Buffer.from(name),body=Buffer.concat([type,data]),length=Buffer.alloc(4),crc=Buffer.alloc(4);
 length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(body));
 return Buffer.concat([length,body,crc])
}
function png(size,maskable=false){
 const pixels=grid(maskable),n=pixels.length,stride=size*4+1,raw=Buffer.alloc(stride*size);
 for(let y=0;y<size;y++){
  const row=y*stride;raw[row]=0;
  for(let x=0;x<size;x++){
   const hex=pixels[Math.floor(y*n/size)][Math.floor(x*n/size)].slice(1),at=row+1+x*4;
   raw[at]=parseInt(hex.slice(0,2),16);raw[at+1]=parseInt(hex.slice(2,4),16);raw[at+2]=parseInt(hex.slice(4,6),16);raw[at+3]=255
  }
 }
 const header=Buffer.alloc(13);
 header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])
}
module.exports={png,svg,grid,crops,background};
