const vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const origin='https://pilot.example.invalid';
const code=require('esbuild').buildSync({entryPoints:[__dirname+'/client.js'],bundle:true,
 define:{KAPI_CONFIG:JSON.stringify({origin,key:'sb_publishable_test',contact:'Test'})},write:false,format:'iife'}).outputFiles[0].text;
test('Google PKCE, friss lap, döntés gyermekadatok nélkül',async()=>{
 const items=new Map(),posts=[];
 const sessionStorage={getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)};
 let redirect;
 const location={origin,href:origin+'/',assign:url=>{redirect=new URL(url)}};
 const fetch=async(url,opt)=>{
  if(url.includes('/token?grant_type=pkce')){
   assert.ok(JSON.parse(opt.body).code_verifier);
   return Response.json({access_token:'synthetic',refresh_token:'test',expires_in:3600,user:{id:'test'}})
  }
  assert.ok(url.endsWith('/rest/v1/rpc/parent_notice'));
  posts.push(JSON.parse(opt.body));return Response.json('pending')
 };
 function load(){
  const window={location,addEventListener(){},removeEventListener(){}};
  vm.runInNewContext(code,{window,document:{visibilityState:'visible'},location,sessionStorage,crypto,URL,
   URLSearchParams,fetch,AbortSignal,TextEncoder,TextDecoder,Headers,Response,Request,btoa,atob,setTimeout,clearTimeout,console});
  return window.kapiPilot
 }
 await load().login();
 assert.equal(redirect.searchParams.get('provider'),'google');
 assert.equal(redirect.searchParams.get('redirect_to'),origin+'/');
 assert.equal(redirect.searchParams.get('code_challenge_method').toLowerCase(),'s256');
 const next=load();
 assert.equal(await next.decision('status','pilot-1','sample'),'pending');
 assert.deepEqual(posts,[{action:'status',notice_version:'pilot-1'}]);
 assert.ok(!JSON.stringify([...items]).includes('synthetic'));
 await assert.rejects(load().decision('status','pilot-1','sample'))
});
