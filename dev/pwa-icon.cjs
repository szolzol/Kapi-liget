const zlib=require('node:zlib');
const SIZE=32;
const colors={
 background:'#a6e4dd',
 ink:'#492b37',
 cream:'#fff0c4',
 leaf:'#3c9b65',
 stem:'#75452c',
 apple:'#e9494e',
 appleLight:'#ff8980',
 ear:'#ed9e8b',
 fur:'#d89552',
 furLight:'#f3bd70',
 muzzle:'#94532f',
 muzzleLight:'#bb7541',
 nose:'#30202b',
 white:'#fffbed',
 cheek:'#f58a83'
};
const rects=[
 [0,0,32,32,'background'],
 [1,1,30,30,'ink'],[2,2,28,28,'cream'],
 [4,4,24,24,'background'],
 [5,5,22,22,'cream'],
 [7,8,5,5,'ink'],[20,8,5,5,'ink'],
 [8,9,3,3,'ear'],[21,9,3,3,'ear'],
 [10,11,12,1,'ink'],[8,12,16,1,'ink'],[7,13,18,1,'ink'],
 [6,14,20,1,'ink'],[5,15,22,6,'ink'],[6,21,20,2,'ink'],
 [7,23,18,1,'ink'],[9,24,14,1,'ink'],[11,25,10,1,'ink'],
 [11,12,10,1,'furLight'],[9,13,14,1,'furLight'],[8,14,16,1,'furLight'],
 [7,15,18,6,'fur'],[8,21,16,2,'fur'],[9,23,14,1,'fur'],[11,24,10,1,'fur'],
 [12,15,2,2,'ink'],[21,15,2,2,'ink'],
 [9,18,14,4,'muzzle'],[8,19,16,2,'muzzle'],[10,17,10,1,'muzzleLight'],
 [22,18,4,2,'nose'],[23,18,2,1,'white'],
 [15,22,2,1,'ink'],[17,23,2,1,'ink'],
 [8,18,2,2,'cheek'],[22,18,2,2,'cheek'],
 [13,4,6,1,'ink'],[11,5,10,1,'ink'],[10,6,12,3,'ink'],[12,9,8,1,'ink'],
 [13,5,6,4,'apple'],[12,6,1,2,'appleLight'],[14,5,2,2,'appleLight'],
 [16,3,2,3,'stem'],[18,3,4,2,'ink'],[19,3,3,1,'leaf'],[20,4,2,1,'leaf']
];

function grid(){
 const pixels=Array.from({length:SIZE},()=>Array(SIZE).fill(colors.background));
 for(const [x,y,w,h,name] of rects)for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)pixels[yy][xx]=colors[name];
 return pixels
}
function maskableGrid(){
 const source=grid(),pixels=Array.from({length:SIZE},()=>Array(SIZE).fill(colors.background));
 for(let y=4;y<28;y++)for(let x=4;x<28;x++)pixels[y][x]=source[Math.floor((y-4)*SIZE/24)][Math.floor((x-4)*SIZE/24)];
 return pixels
}
function svg(){
 const pixels=grid(),parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">'];
 for(let y=0;y<SIZE;y++){
  let x=0;
  while(x<SIZE){
   const color=pixels[y][x];let end=x+1;
   while(end<SIZE&&pixels[y][end]===color)end++;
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
 const pixels=maskable?maskableGrid():grid(),stride=size*4+1,raw=Buffer.alloc(stride*size);
 for(let y=0;y<size;y++){
  const row=y*stride;raw[row]=0;
  for(let x=0;x<size;x++){
   const hex=pixels[Math.floor(y*SIZE/size)][Math.floor(x*SIZE/size)].slice(1),at=row+1+x*4;
   raw[at]=parseInt(hex.slice(0,2),16);raw[at+1]=parseInt(hex.slice(2,4),16);raw[at+2]=parseInt(hex.slice(4,6),16);raw[at+3]=255
  }
 }
 const header=Buffer.alloc(13);
 header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])
}
module.exports={png,svg};
