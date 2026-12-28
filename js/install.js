// Offline support and updates. The service worker (sw.js) keeps a copy of every file on the device.
if('serviceWorker' in navigator)addEventListener('load',async()=>{
  try{
    const had=!!navigator.serviceWorker.controller,reg=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
    navigator.storage?.persist?.().catch(()=>{});
    const offer=()=>{
      if(!reg.waiting||!navigator.serviceWorker.controller||document.querySelector('.update'))return;
      const bar=document.createElement('div');bar.className='update';bar.setAttribute('role','status');
      bar.innerHTML='<span>The guide has an update.</span><button class="btn">Reload</button>';
      bar.querySelector('button').onclick=()=>reg.waiting?reg.waiting.postMessage('update'):location.reload();
      document.body.append(bar);
    };
    const watch=w=>w&&w.addEventListener('statechange',offer);
    offer();watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    let once=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!once){once=true;location.reload()}});
    // An installed app can stay open for days, so check again whenever it comes back to the front.
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  }catch(e){console.warn('Offline copy not available',e)}
});
