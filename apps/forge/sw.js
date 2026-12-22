const id='mundus-forge-v4', assets=['./','index.html','forge.css','forge.js','training.js','insights.js','session.js','storage.js','equipment.js','bar.svg','manifest.webmanifest','../../install.css','../../install.mjs','../../theme.css','../../icon-192.png','../../icon-512.png']
self.oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(assets.map(path=>new Request(new URL(path,self.location.href),{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mundus-forge-')&&k!==id).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(id).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))}
