// Pictures the viewer adds to confidants. They are kept on this device (IndexedDB) and never uploaded.
const Pics=(()=>{
  const all={};let db=null,saved=true;
  const SLOTS=LINKS;
  const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('p5r-guide-pictures',1);r.onupgradeneeded=()=>r.result.createObjectStore('pics');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const run=(mode,f)=>new Promise((ok,no)=>{const t=db.transaction('pics',mode),q=f(t.objectStore('pics'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)});
  const row=p=>({data:p.data,w:p.w,h:p.h,x:p.x,y:p.y,z:p.z});
  const url=d=>URL.createObjectURL(new Blob([d],{type:'image/jpeg'}));
  async function load(){
    try{db=await open();const k=await run('readonly',s=>s.getAllKeys()),v=await run('readonly',s=>s.getAll());k.forEach((id,i)=>all[id]={...v[i],url:url(v[i].data)})}
    catch(e){db=null;saved=false}
  }
  async function keep(id){try{if(!db)throw 0;await run('readwrite',s=>s.put(row(all[id]),id));saved=true}catch(e){saved=false}return saved}
  async function read(file){ // shrink to 900px and store as JPEG
    const u=URL.createObjectURL(file);
    try{
      const im=new Image;im.src=u;await im.decode();
      const k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k));
      const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#262222';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(!b)throw new Error('encode');
      const data=await b.arrayBuffer();return{data,w,h,x:.5,y:h>w?.3:.42,z:1,url:url(data)};
    }finally{URL.revokeObjectURL(u)}
  }
  async function revive(q){ // a picture from a backup file
    const data=Uint8Array.from(atob(q.jpeg),c=>c.charCodeAt(0)).buffer,u=url(data),im=new Image,num=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
    im.src=u;try{await im.decode()}catch(e){URL.revokeObjectURL(u);throw e}
    return{data,w:im.naturalWidth,h:im.naturalHeight,x:num(q.x,0,1,.5),y:num(q.y,0,1,.4),z:num(q.z,1,4,1),url:u};
  }
  async function set(id,p){if(all[id])URL.revokeObjectURL(all[id].url);all[id]=p;return keep(id)}
  async function remove(id){if(!all[id])return;URL.revokeObjectURL(all[id].url);delete all[id];try{if(db)await run('readwrite',s=>s.delete(id))}catch(e){}}
  function match(name){ // file name to person, or null when unclear
    const f=name.toLowerCase().replace(/\.[a-z0-9]+$/,'');
    const hit=SLOTS.filter(l=>[l.id,...l.n.toLowerCase().split(/[^a-z]+/)].some(t=>t.length>2&&f.includes(t)));
    return hit.length===1?hit[0].id:null;
  }
  function place(im){ // cover the frame, with the chosen face point near its middle
    const p=all[im.dataset.face],b=im.parentNode;if(!p)return;
    const W=b.clientWidth,H=b.clientHeight,s=Math.max(W/p.w,H/p.h)*p.z,w=p.w*s,h=p.h*s,lim=(v,lo)=>Math.min(0,Math.max(lo,v));
    im.style.cssText=`width:${w}px;height:${h}px;left:${lim(W/2-p.x*w,W-w)}px;top:${lim(H*.48-p.y*h,H-h)}px`;
  }
  const placeAll=()=>document.querySelectorAll('[data-face]').forEach(place);
  addEventListener('resize',placeAll);
  return{all,SLOTS,load,read,revive,set,keep,remove,match,placeAll,get saved(){return saved}};
})();
