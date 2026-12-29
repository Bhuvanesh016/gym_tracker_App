importScripts('./muscle-assets.js')
const cacheName='setflow-v2-4-preview5'
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['./','./index.html','./style.css','./cloud.css','./config.js','./cloud.js','./movement.js','./guides.js','./warmups.js','./muscle-assets.js','./app.js','./app.webmanifest','./icon-192.png','./icon-512.png']).then(()=>Promise.allSettled([...muscleAssets,...motionAssets].map(url=>cache.add(url))))).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('setflow-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&new URL(event.request.url).origin===self.location.origin)event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request).then(response=>{if(response.ok&&new URL(event.request.url).pathname.includes('/assets/')){const copy=response.clone();event.waitUntil(caches.open(cacheName).then(cache=>cache.put(event.request,copy)).catch(()=>{}))}return response})))
})
