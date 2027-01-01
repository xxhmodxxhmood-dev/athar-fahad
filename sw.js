const key='athar-1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','192.png','512.png','app.webmanifest'])))
self.onfetch=e=>{let r=e.request,u=new URL(r.url);if(r.method!='GET'||!(u.origin===location.origin||u.hostname==='api.alquran.cloud'||u.pathname.includes('/adhan@')))return;e.respondWith(caches.open(key).then(async c=>{let a=await c.match(r);if(a)return a;let res=await fetch(r);if(res.ok&&(!u.hostname.includes('alquran')||(await res.clone().json()).data?.surahs?.length===114))await c.put(r,res.clone());return res}))}
