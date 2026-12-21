const prefix=`derby:${self.registration.scope}:`,name=prefix+'2';
const assets=['./','derby.mjs','illustration.mjs','meadow.mjs','pencil.mjs','paper.mjs',
  'race.mjs','fx.mjs','1.webp','2.webp','3.webp','4.webp','derby.webmanifest','icon.png'];
const urls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const old of await caches.keys())if(old.startsWith(prefix) && old!==name)await caches.delete(old);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate')url.search='';
  if(urls.has(url.href))event.respondWith(caches.open(name).then(async cache=>
    (await cache.match(url.href))??fetch(event.request)));
});
