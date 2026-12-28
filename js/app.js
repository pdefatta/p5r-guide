{
const $=s=>document.querySelector(s),view=$('#view');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='p5r-guide-v1';
const APP=document.documentElement.hasAttribute('data-app'); // true in the installable version
const S={date:'4-18',ranks:{},done:{},own:{},stats:{},a:'Matador',b:'Jack Frost',target:'Shiki-Ouji',dlc:true,spoil:false,max:'',ownOnly:false,mode:'picks',stage:'',arc:'All',pq:'',people:'people',pal:'',palaces:'now',area:'',sq:'',reqs:'open',month:'',school:'answers'};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
S.stage=S.pal=S.month='';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// calendar: April 2016 to February 2017
const MON=['','January','February','March','April','May','June','July','August','September','October','November','December'],MS=[4,5,6,7,8,9,10,11,12,1,2];
const DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],D1=['S','M','T','W','T','F','S'];
const yr=m=>m<4?2017:2016,dim=m=>m===2?3:new Date(Date.UTC(yr(m),m,0)).getUTCDate();
const stamp=d=>{const[m,a]=d.split('-').map(Number);return Date.UTC(yr(m),m-1,a)/864e5};
const unstamp=n=>{const d=new Date(n*864e5);return d.getUTCMonth()+1+'-'+d.getUTCDate()};
const wday=d=>(stamp(d)+4)%7,show=d=>d.replace('-','/');
const FIRST=stamp('4-9'),LAST=stamp('2-3'),now=()=>stamp(S.date),past=d=>now()>=stamp(d);
const cal=d=>{const[m,a]=d.split('-').map(Number),[f,s]=CAL[m];return s.split(' ')[a-f]||'n--'};
const WX={s:'clear',c:'cloudy',r:'rain',w:'snow',p:'pollen',f:'flu season',x:'cold wave'};
const FREE={b:'Free day and evening',d:'Free in the day only',e:'Free in the evening only',h:'Free day. Stay in Yongen-Jaya tonight',l:'Evening at Leblanc only',n:'No free time today'};
function weather(d){const[,a,b]=cal(d);if(a==='-'&&b==='-')return'';if(a===b)return WX[a][0].toUpperCase()+WX[a].slice(1)+' all day';const t=[a!=='-'?WX[a]+' by day':'',b!=='-'?WX[b]+' at night':''].filter(Boolean).join(', ');return t[0].toUpperCase()+t.slice(1)}
const exam=n=>EXAMS.find(e=>n>=stamp(e[0])&&n<=stamp(e[1]));

// spoilers: names, Palaces and requests stay hidden until their date
const known=l=>S.spoil||past(l.from);
const palKnown=p=>S.spoil||past(p.from);
const palNow=()=>PALACES.find(p=>past(p.from)&&now()<=stamp(p.to));
const palNext=()=>PALACES.find(p=>stamp(p.from)>now());

// personas
const ELS=['Phys','Gun','Fire','Ice','Elec','Wind','Psy','Nuke','Bless','Curse'];
const TYPE={phy:'Phys',gun:'Gun',fir:'Fire',ice:'Ice',ele:'Elec',win:'Wind',psy:'Psy',nuk:'Nuke',ble:'Bless',cur:'Curse',alm:'Almighty',ail:'Ailment',rec:'Healing',sup:'Support',pas:'Passive',tra:'Trait'};
const INH=[...ELS,'Ailment','Healing'],RES={w:'Weak',s:'Resist',n:'Null',r:'Repel',d:'Drain'};
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const BYSLUG={},NAME={};PERSONAS.forEach(p=>{BYSLUG[slug(p[0])]=p;NAME[p[0]]=p});
const eng={},engine=()=>eng[S.dlc]||(eng[S.dlc]=makeFusion(PERSONAS,SPECIAL,CHART,TREASURE,STEPS,S.dlc));
const isGem=n=>n in TREASURE;
const affin=(r,k)=>ELS.filter((_,i)=>RES[r[i]]===k);
const hanged=a=>a==='Hanged'?'Hanged Man':a;
const affText=r=>['Resist','Null','Repel','Drain'].map(k=>{const v=affin(r,k);return v.length?k+'s '+v.join(', '):''}).filter(Boolean).join('. ');

// shared pieces
const LAST_NAME=['takemi','akechi','iwai','ohya','mishima','yoshida','kawakami','maruki'];
const nick=l=>l.n.includes('&')?'Twins':l.n.split(' ')[LAST_NAME.includes(l.id)?1:0];
const seg=(k,opts)=>`<div class="seg">${opts.map(([v,t])=>`<button data-set="${k}" data-v="${v}" aria-pressed="${S[k]===v}">${t}</button>`).join('')}</div>`;
const chips=(k,opts,cur=S[k])=>`<div class="chips">${opts.map(([v,t])=>`<button data-set="${k}" data-v="${esc(v)}" aria-pressed="${cur===v}">${esc(t)}</button>`).join('')}</div>`;
const title=t=>t.length<13?`<h1 aria-label="${esc(t)}">${cut(t)}</h1>`:`<h1 class="long">${esc(t)}</h1>`;
const top=(t,p)=>`<header class="top">${title(t)}${p?`<p>${p}</p>`:''}</header>`;
const plink=(p,l,r='')=>`<a class="persona" href="#p-${slug(p[0])}"><span>${p[2]}</span><span class="${S.own[p[0]]?'own':''}"><b>${esc(p[0])}</b><small>${l||hanged(p[1])}</small></span><small>${r}</small></a>`;
const tog=(k,t)=>`<label class="check"><input type="checkbox" id="t-${k}" data-tog="${k}" ${S[k]?'checked':''}>${t}</label>`;
const spoilBox=()=>`<div style="padding-top:16px">${tog('spoil','Show spoilers: names, Palaces, bosses and requests before their date')}</div>`;

