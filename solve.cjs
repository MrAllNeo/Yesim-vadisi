const e=require('./assets/engine'),assert=require('assert');
let seed=+process.argv[2]||124;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let stats=[],fails=0;
for(let l=1;l<=200;l++)for(let stage=0;stage<=(l%10===0?1:0);stage++){
 let s=e.create(l,stage),n=0,a=s.k.filter(v=>v>=0).length;
 assert(!e.runs(s.b,s.k).length);assert(s.ice.reduce((a,b)=>a+b)===(s.goals.find(g=>g.id===8)?.total||0));
 while(!e.won(s)&&n<125){
  let move=s.lesson&&!n?s.lesson:e.suggestMove(s);if(!move){s.b=e.fill(s.k,s.b);continue}
  assert(e.legal(s.b,s.k,...move));e.exchange(s.b,...move);
  let w=e.wave(s,move.reverse()),c=0;assert(w);
  while(w){e.drop(s);w=e.wave(s);assert(c++<70)}
  n++;
 }
 if(!e.won(s)){console.error(l,stage,s.goals);fails++}
 stats.push([l,stage,s.width,s.height,s.shape,a,n])
}
console.log({boards:stats.length,fails,min:Math.min(...stats.map(x=>x[5])),max:Math.max(...stats.map(x=>x[5])),mean:stats.reduce((t,x)=>t+x[6],0)/stats.length,longest:Math.max(...stats.map(x=>x[6]))})
assert(!fails)
