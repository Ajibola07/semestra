
const cacheName="semestra-index-NQZA5YUP.js"+self.registration.scope
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(["./","./index.html","./mark.svg","./assets/campus-sky-bp2PWgNq.webp","./assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","./assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","./assets/index-C4wksEJ9.css","./assets/index-NQZA5YUP.js","./assets/phone-BA6cW9Lx.webp","./assets/workspace-ojMLwnjW.webp"])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('semestra-')&&k.endsWith(self.registration.scope)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(cacheName).then(async c=>{
  if(e.request.mode==='navigate'){try{const response=await fetch(e.request);if(response.ok)return response}catch{}return c.match('./index.html')}
  // The precache and a module fetch can send different Origin headers.
  // Hashed same-origin build assets have identical bytes for either request.
  const asset=e.request.url.startsWith(self.registration.scope+'assets/')
  return (await c.match(e.request,{ignoreVary:asset}))||fetch(e.request)
 }))
})