// install tip and backups
const TIP='p5r-guide-tip';
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
function installTip(){
  let hid=false;try{hid=!!localStorage.getItem(TIP)}catch(e){}
  if(!APP||hid||standalone())return'';
  return`<aside class="tip paper"><div><b>Add this to your Home Screen first</b><p>iPhone: tap Share, then Add to Home Screen. Android: open the menu, then Install app. On iPhone, progress you enter here won't carry over to the icon.</p></div><button class="btn" data-act="tip">Hide</button></aside>`;
}
let backNote='',pending=null,backOpen=false;
const say=t=>{backNote=t;draw(1)};
const backupBox=()=>`<details class="backup" id="backup" ${backOpen?'open':''}><summary>${APP?'Back up or restore':'Back up your progress'}</summary>
<p>${APP?'Save a copy of your date, ranks, checked items and pictures, or bring one in from another device.':'Save your date, ranks, checked items and pictures to a file, then restore it in the Home Screen version.'}</p>
<div class="acts"><button class="btn" data-act="backup">Back up</button><label class="btn lite filebtn"><input type="file" id="backup-file" accept="application/json,.json,.txt">Restore from file</label><button class="btn" data-act="copy">Copy progress as text</button></div>
<label for="paste">Or paste copied progress</label><textarea class="field" id="paste" rows="3" autocomplete="off" spellcheck="false"></textarea><div class="acts"><button class="btn" data-act="paste">Read pasted text</button></div>
${backNote?`<p class="picnote" role="status">${esc(backNote)}</p>`:''}${pending?`<div class="acts"><button class="btn lite" data-act="restore">Replace what's here</button><button class="btn" data-act="cancel">Cancel</button></div>`:''}</details>`;
const b64=d=>{const u=new Uint8Array(d);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const progress=()=>({date:S.date,ranks:S.ranks,done:S.done,own:S.own,stats:S.stats,a:S.a,b:S.b,target:S.target,dlc:S.dlc,spoil:S.spoil});
function backupText(withPics){
  const o={app:'p5r-guide',v:1,saved:new Date().toLocaleDateString('en-CA'),progress:progress()};
  if(withPics){o.pics={};for(const id in Pics.all){const{data,x,y,z}=Pics.all[id];o.pics[id]={x,y,z,jpeg:b64(data)}}}
  return JSON.stringify(o);
}
const dl=!APP&&window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
async function saveBackup(){
  const name='p5r-guide-backup.json',text=backupText(true),n=Object.keys(Pics.all).length,ok=`Backup saved${n?` with ${n} ${n===1?'picture':'pictures'}`:''}.`;
  try{
    if(!APP){
      const d=await Promise.race([dl,new Promise(r=>setTimeout(r,4000,null))]);
      if(!d)return say("Files can't be saved from this view. Use Copy progress as text.");
      await d.save({filename:name,data:text});return say(ok);
    }
    const f=new File([text],name,{type:'application/json'});
    if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return say(ok)}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);say(ok);
  }catch(e){say('No file was saved. Try again, or use Copy progress as text.')}
}
async function copyProgress(){try{await navigator.clipboard.writeText(backupText(false));say('Progress copied. Pictures are not included.')}catch(e){say('Copying was blocked. Try Back up instead.')}}
const doneKeys=()=>[...REQUESTS.map((_,i)=>'q'+i),...PALACES.flatMap(p=>['pal-'+p.id,...p.seeds.map((_,i)=>'s-'+p.id+i)]),...CROSS.map((_,i)=>'x'+i)];
// A backup is checked field by field, so a damaged or edited file can't break the guide.
function cleanProgress(p){
  const o={ranks:{},done:{},own:{},stats:{}},int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  if(typeof p.date==='string'&&/^\d{1,2}-\d{1,2}$/.test(p.date)){const n=stamp(p.date);if(n>=FIRST&&n<=LAST&&unstamp(n)===p.date)o.date=p.date}
  for(const l of LINKS)if(int(p.ranks?.[l.id],1,10))o.ranks[l.id]=p.ranks[l.id];
  for(const s of STATS)if(int(p.stats?.[s.n],1,5))o.stats[s.n]=p.stats[s.n];
  for(const k of doneKeys())if(p.done?.[k])o.done[k]=1;
  for(const n in NAME)if(p.own?.[n])o.own[n]=1;
  for(const k of['a','b','target'])if(Object.hasOwn(NAME,p[k]))o[k]=p[k];
  for(const k of['dlc','spoil'])if(typeof p[k]==='boolean')o[k]=p[k];
  return o;
}
function readBackup(text){
  pending=null;
  try{
    const o=JSON.parse(text);if(o.app!=='p5r-guide'||!o.progress)throw 0;
    const p=cleanProgress(o.progress),pics=o.pics&&typeof o.pics==='object'?o.pics:null,c=(n,a,b=a+'s')=>n+' '+(n===1?a:b);
    pending={p,pics};
    say(`Found a backup${/^\d{4}-\d\d-\d\d$/.test(o.saved)?' from '+o.saved:''}: date ${show(p.date||S.date)}, ${c(Object.keys(p.ranks).length,'confidant')}, ${c(Object.keys(p.done).length,'checked item')}, ${c(Object.keys(p.own).length,'persona')}, ${pics?c(Object.keys(pics).length,'picture'):'no pictures, so yours stay'}.`);
  }catch(e){say("That isn't a backup from this guide.")}
}
async function restore(){
  const{p,pics}=pending;pending=null;Object.assign(S,p);S.month=S.stage=S.pal='';let bad=0;
  if(pics)for(const l of Pics.SLOTS){
    const q=Object.hasOwn(pics,l.id)?pics[l.id]:null;
    if(!q){await Pics.remove(l.id);continue}
    try{await Pics.set(l.id,await Pics.revive(q))}catch(e){bad++}
  }
  say('Restored.'+(bad?` ${bad} of the pictures couldn't be read.`:'')+(pics?lost():''));
}

// today
function events(from,to){
  const e=[],add=(d,k,t,x)=>{const n=stamp(d);if(n>=from&&n<=to)e.push([n,d,k,t,x])};
  SCHOOL.forEach(q=>{if(!q[3])add(q[0],2,'Class: '+q[2],q[1])});
  EXAMS.forEach(x=>add(x[0],1,x[2]+' start','Exams run to '+show(x[1])+'. Answers are in School.'));
  PALACES.forEach((p,i)=>{if(S.done['pal-'+p.id])return;const k=palKnown(p),nm=k?p.n:'Palace '+(i+1);
    add(p.from,1,k?p.n+' opens':'A new Palace opens',p.to===p.from?'One day only. Prepare on 12/22.':'You have until '+show(p.to)+'.');
    if(p.route)add(p.route,0,'Secure the route in '+nm,'The calling card goes out the day after.');
    if(p.card&&p.card!==p.to)add(p.card,0,'Last day to send the calling card',nm);
    if(p.to!==p.from)add(p.to,0,'Last day for '+nm,'Missing it ends the game.')});
  REQUESTS.forEach((r,i)=>{if(!S.done['q'+i]&&!r[4]&&(S.spoil||stamp(r[3])<=now()))add(r[3],2,'New request',r[0])});
  CROSS.forEach((c,i)=>{if(!S.done['x'+i])add(c[0],2,'New crossword at Leblanc','Answer: '+c[2])});
  LINKS.forEach(l=>{if(l.t!=='a')add(l.from,2,known(l)?l.n+' becomes available':'Someone new becomes available',known(l)?l.how:hanged(l.a)+' arcana')});
  NOTES.forEach(x=>add(x[0],0,x[1],x[2]));
  return e.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
}
const rk=l=>S.ranks[l.id]||0;
const need=l=>{const r=rk(l)+1,g=l.gate?.[r]||(l.gate?.[2]&&r===1&&!l.r.some(x=>x[0]==='1')?l.gate[2]:'');if(!g)return'';const[n,v]=g.split(' ');return(S.stats[n]||1)<+v?g:''};
const locked=l=>{const k=l.lock?.[rk(l)+1];return k&&now()<stamp(k[0])?k:null};
function freeToday(){
  const[c,a,b]=cal(S.date);
  return LINKS.filter(l=>{
    if(l.t==='a'||l.vary||!past(l.from)||l.till&&now()>stamp(l.till)||rk(l)>=10||!l.d.includes(wday(S.date)))return false;
    const eve=l.t==='e',w=eve?b:a;if((w==='r'||w==='w')&&!l.rain)return false;
    return eve?(l.lb?'behl'.includes(c):'be'.includes(c)):'bdh'.includes(c);
  });
}
function today(){
  const n=now(),q=SCHOOL.find(q=>q[0]===S.date),[m,a]=S.date.split('-').map(Number),fr=freeToday(),up=events(n+1,n+30),c=cal(S.date);
  const td=events(n,n).filter(e=>!e[3].startsWith('Class')),p=palNow(),nx=palNext(),done=p&&S.done['pal-'+p.id];
  const len=p?stamp(p.to)-stamp(p.from)+1:0,used=p?n-stamp(p.from):0,left=p?stamp(p.to)-n:0;
  const fuse=p&&!done?`<div class="fuse"><p>${left?`${left} ${left===1?'day':'days'} left in the ${p.n}`:`Last day for the ${p.n}`}</p><div class="ticks" aria-hidden="true">${Array.from({length:len},(_,i)=>`<i class="${i<used?'off':i===used?'now':''}"></i>`).join('')}</div></div>`:
    `<div class="fuse"><p>${done?p.n+' is finished. ':''}${nx?`Next Palace opens on ${show(nx.from)}`:'No more Palaces after this'}</p></div>`;
  const rain=/r/.test(c.slice(1)),stat=exam(n);
  return`${installTip()}<section class="hero">${scene(p?p.id:'none',c[1]!=='-'?c[1]:c[2],p?'Drawing of the '+p.n:'A question mark on torn paper')}<h1 aria-label="${show(S.date)}">${cut(show(S.date))}</h1><div class="day">${DAY[wday(S.date)]}<span>${weather(S.date)}</span></div>${fuse}</section>
  <div class="dial"><button data-act="day" data-v="-1" aria-label="Previous day" ${n<=FIRST?'disabled':''}>&#8592;</button><select id="sel-m" aria-label="Month">${MS.map(x=>`<option value="${x}" ${x===m?'selected':''}>${MON[x]}</option>`).join('')}</select><select id="sel-d" aria-label="Day">${Array.from({length:dim(m)},(_,i)=>i+1).filter(x=>m!==4||x>=9).map(x=>`<option ${x===a?'selected':''}>${x}</option>`).join('')}</select><button data-act="day" data-v="1" aria-label="Next day" ${n>=LAST?'disabled':''}>&#8594;</button></div>
  <section class="paper ans pad ${q&&q[2].length>34?'many':''}">${q?`<p>${q[3]?'Exam today':'In class today'}. ${esc(q[1])}:</p><strong>${esc(q[2])}</strong>`:`<p>${stat?'Exam week, but no question to answer today.':'No class question today.'}</p>`}<p class="sub" style="margin-top:7px">${FREE[c[0]]}.</p></section>
  ${td.length?`<h2>Happening today</h2><ul class="rows paper">${td.map(e=>`<li class="row"><span class="num hot">Now</span><div><b>${esc(e[3])}</b><span class="sub">${esc(e[4])}</span></div></li>`).join('')}</ul>`:''}
  ${rain&&c[0]!=='n'?`<h2>Worth doing in the rain</h2><ul class="rows paper"><li class="row wide"><div><b>Study at the Shibuya diner</b><span class="sub">Rain adds an extra point of Knowledge.</span></div></li><li class="row wide"><div><b>Bathhouse in Yongen-Jaya</b><span class="sub">Rain gives more Charm.</span></div></li></ul>`:''}
  <h2>Free today</h2>${fr.length?`<p class="lead">If you have unlocked them. Maxed confidants drop off this list.</p><div class="grid">${fr.map(l=>tile(l)).join('')}</div>${past('6-10')&&rk(LINKS.find(l=>l.vary))<8&&n<=stamp('11-17')?'<p class="pad">Akechi may be around too. His days vary.</p>':''}`:`<p class="lead">${c[0]==='n'?'The story fills today.':'No one on the schedule. Good for stats, Mementos or a Palace.'}</p>`}
  <h2>Next 30 days</h2><ul class="rows paper">${up.map(e=>`<li class="row"><span class="num ${e[2]===0?'hot':''}">${show(e[1])}</span><div><b>${esc(e[3])}</b><span class="sub">${esc(e[4])}</span></div></li>`).join('')||'<li class="empty">Nothing left on the calendar.</li>'}</ul>
  <h2>Settings</h2>${tog('spoil','Show spoilers: names, Palaces, bosses and requests before their date')}<div style="height:3px"></div>${tog('dlc','Include DLC personas in Fusion')}
  <footer><p>Set the date to match your save. Your date, ranks, checked items and pictures stay on this device only.</p>${backupBox()}<details><summary>Sources</summary><ul>${SOURCES.map(s=>`<li>${s[0]}: <a href="${s[2]}">${s[1]}</a></li>`).join('')}</ul></details><p>Unofficial fan guide. Persona 5 Royal belongs to Atlus and Sega.</p></footer>`;
}

