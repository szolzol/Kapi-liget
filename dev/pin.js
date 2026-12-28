async function verifier(code,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);
 return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),iterations:600000,hash:'SHA-256'},key,256)));
}
function sameCheck(candidate,record){
 return Array.isArray(record)&&record.length===candidate.length&&candidate.every((x,i)=>x===record[i]);
}
