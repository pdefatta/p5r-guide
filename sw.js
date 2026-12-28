// This file has to stay in the top folder, or it can't cover the whole site.
// Change VERSION whenever any file of the guide changes. That is what tells phones to fetch the update.
const VERSION='2026-12-27a';
const CACHE='p5r-guide-'+VERSION,FONTS='p5r-guide-fonts';
const FILES=['./','index.html','manifest.webmanifest',
  'js/app.js','js/art.js','js/fusion.js','js/pics.js','js/install.js',
  'data/data.js','data/people.js','data/story.js',
  'icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-mask-512.png'];
const isFont=u=>u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';

async function saveFonts(){ // the guide still works without these, in the phone's own font
  const html=await(await (await caches.open(CACHE)).match('index.html')).text();
  const css=html.match(/https:\/\/fonts\.googleapis\.com\/[^"]+/)[0].replace(/&amp;/g,'&'),c=await caches.open(FONTS);
  const r=await fetch(css,{mode:'cors'});if(!r.ok)return;
  await c.put(css,r.clone());
  const latin=(await r.text()).split('/* ').filter(b=>b.startsWith('latin */')).map(b=>b.match(/url\(([^)]+)\)/)[1]);
  await Promise.all([...new Set(latin)].map(async u=>{if(!await c.match(u)){const f=await fetch(u,{mode:'cors'});if(f.ok)await c.put(u,f)}}));
}
addEventListener('install',e=>e.waitUntil((async()=>{
  await(await caches.open(CACHE)).addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
  await Promise.race([saveFonts().catch(()=>{}),new Promise(r=>setTimeout(r,8000))]);
})()));
addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('p5r-guide-')&&k!==CACHE&&k!==FONTS)await caches.delete(k);
  await clients.claim();
})()));
addEventListener('message',e=>{if(e.data==='update')skipWaiting()});
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(isFont(u))e.respondWith((async()=>{
    const c=await caches.open(FONTS),hit=await c.match(e.request.url);if(hit)return hit;
    const r=await fetch(e.request);if(r.ok)c.put(e.request.url,r.clone());return r;
  })());
  else if(u.href.startsWith(registration.scope))e.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(e.request,{ignoreSearch:true})||e.request.mode==='navigate'&&await c.match('index.html');
    return hit||fetch(e.request);
  })());
});