// school
function school(){
  const h=top('School','Class and exam answers, stats and crosswords.')+seg('school',[['answers','Answers'],['stats','Stats'],['cross','Crosswords']]);
  if(S.school==='stats')return h+stats();
  const n=now();
  if(S.school==='cross')return h+`<p class="pad">Look on the inner table at Leblanc in the evening. Each one is free Knowledge. Miss one and it waits for you, and the order never changes.</p><ul class="rows paper">${CROSS.filter(c=>S.spoil||past('12-24')||stamp(c[0])<stamp('1-1')).map(c=>{const i=CROSS.indexOf(c),k='x'+i;return`<li><label class="req ${S.done[k]?'done':''}"><input type="checkbox" id="${k}" data-done="${k}" ${S.done[k]?'checked':''}><div><h3>${esc(c[2])}</h3><p class="sub">${show(c[0])}. ${esc(c[1])}</p></div></label></li>`}).join('')}</ul>`;
  const ms=[4,5,6,7,9,10,11,12,...(S.spoil||past('12-24')?[1]:[])],m0=+S.date.split('-')[0],cur=S.month||String(ms.includes(m0)?m0:9);
  return h+chips('month',ms.map(m=>[String(m),MON[m]]),cur)+`<ul class="rows paper">${SCHOOL.filter(q=>q[0].split('-')[0]===cur).map(q=>`<li class="row ${q[0]===S.date?'now':stamp(q[0])<n?'past':''}"><span class="num ${q[3]&&q[0]!==S.date?'hot':''}">${show(q[0])}</span><div><b class="big">${esc(q[2])}</b><span class="sub">${q[3]?'Exam. ':''}${esc(q[1])}</span></div></li>`).join('')}</ul><p class="pad">Exam days are in red. The top spot also needs high Knowledge.</p>`;
}
function stats(){
  const P=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/5;return[(195+Math.cos(a)*r).toFixed(1),(132+Math.sin(a)*r).toFixed(1)].join(' ')},v=STATS.map(s=>S.stats[s.n]||1);
  const chart=`<svg viewBox="0 0 390 256" style="display:block;width:100%;max-width:460px;margin:auto" role="img" aria-label="${STATS.map((s,i)=>s.n+' '+v[i]).join(', ')}">${[5,4,3,2,1].map(k=>`<path d="M${[0,1,2,3,4].map(i=>P(i,k*17)).join('L')}z" fill="${k%2?'#e6e3e1':'#fff'}" stroke="#bbb6b3"/>`).join('')}<path d="M${v.map((x,i)=>P(i,x*17)).join('L')}z" fill="#d90a1c"/>${STATS.map((s,i)=>{const[x,y]=P(i,104).split(' ').map(Number);return`<text x="${x+(i===0?0:i<3?-8:8)}" y="${y+(i===0?2:4)}" text-anchor="${i===0?'middle':i<3?'start':'end'}" font-family="Anton,Impact,sans-serif" font-size="18">${s.n} ${v[i]}</text>`}).join('')}</svg>`;
  return`<div class="paper" style="margin-top:14px;padding-top:8px">${chart}</div>`+STATS.map((s,i)=>`<h2>${s.n}</h2><div class="dots five">${[1,2,3,4,5].map(k=>`<button data-act="stat" data-id="${s.n}" data-v="${k}" aria-pressed="${v[i]>=k}" aria-label="${s.n} rank ${k}">${k===5?'Max':k}</button>`).join('')}</div><p class="lead" style="padding-top:8px">${v[i]<5?`Rank ${v[i]+1} starts at ${s.need[v[i]-1]} points.`:'Maxed.'} ${LINKS.filter(l=>known(l)&&l.gate&&Object.values(l.gate).some(g=>g.startsWith(s.n))).map(l=>nick(l)+' needs '+Object.values(l.gate).filter(g=>g.startsWith(s.n)).map(g=>g.split(' ')[1]).join(' and ')).join(', ')}</p><ul class="rows paper">${s.ways.map(w=>`<li class="row wide"><div><b>${esc(w[0])}</b><span class="sub">${esc(w[1])}</span></div></li>`).join('')}</ul>`).join('');
}

