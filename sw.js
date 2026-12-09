const prefix='1min-story:'+self.registration.scope+':',cacheName=prefix+'0.1.2'
const assets=['./','./index.html','./app.js','./style.css','./manifest.json','./art.png','./180.png','./192.png','./512.png'].map(x=>new URL(x,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.search=''
 if(e.request.method==='GET'&&assets.includes(url.href))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(url.href))||fetch(e.request)))
})
