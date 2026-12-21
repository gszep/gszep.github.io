const prefix=`mill:${self.registration.scope}:`;
const version=prefix+'2';
const paths=['./','mill.mjs','motion.mjs','model.mjs','sound.mjs','gpu.mjs',
  'grains.frag','hits.vert','volume.vert','volume.frag','glass.frag','room.glsl',
  'pepper.frag','stage.frag','restaurant.webp','walnut.webp','skin.webp',
  'mill.webmanifest','icon-192.png','icon-512.png'];
const urls=new Set(paths.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(version).then(cache=>
    cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(e.request.mode==='navigate')url.search='';
  if(urls.has(url.href))e.respondWith(caches.open(version).then(async cache=>
    (await cache.match(url.href))??fetch(e.request)));
});
