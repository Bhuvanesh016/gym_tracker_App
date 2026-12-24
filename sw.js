const cacheName='setflow-v2-2'
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['./','./index.html','./style.css','./cloud.css','./config.js','./cloud.js','./app.js','./app.webmanifest','./icon-192.png','./icon-512.png']))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('setflow-')&&k!==cacheName).map(k=>caches.delete(k))))))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&new URL(event.request.url).origin===self.location.origin)event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)))
})
