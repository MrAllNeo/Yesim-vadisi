'use strict';
// Values 1–5 are minerals, decimal tens represent a power and 60 a relic.
// Shared clock (ms) for logical impacts and the visible animation.
const FX=Object.freeze({breakMs:425,flight:760,pulse:590,drill:61,beam:47,radial:86,fall:dy=>220+dy*30});
const LAST=200, FULL=42;
let N=8,H=9,ALL=[],cells=[],columns=[],adj=[];
const X=i=>i%N,Y=i=>Math.floor(i/N),type=v=>v>0&&v<60?Math.floor(v/10):0,col=v=>v>0?v%10:0,
 rnd=n=>Math.floor(Math.random()*n),gem=()=>1+rnd(5),near=i=>adj[i]||[],won=s=>s.goals.every(g=>!g.left);
const names=['','Yakut','Elmas','Zümrüt','Lapis','Yeşim','Sarmaşık','Kaya','Buz','İdol','Çiçek','Güç'];
const lands=['Güneş Kapısı','Ay Gölü','Jaguar Yolu','Gece Bahçesi','Sisli Geçit','Mor Şelale','Kuşlar Adası','Ay Merdiveni','Yitik Şehir','Yıldız Tapınağı','Yeşim Pınarı','Işık Köprüsü','Altın Kemer','Lapis Mağarası','Kökler Vadisi','Gece Feneri','Saklı Avlu','Gümüş Nehir','Güneş Tacı','Gökyüzü Sarayı'];
const shapes=['Avlu','Baklava','Kum saati','Kemer','Yaprak','Geçit','Kuyu','Sütunlar','Haç','Teras','Kelebek','Takımyıldız'];
function use(s){
 N=s.width;H=s.height;ALL=Array.from({length:N*H},(_,i)=>i);cells=ALL.filter(i=>s.k[i]>=0);
 adj=ALL.map(i=>[i-N,i+N,i-1,i+1].filter(j=>s.k[j]>=0&&Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j))===1));
 columns=Array.from({length:N},(_,x)=>cells.filter(i=>X(i)===x))
}
function plan(l,stage=0){
 const d=Math.floor((l-1)/10),r=(l-1)%10,phase=d*7+r+stage*4;
 let width=[8,9,8,9,9,10,8,9,10,9][phase%10],height=width+1+((r+d+stage)%2);
 let shape=(r+d*5+stage*7)%12;
 let k=Array.from({length:width*height},(_,i)=>{
  let x=i%width,y=Math.floor(i/width),a=Math.min(x,width-1-x),b=Math.min(y,height-1-y),cx=Math.abs(x-(width-1)/2),cy=Math.abs(y-(height-1)/2);
  return [false,a+b<2,a<2&&cy<1.1,a<2&&y<2||cx<1&&y<3,
   a+b<1||a===0&&cy<1,a===1&&b<=2,cx<1&&cy<1,
   (a===2&&b===2)||(a===1&&b===3),a<2&&b<2,
   a+b<2||a===2&&b===2,cx<1&&b<2||a===0&&cy<1.1,
   a===0&&b===0||a===2&&b===2||cx<1&&cy<1][shape]?-1:0
 });
 const a=(r+d*3)%5+1,b=a%5+1,c=(a+1)%5+1,u=Math.floor(d/3);
 const jobs=[
  [[a,15+d],[b,10+u]],[[8,9+d],[a,10+u]],[[6,5+u],[b,12+d]],[[9,1+(d%3)],[8,8+d]],
  [[10,14+d],[c,12+u]],[[7,4+u],[a,10+d]],[[11,3+u],[8,10+d],[b,8+u]],
  [[9,2+d%2],[6,5+u],[a,12+u]],[[10,16+d],[7,3+u],[c,10+d]],
  stage?[[9,1+d%3],[7,3+u],[11,3+u]]:[[6,4+u],[8,10+d],[a,10+u]]
 ];
 let goals=jobs[r].map(([id,total])=>({id,total,left:total}));
 if(d>0&&r===0)goals.push({id:c,total:8+u,left:8+u});
 if(d>=4&&[1,2,3,5].includes(r)){
  const id=[0,6,10,11,0,9][r],total=id===9?2:id===10?15+d:3+u;
  goals.push({id,total,left:total})
 }
 return {l,stage,width,height,k,shape,goals,steps:0,score:0,charge:0,peak:0,used:0,par:(r===9?36:22)+u*2+(r===3||r===7?5:0)}
}
function gain(s,id,n=1){
 const g=s.goals.find(g=>g.id===id);if(g)g.left=Math.max(0,g.left-n)
}
function create(l,stage=0){
 let s=plan(l,stage);use(s);
 let seed=l*12177+578+stage,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 let count=id=>(s.goals.find(g=>g.id===id)||{}).total||0;
 s.ice=ALL.map(()=>0);s.garden=ALL.map(()=>0);
 let path=shuffled(columns.filter(list=>list.length>=6)).slice(0,count(9)).map(a=>a[1]);
 let pool=shuffled(cells.filter(i=>!path.includes(i)&&Y(i)!==Math.floor(H/2)&&X(i)!==Math.floor(N/2)));
 for(let id of [6,7])for(let j=0;j<count(id);j++)s.k[pool.pop()]=id===6?1:3;
 for(let i of shuffled(cells.filter(i=>!s.k[i]&&!path.includes(i))).slice(0,count(8)))s.ice[i]=1;
 if(count(10))for(let i of shuffled(cells.filter(i=>!s.k[i])).slice(0,4))s.garden[i]=1;
 let template=ALL.map(i=>path.includes(i)?60:0);
 // Four small openings teach distinct patterns without a modal tutorial.
 let p=Math.floor(H/2)*N+Math.floor(N/2);
 let demos=[
  [[p,p-N],[[p-2,1],[p-1,1],[p,3],[p+1,1],[p-N,1]]],
  [[p,p+1],[[p-N,2],[p-N-1,2],[p-1,2],[p,4],[p+1,2]]],
  [[p,p+N],[[p-1,4],[p+1,4],[p-N,4],[p-2*N,4],[p,3],[p+N,4]]],
  [[p,p-N],[[p-2,5],[p-1,5],[p,2],[p+1,5],[p+2,5],[p-N,5]]]
 ];
 if(l<=4){
  let [pair,set]=demos[l-1];
  if(set.every(([i])=>s.k[i]===0&&!template[i])){
   for(let [i,v] of set)template[i]=v;s.lesson=pair
  }
 }
 s.b=fill(s.k,template,true);
 if(s.lesson){
  for(let z=0;z<40;z++){
   exchange(s.b,...s.lesson);let gs=runs(s.b,s.k);exchange(s.b,...s.lesson);
   if(gs.length===1&&gs[0].q===[1,5,4,3][l-1])break;
   if(z===39){s.lesson=null;break}
   s.b=fill(s.k,template,true)
  }
 }
 return s
}
function exchange(b,i,j){[b[i],b[j]]=[b[j],b[i]]}
function runs(b,k){
 let groups=[];
 let at=i=>k[i]===0?col(b[i]):0;
 function merge(list,axis,color){
  let g={cells:list,color,dirs:[axis],long:axis?list.length:0};
  for(let j=groups.length-1;j>=0;j--){
   let o=groups[j];if(o.color!==color||!o.cells.some(i=>g.cells.includes(i)))continue;
   g.cells=[...new Set(g.cells.concat(o.cells))];g.dirs.push(...o.dirs);g.long=Math.max(o.long,g.long);groups.splice(j,1)
  }
  groups.push(g)
 }
 for(let i of cells){
  let color=at(i);if(!color)continue;
  for(let step of [1,N]){
   let room=step===1?N-X(i):H-Y(i);
   if(room<3||((step===1?X(i):Y(i))&&at(i-step)===color))continue;
   let list=[i];for(let j=1;j<room&&at(i+j*step)===color;j++)list.push(i+j*step);
   if(list.length>2)merge(list,step===1?1:2,color)
  }
  if(X(i)+1<N&&Y(i)+1<H&&[i+1,i+N,i+N+1].every(j=>at(j)===color))merge([i,i+1,i+N,i+N+1],0,color)
 }
 for(let g of groups)g.q=g.long>=5?3:g.dirs.includes(1)&&g.dirs.includes(2)?4:g.long===4?g.dirs.find(Boolean):g.dirs.includes(0)?5:0;
 return groups
}
function legal(b,k,i,j){
 if(k[i]||k[j]||!near(i).includes(j)||b[i]===60||b[j]===60)return false;
 if(type(b[i])||type(b[j]))return true;
 if(b[i]===b[j])return false;
 exchange(b,i,j);let ok=runs(b,k).length>0;exchange(b,i,j);return ok
}
function moves(b,k,one=false){
 let list=[];for(let i of cells)if(!k[i])for(let j of near(i))if(i<j&&legal(b,k,i,j)){list.push([i,j]);if(one)return list}
 return list
}
function fill(k,old=[],fixed=false){
 for(let attempt=0;attempt<120;attempt++){
  let b=[];
  for(let i of ALL){
   if(k[i]<0){b.push(0);continue}
   if(old[i]&&(old[i]===60||k[i]||fixed||type(old[i]))){b.push(old[i]);continue}
   let v=gem();
   for(let t=0;t<5;t++){
    if(!(X(i)>=2&&v===col(b[i-1])&&v===col(b[i-2]))&&!(Y(i)>=2&&v===col(b[i-N])&&v===col(b[i-2*N]))&&
     !(X(i)&&Y(i)&&v===col(b[i-1])&&v===col(b[i-N])&&v===col(b[i-N-1])))break;
    v=v%5+1
   }
   b.push(v)
  }
  if(!runs(b,k).length&&moves(b,k,true).length)return b
 }
 if(fixed)return fill(k,old.map(v=>v===60?60:0));
 throw Error('No stable fill')
}
function wave(s,pair,manual=false){
 let {b,k}=s,hits=new Map(),spawn=new Map(),rays=[],broken=[],touched=new Map(),targets=new Set(),processed=new Set(),created=[],title='';
 let groups=runs(b,k);
 function touchAt(i,t){if(!touched.has(i)||t<touched.get(i))touched.set(i,t)}
 function hit(i,t=0,blast=true){
  if(!(k[i]>=0)||b[i]===60)return;
  if(k[i]){touchAt(i,t);return}
  if(blast)spawn.delete(i);
  if(!hits.has(i)||hits.get(i)>t)hits.set(i,t)
 }
 function aim(){
  let best=-1,score=-Infinity;
  for(let i of cells){
   if(b[i]===60||targets.has(i))continue;
   let v=(k[i]?100:0)+(s.ice[i]?75:0)+(s.goals.some(g=>g.id===col(b[i])&&g.left)?32:0);
   if(columns[X(i)].some(j=>b[j]===60&&j<i))v+=55;
   if(s.goals.some(g=>g.id===10&&g.left)&&!s.garden[i]&&near(i).some(j=>s.garden[j]))v+=44;
   if(hits.has(i))v-=160;
   if(v>score){score=v;best=i}
  }
  if(best>=0)targets.add(best);return best
 }
 function fire(q,i,t,color=0,extra=0){
  let r={q,i,t,color,targets:[],extra};rays.push(r);
  if(q===5){
   near(i).forEach(j=>hit(j,t+45));let j=aim();if(j<0)return;
   r.targets.push(j);hit(j,t+FX.flight);if(extra)fire(extra,j,t+FX.flight,color);return
  }
  if(q===3&&color===-1){
   let freq=[0,0,0,0,0,0];for(let v of b)if(col(v))freq[col(v)]++;
   color=r.color=freq.indexOf(Math.max(...freq))
  }
  for(let j of cells){
   let dx=Math.abs(X(j)-X(i)),dy=Math.abs(Y(j)-Y(i)),dist=Math.hypot(dx,dy);
   if((q===1&&!dy)||(q===2&&!dx)||(q===3&&(!color||col(b[j])===color))||(q===4&&Math.max(dx,dy)<=(extra||2))){
    if(j!==i)r.targets.push(j);
    hit(j,t+dist*(q===3?FX.beam:q===4?FX.radial:FX.drill))
   }
  }
 }
 for(let g of groups){
  let list=g.cells;
  if(g.q){
   let center=(pair||[]).find(i=>list.includes(i)&&!type(b[i]));if(center==null)center=list.find(i=>near(i).filter(j=>list.includes(j)).length>=3&&!type(b[i]));if(center==null)center=list[Math.floor(list.length/2)];
   if(type(b[center]))center=list.find(i=>!type(b[i]));
   if(center!=null)spawn.set(center,g.q===3?30:g.q*10+g.color)
  }
  for(let i of list)hit(i,0,false)
 }
 if(manual){
  let i=pair[0];s.charge=0;fire(4,i,0,0,1);title='Güneş darbesi'
 }else if(pair){
  let [i,j]=pair,a=type(b[i]),d=type(b[j]);
  if(a&&d&&i!==j){
   processed.add(i);processed.add(j);hit(i);hit(j);
   if(a===3||d===3){
    if(d===3)[i,j]=[j,i];
    let q=type(b[j]);
    if(q===3){title='Gökkuşağı';fire(3,i,0,0)}
    else{
     let color=col(b[j]);title='Kristal yankısı';fire(3,i,0,color);
     for(let u of cells)if(u!==j&&col(b[u])===color&&!k[u]&&!type(b[u]))fire(q<=2?(u%2+1):q,u,50+FX.beam*Math.hypot(X(i)-X(u),Y(i)-Y(u)),color)
    }
   }else if(a===5||d===5){
    title='Gökyüzü sürüsü';
    if(a===d)for(let n=0;n<3;n++)fire(5,i,n*65);
    else fire(5,i,0,0,a===5?d:a)
   }else if(a===4&&d===4){title='Süpernova';fire(4,i,0,0,4)}
   else if(a===4||d===4){
    title='Altın fırtına';for(let n=-1;n<=1;n++){
     if(Y(i)+n>=0&&Y(i)+n<H)fire(1,i+n*N,55*Math.abs(n));
     if(X(i)+n>=0&&X(i)+n<N)fire(2,i+n,55*Math.abs(n))
    }
   }else{title='Çapraz kazı';fire(1,i,0);fire(2,i,0)}
  }else if(a||d){
   if(!a)[i,j]=[j,i];
   hit(i);processed.add(i);fire(type(b[i]),i,0,type(b[i])===3?(i===j?-1:col(b[j])):col(b[i]))
  }
 }
 if(!hits.size&&!touched.size)return null;
 for(let [i,t] of hits)if(type(b[i])&&!processed.has(i)){
  processed.add(i);fire(type(b[i]),i,t+50,type(b[i])===3?-1:col(b[i]))
 }
 let spread=s.goals.some(g=>g.id===10&&g.left);
 let soil=new Set([...hits.keys()].filter(i=>s.garden[i]||near(i).some(j=>s.garden[j])));
 for(let [i,t] of hits){
  if(!spawn.has(i))gain(s,col(b[i]));
  if(s.ice[i]){s.ice[i]=0;gain(s,8);broken.push({i,was:8,t})}
  if(spread&&!s.garden[i]&&soil.has(i)){s.garden[i]=1;gain(s,10);created.push(i)}
  for(let j of near(i))if(k[j]>0)touchAt(j,t)
 }
 for(let [i,t] of touched){
  let was=k[i];k[i]=was===3?2:0;
  if(!k[i])gain(s,was===1?6:7);broken.push({i,was,t})
 }
 for(let [i] of hits)b[i]=spawn.get(i)||0;
 gain(s,11,processed.size);
 s.used+=processed.size;s.charge=Math.min(FULL,s.charge+hits.size+processed.size*3);
 let end=Math.max(Math.max(0,...hits.values(),...touched.values())+FX.breakMs,
  ...rays.map(r=>r.t+(r.q===5?FX.flight+175:r.q===4?FX.pulse:60)));
 return {hits,spawn,rays,broken,end,title,created}
}
function drop(s){
 let {b,k}=s,falls=[];
 for(let column of columns){
  let free=column.filter(i=>!k[i]),src=free.filter(i=>b[i]);
  while(src.length&&b[src[src.length-1]]===60&&free[free.length-1]===column[column.length-1]){
   src.pop();gain(s,9);s.delivered=(s.delivered||0)+1
  }
  let n=free.length-src.length;
  for(let j=free.length-1;j>=0;j--){
   let to=free[j],from=j<n?X(to)-(n-j)*N:src[j-n];
   b[to]=from<0?gem():b[from];
   if(from!==to)falls.push({to,dy:(to-from)/N})
  }
 }
 return falls
}
function suggestMove(s){
 let best=-Infinity,result;
 for(let [i,j] of moves(s.b,s.k)){
  let trial=JSON.parse(JSON.stringify(s));exchange(trial.b,i,j);let w=wave(trial,[j,i]);
  let value=w.hits.size+w.spawn.size*9+w.broken.length*6+trial.goals.reduce((v,g,k)=>v+12*(s.goals[k].left-g.left),0);
  for(let h of w.hits.keys())if(columns[X(h)].some(p=>s.b[p]===60&&p<h))value+=18;
  if(value>best){best=value;result=[i,j]}
 }
 return result
}
if(typeof module!=='undefined')module.exports={LAST,plan,create,use,gain,drop,won,fill,legal,runs,wave,moves,exchange,suggestMove,type,col}
