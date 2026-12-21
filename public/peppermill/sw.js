const prefix=`mill:${self.registration.scope}:`;
const revision='6',version=prefix+revision;
const paths=['./','mill.mjs','motion.mjs','model.mjs','sound.mjs','gpu.mjs',
  'grains.frag','hits.vert','volume.vert','volume.frag','glass.frag','room.glsl','grinder.glsl','imprint.svg',
  'feed.frag','chips.frag','bed.vert','grounds.vert','grounds.frag',
  'pepper.frag','stage.frag','restaurant.webp','walnut.webp','skin.webp',
  'mill.webmanifest','icon-192.png','icon-512.png'];
const urls=new Set(paths.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const cache=await caches.open(version);
    await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version);
    await Promise.all(old.map(k=>caches.delete(k)));
    await self.clients.claim();
    // The previous worker served the old shell even for a versioned link.
    // Refresh only the window that explicitly asked for this revision.
    if(old.length){
      for(const client of await self.clients.matchAll({type:'window'})){
        // Navigation's fetch waits for activation, so it must not block it.
        if(new URL(client.url).searchParams.get('rev')===revision)client.navigate(client.url).catch(()=>{});
      }
    }
  })());
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(e.request.mode==='navigate')url.search='';
  if(urls.has(url.href))e.respondWith(caches.open(version).then(async cache=>
    (await cache.match(url.href))??fetch(e.request)));
});