// confidants
const face=id=>`<img data-face="${id}" src="${Pics.all[id].url}" alt="" draggable="false">`;
function tile(l,add){
  const r=rk(l);
  if(!known(l))return`<div class="tile shut"><a href="#link-${l.id}"><span class="bg"></span>${glyph(l.a)}<span class="ar">${hanged(l.a)}</span><span class="nm">?<small>From ${show(l.from)}</small></span></a></div>`;
  const pic=Pics.all[l.id],lk=locked(l),g=need(l),line=r>=10?'Maxed':lk?'Opens '+show(lk[0]):g?'Needs '+g:l.royal&&r<(l.id==='maruki'?9:l.id==='akechi'?8:5)?`Rank ${l.id==='maruki'?9:l.id==='akechi'?8:5} by ${l.id==='kasumi'?'12/17':'11/17'}`:l.role;
  return`<div class="tile ${pic?'has':''} ${r>=10?'max':''}"><a href="#link-${l.id}">${pic?`<span class="frame">${face(l.id)}</span>`:`<span class="bg"></span>${glyph(l.a)}`}${r?`<span class="rk">${r>=10?'Max':r}</span>`:''}<span class="ar">${hanged(l.a)}</span><span class="nm">${esc(nick(l))}<small class="${line===l.role||r>=10?'':'hot'}">${line}</small></span></a>${add&&!pic?`<label class="addpic"><input type="file" accept="image/*" id="pic-${l.id}" data-pic="${l.id}" aria-label="Add a picture of ${esc(l.n)}"><span>+ Picture</span></label>`:''}</div>`;
}
let picNote='',cropOpen=false;
const picBar=()=>{const n=Pics.SLOTS.filter(l=>Pics.all[l.id]).length,t=Pics.SLOTS.length;return`<div class="picbar"><label class="btn lite filebtn"><input type="file" accept="image/*" multiple id="pic-many" data-pics="1">Add all pictures</label><p>${n===t?`All ${t} pictures added.`:`${n} of ${t} added. Pick several at once.`}</p></div>${picNote?`<p class="picnote" role="status">${esc(picNote)}</p>`:''}`};
const shopOf=g=>Object.keys(SHOPS).find(s=>SHOPS[s].split(', ').includes(g))||'Shop not listed in my source';
const giftList=id=>`<ul class="rows paper">${GIFTS[id].flatMap((s,k)=>s.split(', ').map(g=>`<li class="row" style="grid-template-columns:1fr 44px"><div><b>${esc(g)}</b><span class="sub">${esc(shopOf(g))}</span></div><span class="num ${k?'':'hot'}">+${3-k}</span></li>`)).join('')}</ul>`;
function people(){
  const h=top('Confidants','Tap someone for unlock steps and the best replies.')+seg('people',[['people','People'],['week','Week'],['royal','Royal route'],['gifts','Gifts']]);
  if(S.people==='people')return h+picBar()+`<div class="grid">${LINKS.map(l=>tile(l,1)).join('')}</div>${spoilBox()}`;
  if(S.people==='week')return h+[1,2,3,4,5,6,0].map(d=>`<h2>${DAY[d]}</h2><ul class="rows paper">${LINKS.filter(l=>l.d.includes(d)&&known(l)&&!(l.till&&now()>stamp(l.till))).map(l=>`<li><a class="persona" style="grid-template-columns:1fr auto" href="#link-${l.id}"><span style="font:inherit;color:inherit"><b>${esc(l.n)}</b><small>${esc(l.at)}</small></span><small>${l.t==='e'?'Evening':'Daytime'}${l.rain?'':', not in rain'}</small></a></li>`).join('')||'<li class="empty">No one yet. People appear here once their date comes.</li>'}</ul>`).join('')+'<p class="pad">'+(S.spoil||past('6-10')?'Akechi has no fixed days. ':'')+'Exams, trips and story days override all of this.</p>';
  if(S.people==='royal')return h+`<p class="pad">Persona 5 Royal has an extra story after December. It is easy to lock yourself out, so keep these three on track.</p>`+[['maruki',9,'Required. Without this the extra story never opens.'],['akechi',8,'Adds scenes to the extra story. Some guides allow until 11/24, so 11/17 is the safe date.'],['kasumi',5,'Adds scenes and lets her keep ranking up later.']].map(([id,t,w])=>{const l=LINKS.find(x=>x.id===id),r=rk(l),by=id==='kasumi'?'12-17':'11-17',ok=r>=t,left=stamp(by)-now();return`<h2>${esc(l.n)}</h2><div class="dots" style="grid-template-columns:repeat(${t},1fr)">${Array.from({length:t},(_,i)=>`<button data-act="rank" data-id="${id}" data-v="${i+1}" aria-pressed="${r>i}" aria-label="Rank ${i+1}">${i+1}</button>`).join('')}</div><div class="paper pad"><p class="${ok||left<0?'':'hot'}" style="font-weight:600">${ok?'Done. You reached rank '+t+'.':left<0?'The date has passed.':`Rank ${t} by ${show(by)}. ${left} ${left===1?'day':'days'} left.`}</p><p style="margin-top:5px">${w}</p>${Object.entries(l.lock||{}).map(([,v])=>`<p class="sub" style="margin-top:5px">${v[1]}</p>`).join('')}<p style="margin-top:8px"><a href="#link-${id}">See the best replies</a></p></div>`}).join('')+NOTES.filter(x=>x[3]&&(S.spoil||past(x[0]))).map(x=>`<h2>${show(x[0])}: ${esc(x[1].toLowerCase())}</h2><div class="paper pad"><details><summary>Show the safe answer</summary><p>${esc(x[3])}</p></details></div>`).join('');
  return h+`<p class="pad">Each gift works once. Give it when you meet, with a persona of the same arcana in your stock. Some gifts need you to know the person better first.</p>`+LINKS.filter(l=>GIFTS[l.id]&&known(l)).map(l=>`<h2>${esc(l.n)}</h2>${giftList(l.id)}`).join('');
}
function answer(r){const ps=r.split('|');return`<ol class="${ps.length<2?'one':''}">${ps.map(p=>`<li>${p.split(' / ').map(x=>/^\*.*\*$/.test(x)?`<span class="hot">${esc(x.slice(1,-1))} (romance)</span>`:esc(x)).join(' <span class="or">or</span> ')}</li>`).join('')}</ol>`}
function link(id){
  const l=LINKS.find(x=>x.id===id);if(!l)return people();
  if(!known(l))return top(hanged(l.a),`Someone new. You can meet them from ${show(l.from)}.`)+`<p class="pad">This page stays hidden until your date reaches ${show(l.from)}, so the story isn't spoiled.</p>`+spoilBox();
  const r=rk(l),ps=PERSONAS.filter(p=>p[1]===l.a&&!isGem(p[0])&&(S.dlc||!p[10])),ult=PERSONAS.find(p=>p[9]===hanged(l.a)+' Rank 10'),pic=Pics.all[id];
  const cap=l.hide&&!S.spoil&&!past(l.hideTill)?l.hide:10,stop=l.r?10:0;
  const head=`<header class="lhead ${pic?'has':''}">${pic?`<div class="frame">${face(id)}</div>`:''}<div>${glyph(l.a)}${pic?`<h1>${esc(l.n)}</h1>`:title(nick(l))}<p>${hanged(l.a)} arcana. ${l.role}. ${r?(r>=10?'Maxed.':'You are at rank '+r+'.'):'Not started.'}</p><label class="btn lite filebtn"><input type="file" accept="image/*" id="pic-${id}" data-pic="${id}">${pic?'Change picture':'Add a picture'}</label></div></header>${picNote?`<p class="picnote" role="status">${esc(picNote)}</p>`:''}${pic?`<details class="crop" ${cropOpen?'open':''}><summary>Adjust or remove picture</summary><p>Tap the face to center it, then zoom.</p><button class="whole" data-act="aim" data-id="${id}" aria-label="Tap the face to center the picture"><img src="${pic.url}" alt="" width="${pic.w}" height="${pic.h}"><span style="left:${pic.x*100}%;top:${pic.y*100}%"></span></button><label class="zoom">Zoom<input type="range" id="zoom" min="1" max="4" step="0.05" value="${pic.z}" data-zoom="${id}"></label><button class="btn" data-act="unpic" data-id="${id}">Remove picture</button></details>`:''}`;
  const rowOf=k=>l.r.filter(x=>x[0]===String(k)||x[0]===k+'+');
  const ranks=[];for(let k=1;k<=cap&&stop;k++){const f=rowOf(k);if(!f.some(x=>x[0]===String(k)))ranks.push([k,String(k),k===1?'Any reply works, or it starts by itself':k>=9||id==='kasumi'?'Happens by itself in the story':'Any reply works','']);f.forEach(x=>ranks.push([k,x[0],x[1],x[2]||'']))}
  const lk=Object.entries(l.lock||{});
  const pk=l.p.map(x=>x.split('|')).filter(x=>x[3]!=='s'||S.spoil||cap===10&&l.hide||id==='akechi'&&past('10-29'));
  return head+(l.warn&&!(id==='maruki'&&r>=9||id==='akechi'&&r>=8||id==='kasumi'&&r>=5)?`<p class="warn">${esc(l.warn)}</p>`:'')+
  `<dl class="facts paper"><dt>Unlock</dt><dd>${esc(l.how)}</dd>${l.t!=='a'?`<dt>From</dt><dd>${show(l.from)}${l.till?' to '+show(l.till):''}</dd><dt>Where</dt><dd>${esc(l.at)}${l.t==='e'?', evening':''}</dd><dt>Days</dt><dd>${l.vary?'Varies':`<span class="week">${D1.map((x,i)=>`<span class="${l.d.includes(i)?'on':''}">${x}</span>`).join('')}</span>${l.rain?'':'<span class="sub">Not on rainy days</span>'}`}</dd>`:''}${lk.length?`<dt>Wait</dt><dd>${lk.map(x=>x[1][1]).join(' ')}</dd>`:''}${ult?`<dt>Max rank</dt><dd>Unlocks <a href="#p-${slug(ult[0])}">${esc(ult[0])}</a></dd>`:''}</dl>`+
  (l.r?`<h2>Best replies</h2><p class="lead">Tap a rank once you reach it. Questions where nothing earns points are left out.</p><ul class="rows paper">${ranks.map(([k,lab,x,nd])=>`<li><button class="rank ${r>=k?'done':r===k-1?'next':''}" data-act="rank" data-id="${id}" data-v="${k}" aria-pressed="${r>=k}" aria-label="Rank ${lab.replace('+',', extra scene after')}"><span class="no">${lab}</span><span>${nd?`<span class="need">Needs ${/^(Kn|Gu|Pr|Ki|Ch)/.test(nd)?esc(nd):''}${/^(Kn|Gu|Pr|Ki|Ch)/.test(nd)?'':esc(nd[0].toLowerCase()+nd.slice(1)).replace('clear ','you to clear ').replace('be ready','you to be ready')}</span>`:''}${answer(x)}</span></button></li>`).join('')}</ul>${cap<10?`<p class="pad">Later ranks appear after ${show(l.hideTill)}. They give away part of the story.</p>`:''}`:`<h2>Your rank</h2><div class="dots">${Array.from({length:10},(_,i)=>`<button data-act="rank" data-id="${id}" data-v="${i+1}" aria-pressed="${r>i}" aria-label="Rank ${i+1}">${i+1}</button>`).join('')}</div>`)+
  (pk.length?`<h2>Perks</h2><ul class="rows paper">${pk.map(x=>`<li class="row" style="grid-template-columns:46px 1fr"><span class="num ${r>=+x[0]?'hot':''}">${x[0]==='10'?'Max':x[0]}</span><div><b>${esc(x[1])}</b><span class="sub">${esc(x[2]||PERK[x[1]]||TALK)}.</span></div></li>`).join('')}</ul>`:'')+
  (GIFTS[id]?`<h2>Gifts</h2>${giftList(id)}`:'')+
  (l.t!=='a'&&ps.length?`<h2>Carry one of these</h2><p class="lead">A ${hanged(l.a)} persona in your stock earns extra points every time you meet.</p><ul class="rows paper">${ps.map(p=>`<li>${plink(p,'Level '+p[2]+(p[10]?', DLC':''))}</li>`).join('')}</ul>`:'');
}

