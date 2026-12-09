// 先联网取最新版，最多等 3 秒，网络不好就用手机里的缓存；记录在 localStorage，更新不会动
const V='jz-20261209113332';const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('jz-')&&k!==V).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  if(u.origin!==location.origin||!u.pathname.startsWith(new URL('./',self.registration.scope).pathname))return;
  const net=caches.open(V).then(c=>fetch(u.href,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}));
  e.waitUntil(net.then(()=>{},()=>{}));
  e.respondWith(caches.open(V).then(async c=>{
    const old=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./',{ignoreSearch:true})||await c.match('./index.html',{ignoreSearch:true}):undefined);
    if(!old)return net;
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(z=>setTimeout(()=>z(old),3000))]);
  }));
});