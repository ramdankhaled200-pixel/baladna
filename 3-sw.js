const V='baladna-v11',FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* الفتح فورًا من الكاش، والتحديث بيتجاب في الخلفية. عمره ما بيستنى النت عشان الصفحة تظهر */
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin)return;
  if(q.cache==='no-store'||u.searchParams.has('v'))return;      /* فحص النسخة بيروح للنت مباشرة */
  const nav=q.mode==='navigate'||/(\/|\.html)$/.test(u.pathname),key=nav?'index.html':q;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:nav});
    const net=fetch(nav?new Request(q.url,{cache:'no-cache',credentials:'same-origin'}):q).then(r=>{if(r&&r.ok&&r.redirected&&nav)r=new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers});if(r&&r.ok){if(nav){const cp=r.clone();cp.clone().text().then(t=>{if(/<\/html>\s*$/.test(t))c.put(key,cp)}).catch(()=>{})}else c.put(key,r.clone())}return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net.catch(()=>nav?c.match('index.html'):Response.error()).then(r=>r||Response.error());
  }));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(_){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'بلدنا',{body:d.body||'',tag:d.tag||'baladna',renotify:true,icon:'icon-192.png',badge:'icon-192.png',lang:'ar',dir:'rtl',vibrate:[200,100,200],data:{url:d.url||'./'}}))
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return self.clients.openWindow(u)}))
});