// fusion
const fusion=()=>top('Fusion','')+seg('mode',[['picks','Picks'],['pair','Fuse two'],['find','Recipes'],['list','All '+engine().pool.length]])+({picks,pair,find,list})[S.mode]();
const slot=(k,label)=>{const p=NAME[S[k]];return`<button class="slot" data-act="pick" data-v="${k}"><small>${label}</small><b>${esc(p[0])}</b><span>${hanged(p[1])}, level ${p[2]}</span></button>`};
const opts=own=>`<div class="opts" ${own?'':'style="grid-template-columns:1fr"'}>${tog('dlc','Include DLC')}${own?tog('ownOnly','Only mine'):''}</div>`;
const sum=([a,b])=>a[2]+b[2];
const easy=(n,lv)=>engine().recipes(n).filter(([a,b])=>Math.max(a[2],b[2])<=lv&&!a[9]&&!b[9]&&!a[10]&&!b[10]&&!isGem(a[0])&&!isGem(b[0])).sort((x,y)=>sum(x)-sum(y))[0];
const how=(n,lv)=>{const r=SPECIAL[n]||(easy(n,lv)||[]).map(p=>p[0]);return r.length?r.map(esc).join(' + '):'See its page for recipes'};
function picks(){
  const i=Math.max(0,PALACES.findIndex(p=>stamp(p.to)>=now()&&!S.done['pal-'+p.id])),k=S.stage===''?i:+S.stage,s=PALACES[k],ok=palKnown(s);
  const areas=SHADOWS.filter(x=>s.area.includes(x[3])),lv=areas.map(x=>x[1]),wk=ELS.map((e,j)=>[e,areas.filter(x=>x[4][j]==='w').length]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  return chips('stage',PALACES.map((p,j)=>[String(j),show(p.from)]),String(k))+`<section class="stage"><p>${k===i?'Your next stage':k<i?'Earlier stage':'Later stage'}</p><h3>${ok?s.n:'Palace '+(k+1)}, by ${show(s.to)}</h3><p>Aim for about level ${s.lv}. Shadows here run from level ${Math.min(...lv)} to ${Math.max(...lv)}. ${wk.join(', ').replace(/, ([^,]*)$/,' and $1')} hit the most weaknesses.</p></section>
  <ul class="rows paper">${PICKS[s.id].map(([n,job,why,g])=>{const p=NAME[n];return`<li class="pick ${S.own[n]?'own':''}"><span class="num">${p[2]}</span><div><h3><a href="#p-${slug(n)}">${esc(n)}</a></h3><span class="job">${job}</span><p>${esc(why)}</p><p class="sub"><strong>${SPECIAL[n]?'Special recipe':'Fuse'}:</strong> ${how(n,s.lv+2)}</p>${p[9]?`<p class="sub"><strong>Needs:</strong> ${esc(p[9])}</p>`:''}<p class="sub">Picked from: ${[...g].map(x=>GUIDES[x]).join(', ')}</p></div></li>`}).join('')}</ul>
  <p class="pad">You don't need all of them. Fusing a persona whose confidant you have ranked up gives it bonus levels right away.</p>`;
}
const cant=p=>{const no=INH.filter((_,i)=>p[11][i]==='0');return no.length?`${esc(p[0])} can't inherit ${no.join(', ')} skills.`:`${esc(p[0])} can inherit every type.`};
function pass(A,B,r){const has=new Set(r[5].map(s=>s[0])),seen=new Set;return[...A[5],...B[5]].filter(([s])=>{const i=INH.indexOf(TYPE[SKILLS[s][0]]);if(has.has(s)||seen.has(s)||SKILLS[s][0]==='tra'||i>=0&&r[11][i]==='0')return false;seen.add(s);return true})}
const skill=([s,l])=>{const k=SKILLS[s];return`<li class="skill"><span>${l||''}</span><div><b>${esc(s)}</b> <span class="sub">${TYPE[k[0]]}${k[1]?', '+k[1]:''}</span>${k[2]?`<br><span class="sub">${esc(k[2])}.</span>`:''}</div></li>`};
function pair(){
  const r=engine().fuse(S.a,S.b),A=NAME[S.a],B=NAME[S.b];
  return`<div class="pair">${slot('a','First')}${slot('b','Second')}</div>${r?`<a class="result" href="#p-${slug(r[0])}"><b>${esc(r[0])}</b><span>${hanged(r[1])}, level ${r[2]}${r[9]?'. Needs: '+esc(r[9]):''}</span></a>`:`<div class="result"><b>No result</b><span>${S.a===S.b?'Pick two different personas.':!S.dlc&&(A[10]||B[10])?'Turn on DLC to use these personas.':'These two cannot be fused together.'}</span></div>`}${opts()}
  ${r?`<h2>Skills ${esc(r[0])} starts with</h2><ul class="rows paper">${r[5].filter(s=>!s[1]).map(skill).join('')}</ul><h2>Skills you can pass on</h2><p class="lead">From both ingredients. ${cant(r)}</p><ul class="rows paper">${pass(A,B,r).map(skill).join('')||'<li class="empty">Nothing new to inherit.</li>'}</ul>`:''}`;
}
let shown=40;
const ing=p=>`<a class="${S.own[p[0]]?'own':''}" href="#p-${slug(p[0])}"><b>${esc(p[0])}</b><small>${isGem(p[0])?'Treasure Demon':hanged(p[1])} ${p[2]}</small></a>`;
function recipes(name){
  const p=NAME[name],sp=SPECIAL[name];
  if(isGem(name))return`<div class="paper pad"><p><b>Treasure Demons can't be fused.</b> ${esc(TREASURE[name])}. Fuse one with a normal persona to move that persona up or down within its arcana.</p></div>`;
  if(p[10]&&!S.dlc)return`<p class="pad paper">${esc(name)} is DLC. Turn on Include DLC to see recipes.</p>`;
  if(sp&&sp.length>2)return`<h2>Special recipe</h2><p class="lead">This one has a single fixed recipe.</p><ul class="rows paper">${sp.map(n=>`<li>${plink(NAME[n])}</li>`).join('')}</ul>`;
  const max=+S.max||99,all=engine().recipes(name),l=all.filter(([a,b])=>a[2]<=max&&b[2]<=max&&(!S.ownOnly||S.own[a[0]]&&S.own[b[0]])).sort((x,y)=>sum(x)-sum(y));
  return`<h2>${l.length} ${l.length===1?'recipe':'recipes'}</h2><p class="lead">Lowest levels first.${l.length<all.length?` Filters hide ${all.length-l.length}.`:''}</p><ul class="rows paper">${l.slice(0,shown).map(r=>`<li class="recipe">${ing(r[0])}${ing(r[1])}</li>`).join('')||'<li class="empty">No recipe fits these filters. Raise the level limit or turn off Only mine.</li>'}</ul>${l.length>shown?`<div class="pad"><button class="btn lite" data-act="more" style="width:100%">Show ${Math.min(40,l.length-shown)} more</button></div>`:''}`;
}
const maxBox=`<label class="check" style="margin-top:3px">Highest ingredient level<input class="field" id="f-max" data-in="max" inputmode="numeric" placeholder="Any" style="width:92px;margin-left:auto"></label>`;
const find=()=>{const p=NAME[S.target];return`<div style="padding-top:14px"><button class="slot" data-act="pick" data-v="target"><small>I want</small><b>${esc(p[0])}</b><span>${hanged(p[1])}, level ${p[2]}${p[9]?'. Needs: '+esc(p[9]):''}</span></button></div>${opts(1)}${maxBox}<div id="out">${recipes(S.target)}</div>`};
const list=()=>`<input class="field" id="f-pq" data-in="pq" type="search" placeholder="Search name, arcana or skill" style="margin-top:14px">${chips('arc',[['All','All'],['Mine','Mine'],...CHART.races.map(r=>[r,hanged(r)])])}${opts()}<div id="out">${plist()}</div>`;
function plist(){
  const q=S.pq.trim().toLowerCase(),l=PERSONAS.filter(p=>(S.dlc||!p[10])&&(S.arc==='All'||(S.arc==='Mine'?S.own[p[0]]:p[1]===S.arc))&&(!q||p[0].toLowerCase().includes(q)||hanged(p[1]).toLowerCase().includes(q)||p[5].some(s=>s[0].toLowerCase().includes(q))));
  return`<h2>${l.length} ${l.length===1?'persona':'personas'}</h2><ul class="rows paper">${l.map(p=>`<li>${plink(p,hanged(p[1])+(p[10]?', DLC':isGem(p[0])?', Treasure Demon':''),affin(p[3],'Weak').length?'Weak '+affin(p[3],'Weak').join(', '):'')}</li>`).join('')||`<li class="empty">${S.arc==='Mine'?'Open a persona and mark it as yours to build this list.':'No persona matches.'}</li>`}</ul>`;
}
function persona(s){
  const p=BYSLUG[s];if(!p)return fusion();
  const[n,a,lv,res,st,sk,trait,item,itemR,un,isDlc]=p;
  return`<header class="top"><h1 class="long">${esc(n)}</h1><p>${hanged(a)}, level ${lv}.${un?' Needs: '+esc(un)+'.':''}${isDlc?' DLC.':''}${isGem(n)?' Treasure Demon.':''}</p></header>
  <div class="opts" style="margin-top:12px"><button class="btn lite" data-act="own" data-v="${esc(n)}" aria-pressed="${!!S.own[n]}">${S.own[n]?'Remove from mine':'Mark as mine'}</button><button class="btn" data-act="use" data-v="${esc(n)}">Use in Fuse two</button></div>
  <div class="aff">${ELS.map((e,i)=>{const k=RES[res[i]];return`<div class="${k==='Weak'?'w':k?'g':''}">${e}<b>${k||'-'}</b></div>`}).join('')}</div>
  <section class="paper" style="padding:12px 0;margin-top:2px">${['Strength','Magic','Endurance','Agility','Luck'].map((x,i)=>`<div class="stat"><span>${x}</span><b>${st[i]}</b><i style="width:${Math.min(100,st[i])}%"></i></div>`).join('')}<p class="sub" style="padding:10px 16px 0">${cant(p)}</p></section>
  <h2>Trait and item</h2><ul class="rows paper"><li class="row wide"><div><b>${esc(trait)}</b><span class="sub">${esc(SKILLS[trait][2])}.</span></div></li>${item&&item!=='-'?`<li class="row wide"><div><b>${esc(item)}</b><span class="sub">What the electric chair turns it into.${itemR&&itemR!=='-'?` During a fusion alarm: ${esc(itemR)}.`:''}</span></div></li>`:''}</ul>
  <h2>Skills</h2><ul class="rows paper">${sk.map(skill).join('')}</ul>
  <h2>How to get it</h2>${isGem(n)?'':opts(1)+maxBox}<div id="out">${recipes(n)}</div>`;
}

// palaces
const shadowRow=(x,where)=>{const w=affin(x[4],'Weak');return`<li class="row"><span class="num">${x[1]}</span><div><b>${esc(x[0])}</b><span class="${w.length?'hot':'sub'}" style="font-weight:600">${w.length?'Weak to '+w.join(', '):'No weakness'}</span> <span class="sub">${[affText(x[4]),x[6],where?areaName(x[3]):''].filter(Boolean).map(esc).join('. ')}.</span></div></li>`};
const areaName=a=>{const p=PALACES.find(p=>p.area.includes(a));return p?p.n:a+', Mementos'};
const areaOk=a=>{const p=PALACES.find(p=>p.area.includes(a));if(p)return palKnown(p);const m=PATHS.find(x=>x[0]===a);return S.spoil||!m||past(m[1])};
function palace(p){
  const i=PALACES.indexOf(p),fin=S.done['pal-'+p.id];
  if(!palKnown(p))return`<section class="pal">${banner('none')}<h3>Palace ${i+1}</h3><p>Opens ${show(p.from)}. Its name, boss and Shadows appear here on that day.</p></section>`+spoilBox();
  const sh=SHADOWS.filter(x=>p.area.includes(x[3])).sort((a,b)=>a[1]-b[1]),one=p.from===p.to;
  return`<section class="pal">${banner(p.id)}<h3>${p.n}</h3><p>${one?`${show(p.from)} only.`:`Open ${show(p.from)} to ${show(p.to)}. ${p.card?`Calling card by ${show(p.card)}.`:''}`} Aim for about level ${p.lv}.</p></section>
  <label class="check"><input type="checkbox" id="pal-${p.id}" data-done="pal-${p.id}" ${fin?'checked':''}>I finished this Palace</label>
  <ul class="rows paper"><li class="row wide"><div><b>Party: ${esc(p.party)}</b>${p.note?`<span class="sub">${esc(p.note)}</span>`:''}</div></li><li class="boss"><details ${S.spoil?'open':''}><summary>Boss notes (spoilers)</summary><p><b>${esc(p.boss)}.</b> ${esc(p.weak)}</p><p>${esc(p.how)}</p>${p.rows?`<table>${p.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`:''}</details><p><a href="#fusion" data-stage="${i}">Personas to bring</a></p></li></ul>
  ${p.seeds.length?`<h2>Will Seeds</h2><p class="lead">Three in order. Collect all of them for an accessory. If you miss one, Jose sells it.</p><ul class="rows paper">${p.seeds.map((s,k)=>{const id='s-'+p.id+k;return`<li><label class="seed"><input type="checkbox" id="${id}" data-done="${id}" ${S.done[id]?'checked':''}><span>${esc(s)}</span></label></li>`}).join('')}</ul>`:''}
  <h2>Shadows inside</h2><ul class="rows paper">${sh.map(x=>shadowRow(x)).join('')}</ul>`;
}
function palaces(){
  const h=top('Palaces','')+seg('palaces',[['now','This Palace'],['all','All Palaces'],['shadows','Shadows']]);
  if(S.palaces==='shadows'){const a=[...new Set(SHADOWS.map(x=>x[3]))].filter(areaOk),ord=['Castle','Museum','Bank','Pyramid','Spaceport','Casino','Cruiser','Depths','Qliphoth','Laboratory'];a.sort((x,y)=>(ord.indexOf(x)+1||99)-(ord.indexOf(y)+1||99));if(!a.includes(S.area))S.area=a[0]||'';return h+`<input class="field" id="f-sq" data-in="sq" type="search" placeholder="Search a Shadow or its persona" style="margin-top:14px">${chips('area',a.map(x=>[x,x]))}<div id="out">${slist()}</div><p class="pad">Shadows from places you haven't reached stay hidden.</p>${spoilBox()}`}
  if(S.palaces==='all')return h+`<ul class="rows paper" style="margin-top:14px">${PALACES.map((p,i)=>`<li><button class="persona" data-act="pal" data-v="${p.id}" style="grid-template-columns:62px 1fr auto"><span style="color:inherit">${show(p.from)}</span><span><b>${palKnown(p)?p.n:'Palace '+(i+1)}</b><small>${p.to===p.from?'One day only':'Last day '+show(p.to)}</small></span><small>${S.done['pal-'+p.id]?'Finished':palKnown(p)?'':'Hidden'}</small></button></li>`).join('')}</ul>${spoilBox()}`;
  return h+palace(PALACES.find(p=>p.id===S.pal)||palNow()||palNext()||PALACES[PALACES.length-1]);
}
function slist(){
  const q=S.sq.trim().toLowerCase(),l=SHADOWS.filter(x=>areaOk(x[3])&&(q?x[0].toLowerCase().includes(q)||x[6].toLowerCase().includes(q):x[3]===S.area));
  return`<ul class="rows paper">${l.map(x=>shadowRow(x,q)).join('')||`<li class="empty">${q?'No Shadow matches in the places you have reached.':'Nothing here yet. The first Palace opens on 4/18.'}</li>`}</ul>`;
}

// mementos
function mementos(){
  const n=now(),cnt=REQUESTS.filter((_,i)=>S.done['q'+i]).length,h=top('Mementos',`${cnt} of ${REQUESTS.length} requests done.`)+`<div class="meter" style="margin-top:12px"><i style="width:${cnt/REQUESTS.length*100}%"></i></div>`+seg('reqs',[['open','Open now'],['all','All'],['done','Done'],['tips','Paths and tips']]).replace('class="seg"','class="seg" style="margin-top:3px"');
  if(S.reqs==='tips')return h+`<h2>When each path opens</h2><ul class="rows paper">${PATHS.map(p=>`<li class="row"><span class="num">${show(p[1])}</span><b class="big">${S.spoil||past(p[1])?esc(p[0]):'Next path'}</b></li>`).join('')}</ul><p class="lead" style="padding-top:12px">Some paths also need a new teammate or a finished Palace. The dates are the earliest ones I found.</p>
  <h2>The Reaper</h2><div class="paper pad"><p>If you stay too long on one floor you'll hear chains. Leave at once. It has no weakness, and early on it will wipe you out. The flu season from the night of 11/13 to 11/15 is when players hunt it, because Shadows can start a fight already in Despair.</p></div>
  <h2>Weather</h2><div class="paper pad"><p>Rainy, pollen, flu and cold-wave days change what Shadows do and which skills help. Today shows the forecast. One late request can't be done on rainy or cold days.</p></div>
  <h2>Clear them in batches</h2><div class="paper pad"><p>A trip uses your whole day slot, so wait until several requests are open. Finish everything from the main story by 12/22, your last free day that year.</p></div>`;
  const l=REQUESTS.map((r,i)=>[r,i]).filter(([r,i])=>{const d=S.done['q'+i];return S.reqs==='all'||(S.reqs==='done'?d:!d&&past(r[3]))});
  return h+`<ul class="rows paper">${l.map(([r,i])=>{const k='q'+i,ok=S.spoil||past(r[3])||S.done[k];return ok?`<li class="req ${S.done[k]?'done':''}"><input type="checkbox" id="${k}" data-done="${k}" ${S.done[k]?'checked':''} aria-label="${esc(r[0])} done"><div><label for="${k}"><h3>${esc(r[0])}</h3></label><p>${esc(r[5])}. ${esc(r[1])}</p><p class="${r[2]?'hot':'sub'}" style="font-weight:600">${r[2]?(r[2].startsWith('Only')?esc(r[2]):'Weak to '+esc(r[2])):'No weakness listed'}</p><p class="sub">${r[4]?'Needs: '+esc(r[4])+'. ':'Opens '+show(r[3])+'. '}Reward: ${esc(r[6])}</p></div></li>`:`<li class="req"><span></span><div><h3>Hidden request</h3><p class="sub">Appears from ${show(r[3])}</p></div></li>`}).join('')||`<li class="empty">${S.reqs==='done'?'Tick a request to move it here.':n<stamp('5-7')?'Mementos opens on 5/7.':'Nothing open right now.'}</li>`}</ul>${spoilBox()}`;
}

// routing
const VIEWS={today,school,confidants:people,fusion,palaces,mementos};
function draw(keep){
  const h=location.hash.slice(1)||'today',y=scrollY;let html,tab=h;
  if(h.startsWith('link-')){html=link(h.slice(5));tab='confidants'}
  else if(h.startsWith('p-')){html=persona(h.slice(2));tab='fusion'}
  else{if(!Object.hasOwn(VIEWS,h))tab='today';html=VIEWS[tab]()}
  view.innerHTML=(APP&&/^(link|p)-/.test(h)?'<button class="back" data-act="back">&#8592; Back</button>':'')+html;
  document.querySelectorAll('[data-in]').forEach(i=>i.value=S[i.dataset.in]);
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const on=view.querySelector('.chips [aria-pressed=true]');if(on)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.offsetLeft-16;
  Pics.placeAll();scrollTo(0,keep?y:0);save();
}
const out=()=>{const h=location.hash.slice(1),o=$('#out');if(!o)return;o.innerHTML=h.startsWith('p-')?recipes(BYSLUG[h.slice(2)][0]):h==='palaces'?slist():S.mode==='find'?recipes(S.target):plist();save()};
const setDate=n=>{S.date=unstamp(Math.max(FIRST,Math.min(LAST,n)));S.month=S.stage=S.pal='';draw(1)};

// picker
const dlg=$('#picker');let slotKey='a';
function pickList(){const q=$('#pick-q').value.trim().toLowerCase();$('#pick-list').innerHTML=PERSONAS.filter(p=>(S.dlc||!p[10])&&!(slotKey==='target'&&isGem(p[0]))&&(!q||p[0].toLowerCase().includes(q)||hanged(p[1]).toLowerCase().includes(q))).map(p=>`<li><button class="persona" data-pick="${esc(p[0])}"><span>${p[2]}</span><span class="${S.own[p[0]]?'own':''}"><b>${esc(p[0])}</b><small>${hanged(p[1])}${isGem(p[0])?', Treasure Demon':p[10]?', DLC':''}</small></span></button></li>`).join('')||'<li class="empty">No persona matches.</li>'}
$('#pick-q').addEventListener('input',pickList);$('#pick-x').addEventListener('click',()=>dlg.close());
$('#pick-list').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;S[slotKey]=b.dataset.pick;shown=40;dlg.close();draw(1)});

