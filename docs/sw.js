const CACHE_NAME='kapiliget-shell-9b1056dd840f1ef6';
const APP_SHELL=[
 './',
 './index.html',
 './manifest.webmanifest',
 './icon.svg',
 './icon-192.png',
 './icon-512.png',
 './icon-512-maskable.png',
 './apple-touch-icon.png'
];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const scope=new URL(self.registration.scope);
  await cache.addAll(APP_SHELL.map(path=>new Request(new URL(path,scope),{cache:'reload'})));
  await self.skipWaiting()
 })())
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>name.startsWith('kapiliget-shell-')&&name!==CACHE_NAME).map(name=>caches.delete(name)));
  await self.clients.claim()
 })())
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url),scope=new URL(self.registration.scope);
 if(['code','error','invite','token'].some(k=>url.searchParams.has(k)))return;
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const relative=url.pathname.slice(scope.pathname.length);
 if(relative==='admin'||relative.startsWith('admin/'))return;
 if(request.mode==='navigate'){
  if(relative!==''&&relative!=='index.html')return;
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   try{
    const response=await fetch(request,{cache:'no-cache'});
    if(response.ok)await cache.put(request,response.clone());
    return response
   }catch{
    return await cache.match(request)||await cache.match(new URL('./index.html',scope).href)||Response.error()
   }
  })());
  return
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME),cached=await cache.match(request);
  if(cached)return cached;
  const response=await fetch(request);
  if(response.ok&&response.type!=='opaque')await cache.put(request,response.clone());
  return response
 })())
});
