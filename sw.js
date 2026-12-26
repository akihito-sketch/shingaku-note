const C='shingaku-v15';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
/* 同じサイトのファイルだけ保存する（スプレッドシートの窓口への通信は保存しない） */
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  net.catch(()=>{});
  e.waitUntil(net.catch(()=>{}));
  /* 1秒待っても届かなければ、保存してある画面を先に出す */
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(ok,1000))]).then(async r=>r||await saved()||net).catch(async()=>await saved()||Response.error()));
});