view.addEventListener('click',e=>{
  const st=e.target.closest('[data-stage]');if(st){S.mode='picks';S.stage=st.dataset.stage;return}
  const b=e.target.closest('button');if(!b)return;const{set,v,act,id}=b.dataset;
  if(set){S[set]=v;if(set==='area')S.sq='';if(set==='palaces')S.pal='';shown=40;return draw(1)}
  if(act==='back')history.length>1?history.back():location.hash=location.hash.startsWith('#link-')?'confidants':'fusion';
  if(act==='tip'){try{localStorage.setItem(TIP,'1')}catch(e){}draw(1)}
  if(act==='backup')saveBackup();
  if(act==='copy')copyProgress();
  if(act==='paste')readBackup($('#paste').value);
  if(act==='restore')restore();
  if(act==='cancel'){pending=null;say('Nothing was changed.')}
  if(act==='day')setDate(now()+ +v);
  if(act==='rank'){const r=+v;S.ranks[id]=S.ranks[id]===r?r-1:r;draw(1)}
  if(act==='stat'){S.stats[id]=+v;draw(1)}
  if(act==='pal'){S.pal=v;S.palaces='now';draw()}
  if(act==='pick'){slotKey=v;$('#pick-q').value='';pickList();dlg.showModal();dlg.scrollTop=0}
  if(act==='more'){shown+=40;out()}
  if(act==='aim'&&e.detail){const m=b.querySelector('img').getBoundingClientRect(),p=Pics.all[id];p.x=Math.min(1,Math.max(0,(e.clientX-m.left)/m.width));p.y=Math.min(1,Math.max(0,(e.clientY-m.top)/m.height));const d=b.querySelector('span');d.style.left=p.x*100+'%';d.style.top=p.y*100+'%';Pics.placeAll();Pics.keep(id)}
  if(act==='unpic'){cropOpen=false;Pics.remove(id).then(()=>{picNote='Picture removed.';draw(1)})}
  if(act==='own'){if(S.own[v])delete S.own[v];else S.own[v]=1;draw(1)}
  if(act==='use'){S.b=S.a===v?S.b:S.a;S.a=v;S.mode='pair';save();location.hash='fusion'}
});
view.addEventListener('change',e=>{
  const t=e.target,{tog:k,done}=t.dataset;
  if(t.dataset.pic)addOne(t.dataset.pic,t.files[0]);
  if(t.dataset.pics)addMany([...t.files]);
  if(t.id==='backup-file'&&t.files[0])t.files[0].text().then(readBackup,()=>say("That file couldn't be opened."));
  if(k){S[k]=t.checked;draw(1)}
  if(done){if(t.checked)S.done[done]=1;else delete S.done[done];if(done[0]==='q'&&S.reqs==='open'){t.closest('.req').classList.toggle('done',t.checked);save()}else if(done.startsWith('s-'))save();else draw(1)}
  if(t.id==='sel-m'){const m=+t.value;setDate(stamp(m+'-'+Math.max(m===4?9:1,Math.min(+$('#sel-d').value,dim(m)))))}
  if(t.id==='sel-d')setDate(stamp($('#sel-m').value+'-'+t.value));
});
view.addEventListener('input',e=>{const zid=e.target.dataset.zoom;if(zid){Pics.all[zid].z=+e.target.value;Pics.placeAll();clearTimeout(zt);zt=setTimeout(()=>Pics.keep(zid),250);return}
  const k=e.target.dataset.in;if(!k)return;S[k]=k==='max'?e.target.value.replace(/\D/g,'').slice(0,2):e.target.value;shown=40;out()});

