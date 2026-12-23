const V="sahab101-v5",SHELL=["./","index.html","pwa.js","manifest.json","icon-512.png","sahab101-logo.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("sahab101-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))));
});
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||"شقة سحاب 101",{body:d.body||"",icon:"icon-512.png",tag:d.tag,data:{b:d.booking},dir:"rtl",lang:"ar"}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const b=e.notification.data&&e.notification.data.b;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    if(l.length){if(b)l[0].postMessage({booking:b});return l[0].focus()}
    return self.clients.openWindow(b?"./?b="+encodeURIComponent(b):"./");
  }));
});
