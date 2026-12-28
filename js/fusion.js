// Persona 5 Royal two-persona fusion rules.
// A special recipe always wins.
// One Treasure Demon: the other persona moves up or down within its own arcana (STEPS says how far).
// Different arcana: the chart gives the arcana, then the first persona at or above 1 + the average level, rounded down.
// Same arcana: the highest persona at or below that level, never one of the two used.
function makeFusion(personas,special,chart,treasure,steps,dlc){
  const by={},pool=personas.filter(p=>dlc||!p[10]),gems=Object.keys(treasure),gem=n=>gems.includes(n);
  for(const p of pool)by[p[0]]=p;
  const table={};chart.races.forEach(r=>table[r]={});
  chart.table.forEach((row,i)=>row.forEach((r,j)=>{if(r!=='-'){table[chart.races[i]][chart.races[j]]=r;table[chart.races[j]][chart.races[i]]=r}}));
  chart.races.forEach(r=>{if(r!=='World')table[r][r]=r});
  const all={},plain={},skip=n=>special[n]||gem(n);
  chart.races.forEach(r=>{all[r]=pool.filter(p=>p[1]===r).sort((a,b)=>a[2]-b[2]);plain[r]=all[r].filter(p=>!skip(p[0]))});
  const pairs={};for(const[n,ing]of Object.entries(special))if(ing.length===2&&by[n])pairs[ing.slice().sort().join('+')]=n;
  function fuse(a,b){
    const A=by[a],B=by[b];if(!A||!B||a===b)return null;
    const s=pairs[[a,b].sort().join('+')];if(s)return by[s];
    if(gem(a)!==gem(b)){
      const g=gem(a)?a:b,m=gem(a)?B:A,list=all[m[1]];let k=steps[m[1]][gems.indexOf(g)],i=list.indexOf(m)+k;
      while(list[i]&&skip(list[i][0]))i+=k>0?1:-1;
      return list[i]||null;
    }
    const race=table[A[1]][B[1]];if(!race)return null;
    const lv=1+Math.floor((A[2]+B[2])/2);
    if(A[1]===B[1]){const c=plain[race].filter(p=>p[2]<=lv&&p[0]!==a&&p[0]!==b);return c[c.length-1]||null}
    return plain[race].find(p=>p[2]>=lv)||null;
  }
  let rev=null;
  function index(){rev={};for(let i=0;i<pool.length;i++)for(let j=i+1;j<pool.length;j++){const r=fuse(pool[i][0],pool[j][0]);if(r&&r!==pool[i]&&r!==pool[j])(rev[r[0]]=rev[r[0]]||[]).push([pool[i],pool[j]])}}
  return{by,pool,gem,fuse,recipes(n){if(gem(n)||special[n]&&special[n].length>2)return[];if(!rev)index();return rev[n]||[]}};
}
if(typeof module!=='undefined')module.exports=makeFusion;
