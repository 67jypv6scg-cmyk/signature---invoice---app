/* Signature invoicing app: keeps the app on this device so it opens with no signal.
   The page itself is always fetched fresh when there is a connection (so updates arrive straight away),
   and falls back to the saved copy when offline. Your books are not stored here: the page keeps them. */
const CACHE="signature-app-v3";
const CORE=["/","/index.html","/manifest.json","/ribbon-wave.jpg","/ribbon-wave-phone.jpg","/wordmark.png","/wordmark-black.png","/logo.png","/icon-ui.png","/icon-180.png","/icon-192.png","/icon-512.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:"reload"}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
const LIBS=/^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener("fetch",e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=="GET") return;
  // the page: fresh when online, saved copy when offline
  if(req.mode==="navigate"||(url.origin===location.origin&&(url.pathname==="/"||url.pathname==="/index.html")&&!url.search)){
    e.respondWith(fetch(req,{cache:"no-store"}).then(r=>{ if(r.ok){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put("/index.html",cp)); } return r; })
      .catch(()=>caches.match("/index.html").then(r=>r||caches.match("/"))));
    return;
  }
  if(url.origin===location.origin){
    if(url.pathname.startsWith("/api/")||url.pathname==="/sw.js"||url.search.includes("check=")) return;
    // pictures and icons: saved copy straight away, refreshed in the background
    e.respondWith(caches.match(req).then(hit=>{ const net=fetch(req).then(r=>{ if(r.ok){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); } return r; }).catch(()=>hit); return hit||net; }));
    return;
  }
  if(LIBS.test(req.url)){
    // fonts and libraries never change at a given address: saved copy first
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{ if(r.ok||r.type==="opaque"){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); } return r; })));
  }
  // everything else (the database, sign-in) goes straight to the network; the page handles offline for those
});