// pictures
let zt=0,queue=[],tally=[0,0];
const lost=()=>Pics.saved?'':' This browser would not save it, so it lasts only until you close the page.';
async function addOne(id,file){
  if(!file)return;
  try{const p=await Pics.read(file);await Pics.set(id,p);picNote=LINKS.find(l=>l.id===id).n+' added.'+lost()}
  catch(e){picNote="That file couldn't be opened as a picture. Try a JPEG or PNG."}
  draw(1);
}
async function addMany(files){
  if(!files.length)return;
  picNote=`Adding ${files.length} pictures...`;draw(1);
  let ok=0,bad=0;queue=[];
  for(const f of files){
    try{const p=await Pics.read(f),id=Pics.match(f.name);if(id){await Pics.set(id,p);ok++}else queue.push({p,id:''})}catch(e){bad++}
  }
  tally=[ok,bad];report(ok,bad);if(queue.length)askWho();
}
function report(ok,bad){picNote=[ok?`${ok} added.`:'',bad?`${bad} couldn't be opened. Try JPEG or PNG.`:'',ok?lost().trim():''].filter(Boolean).join(' ');draw(1)}
const who=$('#who');
function askWho(){
  const used=new Set(queue.map(q=>q.id).filter(Boolean));
  $('#who-list').innerHTML=queue.map((q,i)=>`<li class="whois"><img src="${q.p.url}" alt="Picture ${i+1}"><label>Who is this?<select class="field" id="who-${i}" data-i="${i}"><option value="">Skip</option>${Pics.SLOTS.filter(l=>l.id===q.id||!used.has(l.id)).map(l=>`<option value="${l.id}" ${l.id===q.id?'selected':''}>${known(l)?esc(l.n):hanged(l.a)+' (hidden)'}${Pics.all[l.id]?' (replace)':''}</option>`).join('')}</select></label></li>`).join('');
  if(!who.open)who.showModal();
}
who.addEventListener('change',e=>{queue[+e.target.dataset.i].id=e.target.value;const f=e.target.id;askWho();$('#'+f).focus()});
$('#who-ok').addEventListener('click',async()=>{let n=0;for(const q of queue)if(q.id){await Pics.set(q.id,q.p);n++}else URL.revokeObjectURL(q.p.url);queue=[];who.close();report(tally[0]+n,tally[1])});
view.addEventListener('toggle',e=>{if(e.target.id==='backup')backOpen=e.target.open;if(e.target.classList.contains('crop')){cropOpen=e.target.open;if(cropOpen)Pics.placeAll()}},true);
addEventListener('hashchange',()=>{shown=40;backNote='';pending=null;picNote='';cropOpen=false;draw()});
draw();
Pics.load().then(()=>{if(Object.keys(Pics.all).length)draw(1)});
}
