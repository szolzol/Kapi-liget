import {GoTrueClient} from '@supabase/auth-js';
const {contact,key,origin}=KAPI_CONFIG;
const base='https://qnbdweeyxofidijadcbw.supabase.co';
let client,access;
function connect(){
 if(!key||location.origin!==origin)throw Error('Zárt próba');
 if(client)return client;
 // Az átirányítást csak a PKCE ellenőrző értéke éli túl.
 const memory=new Map();
 const storage={
  getItem:k=>k.endsWith('-code-verifier')?sessionStorage.getItem(k):memory.get(k)??null,
  setItem:(k,v)=>k.endsWith('-code-verifier')?sessionStorage.setItem(k,v):memory.set(k,v),
  removeItem:k=>k.endsWith('-code-verifier')?sessionStorage.removeItem(k):memory.delete(k)
 };
 return client=new GoTrueClient({url:base+'/auth/v1',headers:{apikey:key},flowType:'pkce',
  storageKey:'kapi-pilot',storage,detectSessionInUrl:false,autoRefreshToken:false})
}
window.kapiPilot={
 contact,enabled:Boolean(key)&&location.origin===origin,
 async login(){
  const {error}=await connect().signInWithOAuth({provider:'google',options:{
   redirectTo:origin+'/',queryParams:{prompt:'select_account'}
  }});
  if(error)throw error
 },
 async decision(action,notice_version,code){
  if(code){
   if(!sessionStorage.getItem('kapi-pilot-code-verifier'))throw Error();
   const {data,error}=await connect().exchangeCodeForSession(code);
   if(error||!data.session)throw Error();
   access=data.session.access_token
  }
  if(!access)throw Error();
  const response=await fetch(base+'/rest/v1/rpc/parent_notice',{
   method:'POST',headers:{apikey:key,Authorization:'Bearer '+access,'Content-Type':'application/json'},
   body:JSON.stringify({action,notice_version}),signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)throw Error();
  return response.json()
 },
 async family(action,args){
  if(!this.enabled)throw Error('Zárt próba');
  const headers={apikey:key,'Content-Type':'application/json'};
  if(access)headers.Authorization='Bearer '+access;
  const response=await fetch(base+'/rest/v1/rpc/family_pilot',{
   method:'POST',headers,body:JSON.stringify({action,args}),signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)throw Error();
  return response.json()
 },
 logout(){
  access=null;
  if(client){client.signOut({scope:'local'}).catch(()=>{});client=null}
 }
};
