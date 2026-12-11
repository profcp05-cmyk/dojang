// Gets the newest files when online, falls back to the saved copy when offline
const FILES=['./','index.html','style.css','data.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open('dojang').then(c=>c.addAll(FILES))));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open('dojang').then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))});
