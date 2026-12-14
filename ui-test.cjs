// Headless controller and animation smoke test. No display or sound device needed.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
let now=0;
const events={},elements={},store={};
const no=()=>{};
const brush=new Proxy({createRadialGradient:()=>({addColorStop:no}),createLinearGradient:()=>({addColorStop:no})},{get:(obj,key)=>obj[key]||no});
const el=id=>elements[id]??={id,style:{},dataset:{},classList:{add:no,remove:no},getContext:t=>t==='2d'?brush:null,clientWidth:350,firstElementChild:{style:{}},addEventListener:no,insertAdjacentHTML:no,setPointerCapture:no,getBoundingClientRect:()=>({width:350,top:0,left:0})};
const context=vm.createContext({console,assert,performance:{now:()=>now},requestAnimationFrame(fn){if(fn.name!=='idle')setImmediate(()=>fn(now+=205))},Image:class{},document:{getElementById:el,querySelectorAll:()=>[],addEventListener:(key,f)=>events[key]=f},devicePixelRatio:2,window:{addEventListener:no},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},clearTimeout:no,setTimeout:no});
for(let js of ['engine','jewels','magic','game'])vm.runInContext(fs.readFileSync(__dirname+'/assets/'+js+'.js','utf8'),context);
vm.runInContext(`(async()=>{
 assert($('route').innerHTML.includes('Bölüm 10'));
 begin(1);assert(legal(state.b,state.k,...state.lesson));
 await play(...state.lesson);
 assert(state.b.some(v=>type(v)===1)||state.steps===1);
 let total=0,drills=0,orbs=0;
 for(let l=1;l<=200;l++){
  if(l>1)begin(l);
  assert(state.l===l);for(let i of ALL)assert.equal(cell({clientX:(X(i)+.5)*350/N,clientY:(Y(i)+.5)*350/N}),i);show('settings');back();show('help');back();
  for(let t=0;t<180&&!won(state);t++){
   suggest();assert.equal(hints.length,2);
   if(hints.some(i=>type(state.b[i])===3))orbs++;
   if(hints.some(i=>[1,2].includes(type(state.b[i]))))drills++;
   await play(...hints);total++;
   if(t===0&&!won(state)){
    let original=JSON.stringify(state);map();begin(l);assert.equal(JSON.stringify(state),original)
   }
  }
  assert.equal(dialog,'win');assert.equal(prefs.done,l);back()
 }
 assert.equal(Object.keys(prefs.seals).length,20);console.log({total,drills,orbs,done:prefs.done,stars:stars()})
})()`,context).catch(e=>{console.error(e);process.exitCode=1});
