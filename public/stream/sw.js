const prefix=`stream:${self.registration.scope}:`,cacheName=prefix+'1';
const assets=['./','stream.mjs','river.mjs','sound.mjs','brook.mjs','channel.frag','current.frag',
  'level.frag','surface.frag','light.frag','microphone.frag','tracers.frag','beads.vert','beads.frag',
  'gravel.webp','canopy.webp','relief.webp','still.webp','stream.webmanifest','icon-192.png','icon-512.png'];
const urls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix) && name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate')url.search='';
  if(urls.has(url.href))event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(url.href))??fetch(event.request)));
});
