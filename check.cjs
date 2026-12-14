const e=require('./assets/engine'),assert=require('assert');
for(let n=0;n<75;n++)for(let l=1;l<=4;l++){
 let s=e.create(l);assert(s.lesson);e.exchange(s.b,...s.lesson);
 let w=e.wave(s,s.lesson.reverse());assert.equal(e.type([...w.spawn.values()][0]),[1,5,4,3][l-1])
}
let count=0;
for(let a of [11,22,30,43,55])for(let b of [11,22,30,43,55]){
 let s=e.create(1),i=36,j=37;
 s.b[i]=a;s.b[j]=b;let w=e.wave(s,[i,j]);assert(w.title);assert(w.hits.has(i)&&w.hits.has(j));
 if(a===30&&b===30)assert.equal(w.hits.size,72);
 if(a<=22&&b<=22)assert(w.hits.size>=16);
 if(a===43&&b===43)assert(w.hits.size>=64);
 assert(w.rays.length);count++
}
for(let a of [11,22,30,43,55]){
 let s=e.create(1);s.b[36]=a;
 let w=e.wave(s,[36,36]);assert(w.rays[0].q===e.type(a));assert(w.hits.size>=2)
}
let s=e.create(1);s.charge=42;let w=e.wave(s,[36,36],true);assert.equal(w.hits.size,9);
for(let i=0;i<100;i++){
 let s=e.create(6);let j=s.k.indexOf(3);
 e.wave(s,[j,j],true);assert(s.k[j]===2);e.drop(s);e.wave(s,[j,j],true);assert.equal(s.k[j],0)
}
console.log('OK',count,'ordered special pairs, 300 openings, 5 direct activations, 100 double hits and solar strike')

// A distant butterfly and its carried drill must not activate early.
{
 const s=e.create(1);
 s.b[36]=55;s.b[37]=11;s.k[0]=1;
 const w=e.wave(s,[36,37]),flight=w.rays.find(r=>r.q===5);
 assert.equal(flight.targets[0],0);
 const drill=w.rays.find(r=>r.q===1);
 assert.equal(drill.t,760);
 assert.equal(w.broken.find(b=>b.i===0).t,760);
 assert.equal(w.hits.get(7),760+7*61);
 assert(w.end>=w.hits.get(7)+425);
}
{
 const s=e.create(1);
 s.b[36]=43;
 const w=e.wave(s,[36,36]);
 assert.equal(w.hits.get(38),172);
 assert(w.end>=590);
}
console.log('OK delayed butterfly, drill, obstacle, sun and fragment timing')
