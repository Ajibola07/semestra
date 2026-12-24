import { readdirSync, writeFileSync } from "node:fs";
const assets = [
  "./",
  "./index.html",
  "./mark.svg",
  ...readdirSync("dist/assets").map((a) => "./assets/" + a),
];
const name =
  "semestra-" +
  assets
    .find((a) => a.endsWith(".js"))
    .split("/")
    .at(-1);
writeFileSync(
  "dist/sw.js",
  `
const cacheName=${JSON.stringify(name)}+self.registration.scope
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(${JSON.stringify(assets)})).then(()=>self.skipWaiting())))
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
})`,
);
writeFileSync("dist/.nojekyll", "");
