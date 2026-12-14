'use strict';
const $=id=>document.getElementById(id),audio=$('music'),board=$('board'),ctx=$('fx').getContext('2d'),base=$('base').getContext('2d');
let studio;
try{studio=jewelStudio($('model'))}catch(e){let el=$('model'),copy=el.cloneNode();el.replaceWith(copy);let get=copy.getContext.bind(copy);copy.getContext=t=>t==='2d'?get(t):null;studio=jewelStudio(copy)}
let prefs={skin:0,stars:{},seals:{},done:0,music:true,sound:true,quiet:false,games:{}},state,selected=-1,hints=[],busy=false,dialog='',touch,ac,toastTimer,epoch=0,last=0,active=true;
try{Object.assign(prefs,JSON.parse(localStorage.getItem('valley2')))}catch(e){}
function save(){try{localStorage.setItem('valley2',JSON.stringify(prefs))}catch(e){note('İlerleme kaydedilemedi.')}}
let page=Math.min(19,Math.floor(prefs.done/10));
const icons={
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17M15 5v17',
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 settings:'M9 4l1-2h4l1 2 2 1 2-.3 2 3-1 2v4l1 2-2 3-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3 1-2v-4l-1-2 2-3 2 .3z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M12 17v-6m-2-2 2 2 2-2',
 mix:'M2 5h3c6 0 7 14 13 14h4l-3-3m3 3-3 3M2 19h3q3 0 5-4M14 8q2-3 4-3h4l-3-3m3 3-3 3',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15'
};
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24"><path d="'+icons[el.dataset.icon]+'"/></svg>'));
for(let i=0;i<22;i++)$('dust').insertAdjacentHTML('beforeend','<i style="left:'+rnd(99)+'%;top:'+rnd(98)+'%;animation-delay:-'+rnd(9)+'s"></i>');
audio.volume=.42;
function music(){
 if(prefs.music&&active&&!document.hidden)audio.play().catch(()=>{});else audio.pause()
}
function running(on){active=on;music();if(ac)on?ac.resume():ac.suspend()}
document.addEventListener('visibilitychange',()=>running(!document.hidden));
document.addEventListener('pointerdown',()=>{
 if(!ac&&window.AudioContext)ac=new AudioContext();
 if(ac&&ac.state==='suspended')ac.resume();if(audio.paused)music()
});
function ding(index=0,delay=0,vol=.07){
 if(!ac||!prefs.sound)return;
 let t=ac.currentTime+delay;
 for(let n of [1,2.01,3.98]){
  let osc=ac.createOscillator(),g=ac.createGain();
  osc.frequency.value=[293.66,329.63,392,440,523.25,587.33,659.25,784,880,1046.5][index%10]*n;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol/(n*n),t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+.75/n);
  osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+.85)
 }
}
function note(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2150)}
const skins=[
 ['Lagün',0,'#183845','#15323f','#ebcd91','#936c42'],
 ['Ametist',6,'#38255f','#2d1b50','#ffdbfa','#aa6bcb'],
 ['Kızıl kehribar',20,'#5b272c','#49202e','#ffe08d','#d15b29'],
 ['Gümüş ay',50,'#1b3359','#152747','#effaff','#6f9dc2'],
 ['Kutsal orman',100,'#104238','#0e3629','#fff6ae','#36b884'],
 ['Gece taşı',250,'#211e36','#15162b','#ffdc6c','#926836']
];
let armed=false;
function scenery(){
 const track=page%2?'dusk.ogg':'dawn.ogg';
 if(audio.getAttribute&&audio.getAttribute('src')!==track){audio.src=track;music()}
 const tone=skins[prefs.skin];$('case').style.background='linear-gradient(135deg,'+tone[4]+','+tone[5]+' 18%,'+tone[4]+' 43%,'+tone[5]+' 65%,'+tone[4]+')';
 $('valley').style.backgroundImage='url('+(page%2?'moon':'valley')+'.webp)';
 $('valley').style.filter=state?'':'hue-rotate('+[0,0,11,-12,-12,15,-23,-20,18,7][page%10]+'deg)'
}
const day=[[34,84],[66,78.4],[43,73.6],[28,65],[51,58.6],[70,52.2],[49,48.2],[32,43.2],[64,36.6],[39,31.3]];
const night=[[43,84],[32,74],[53,67],[74,61],[46,56],[23,51],[47,47],[74,44],[35,39],[58,35]];
function map(){
 const way=page%2?night:day;
 epoch++;state=null;busy=false;touch=null;hide();$('game').hidden=true;$('map').hidden=false;$('app').classList.remove('playing');$('toast').hidden=true;
 $('land').textContent=lands[page];$('region').textContent=(page+1)+'. Bölge';
 $('prev').disabled=page===0;$('next').disabled=page===19;
 scenery();$('album').textContent='★ '+stars()+'  ·  Mühürler';
 let route='',buttons='',dots='';
 way.forEach(([x,y],i)=>{
  let l=page*10+i+1,q=l<=prefs.done?'past':l===prefs.done+1?'now':'locked';
  if(i){
   let [a,b]=way[i-1],count=Math.ceil(Math.hypot(x-a,(y-b)*2)/3.3);
   for(let j=1;j<count;j++){
    let f=j/count;route+='<i class="pathdot" style="left:'+(a+(x-a)*f)+'%;top:'+(b+(y-b)*f)+'%"></i>'
   }
  }
  buttons+='<button data-l="'+l+'" aria-label="Bölüm '+l+(q==='locked'?', kilitli':'')+'" style="left:'+x+'%;top:'+y+'%" class="node '+q+(l%10===0?' finale':'')+'">'+l+(prefs.stars[l]?'<em>'+'★'.repeat(prefs.stars[l])+'</em>':'')+'</button>';
  dots+='<i class="'+(q==='past'?'done':q==='now'?'here':'')+'"></i>'
 });
 $('route').innerHTML=route+buttons;$('dots').innerHTML=dots
}
function barrier(g,k,x,y,r=1){
 g.save();g.translate(x,y);g.scale(r,r);g.lineCap='round';g.lineJoin='round';
 if(k===1){
  for(let dir of [1,-1]){
   g.save();g.scale(dir,1);
   for(let c of ['#122d19','#7d9f23','#cbed58']){
    g.beginPath();g.moveTo(-.42,.42);g.bezierCurveTo(-.43,-.2,.4,.17,.39,-.41);
    g.lineWidth=c==='#122d19'?.14:c==='#7d9f23'?.09:.024;g.strokeStyle=c;g.stroke()
   }
   for(let [xx,yy,a] of [[-.29,.18,1.1],[.24,-.12,-.68],[.32,-.29,1.7]]){
    g.save();g.translate(xx,yy);g.rotate(a);
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-.21,-.16,0,-.34);g.quadraticCurveTo(.21,-.15,0,0);
    let grad=g.createLinearGradient(-.11,0,.11,0);grad.addColorStop(0,'#ddff52');grad.addColorStop(.46,'#92de1d');grad.addColorStop(.49,'#55a32a');grad.addColorStop(1,'#0b651e');g.fillStyle=grad;g.fill();g.lineWidth=.025;g.strokeStyle='#174923';g.stroke();g.restore()
   }
   g.restore()
  }
 }else{
  let shape=[[-.43,-.2],[-.24,-.43],[.22,-.45],[.44,-.22],[.46,.22],[.21,.44],[-.25,.42],[-.46,.19]];
  for(let j=0;j<8;j++){
   let a=shape[j],b=shape[(j+1)%8];g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(b[0]*.67,b[1]*.67);g.lineTo(a[0]*.67,a[1]*.67);g.closePath();g.fillStyle=['#d9cfc0','#f8e6ca','#b6a797','#87786f','#5c585c','#594b48','#80736c','#aa9d8f'][j];g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=.02;g.stroke()
  }
  g.beginPath();shape.forEach(([x,y])=>g.lineTo(x*.68,y*.68));g.closePath();g.fillStyle='#978579';g.fill();
  g.beginPath();g.moveTo(-.23,-.43);g.lineTo(-.09,-.12);g.lineTo(.05,-.14);g.lineTo(.01,.03);
  if(k===2){g.lineTo(-.17,.18);g.lineTo(.1,.22);g.lineTo(.21,.44);g.moveTo(0,.03);g.lineTo(.23,.09);g.lineTo(.42,-.19)}
  g.lineWidth=k===3?.043:.072;g.strokeStyle='#413936';g.stroke()
 }
 g.restore()
}
function picture(v){
 if(v===6||v===7||v===8||v===9||v===11||v===40||v===50||v===110)return '<canvas width="96" height="96" data-cover="'+v+'"></canvas>';
 return '<img src="g'+v+'.png" alt="">'
}
function covers(){document.querySelectorAll('[data-cover]').forEach(c=>{
 const v=+c.dataset.cover,g=c.getContext('2d');g.clearRect(0,0,96,96);
 if([6,7].includes(v))barrier(g,v===6?1:3,48,48,94);else icon(g,v===110?10:v,48,47,90)
})}
function goals(){
 $('goals').innerHTML=state.goals.map(g=>'<div id="goal'+g.id+'" class="goal '+(g.left?'':'ok')+'">'+picture(g.id===10?110:g.id)+'<b>'+(g.left||'✓')+'</b><span>'+names[g.id]+'</span></div>').join('');
 $('meter').firstElementChild.style.width=100*state.goals.reduce((s,g)=>s+1-g.left/g.total,0)/state.goals.length+'%';
 $('sun').className=armed?'armed':state.charge>=FULL?'ready':'';
 $('charge').textContent=armed?'Hedef seç':state.charge>=FULL?'Hazır':Math.floor(100*state.charge/FULL)+'%';
 $('points').textContent=state.score.toLocaleString('tr-TR')+' puan';
 $('turns').textContent=state.steps+' hamle';
 covers()
}
function caption(){
 let text='Özel taşları yan yana getirip birleştir.';
 let g=state.goals.find(g=>g.left&&g.id>5);
 if(g)text=({6:'Sarmaşığın yanında eşleştir.',7:'Kayaya yandan iki kez vur.',8:'Mavi buzun üstünde eşleştir.',9:'İdolün altını boşaltıp onu aşağı indir.',10:'Yeşil zeminin yanında eşleştir, çiçek açsın.',11:'Özel taşları kaydır veya iki kez dokun.'})[g.id];
 else if(state.goals.some(g=>g.left))text='Hedefteki taşları üçlü veya daha uzun diz.';
 if(state.b.includes(30))text='Küreyi bir taşla ya da başka bir güçle değiştir.';
 if(cells.some(i=>type(state.b[i])&&near(i).some(j=>type(state.b[j]))))text='İki özel taşı birbirine kaydır!';
 if(state.lesson&&!state.steps&&!state.mixed)text=['Zümrüdü yukarı kaydır, matkap oluştur.','Lapisi sağa kaydır, 2×2 kare yap.','Zümrüdü aşağı kaydır, güneş oluştur.','Elması yukarı kaydır, renkli küre oluştur.'][state.l-1];
 if(armed)text='Güneş darbesi için bir kareye dokun.';
 $('caption').textContent=text
}
function hud(){
 $('place').textContent=shapes[state.shape]+' · '+N+'×'+H;
 $('level').textContent='Bölüm '+state.l+(state.l%10?'':'  ·  '+(state.stage+1)+'/2');
 goals();caption();resize()
}
function begin(l){
 if(l>prefs.done+1){note('Önce '+(prefs.done+1)+'. bölümü tamamla.');return}
 epoch++;hide();page=Math.floor((l-1)/10);state=prefs.games[l]?JSON.parse(JSON.stringify(prefs.games[l])):create(l);
 use(state);armed=false;
 selected=-1;hints=state.lesson&&!state.steps&&!state.mixed?state.lesson:[];busy=false;touch=null;$('map').hidden=true;$('game').hidden=false;$('toast').hidden=true;
 $('app').classList.add('playing');scenery();hud();ding(2);ding(4,.1)
}
function hide(){dialog='';$('veil').hidden=true}
function show(which){
 touch=null;dialog=which;$('veil').hidden=false;
 const btn=(act,label,plain=false)=>'<button data-act="'+act+'" class="action '+(plain?'plain':'')+'">'+label+'</button>';
 const guide=(id,msg)=>'<div class="guide">'+picture(id)+'<div>'+msg+'</div></div>';
 let html='';
 if(which==='settings'){
  const toggle=(id,name)=>btn(id,name+' • '+(prefs[id]?'Açık':'Kapalı'),!prefs[id]);
  html='<h2>Ayarlar</h2>'+toggle('music','Müzik')+toggle('sound','Ses efektleri')+toggle('quiet','Hafif animasyon')+btn('themes','Tahta renkleri',true)+(state?btn('reset','Bölümü baştan oyna',true):btn('legacy','Eski bölümümü seç',true))+btn('close','Dön')
 }else if(which==='help'){
  html='<h2>Taş rehberi</h2>'+guide(1,'Komşu taşları kaydır veya sırayla seç. Aynı türden <b>3 taş</b> diz. Süre ve hamle sınırı yok.')+guide(10,'<b>4’lü sıra</b> eşleştiği yönde çalışan matkap verir.')+guide(50,'<b>2×2 kare</b> bir hedefe uçan kelebek verir.')+guide(40,'<b>L veya T</b> yakınındaki 5×5 alanı vuran güneş verir.')+guide(30,'<b>5’li sıra</b> renkli küre verir. Temizleyeceğin renk ile değiştir.')+'<p>Güçlere iki kez dokun veya komşusuyla değiştir.</p>'+btn('combos','Birleşimler ve hedefler')+btn('close','Dön',true)
 }else if(which==='combos'){
  html='<h2>Birleşimler</h2>'+guide(10,'İki matkap artı çizer. Güneş ve matkap üç satırla üç sütunu tarar.')+guide(50,'Kelebek başka gücü hedefe taşır. İki kelebek üç noktaya uçar.')+guide(30,'İki küre bütün tahtayı vurur. Küre ve güç aynı renkteki taşları o güce dönüştürür.')+guide(40,'İki güneş 9×9 alanı vurur. Alttaki gösterge dolunca bir kare seçip 3×3 alanı kır.')+btn('objectives','Hedefler')+btn('close','Dön',true)
 }else if(which==='objectives'){
  html='<h2>Hedefler</h2>'+guide(6,'Sarmaşığın yanında bir kez, kayanın yanında iki kez eşleştir.')+guide(8,'Buzu kırmak için mavi karedeki taşı kır.')+guide(9,'Altındaki taşları kırarak idolü sütunun sonuna indir. İdol yer değiştirmez.')+guide(110,'Yeşil zeminin yanında ya da üstünde taş kırarak yayılmasını sağla.')+guide(11,'Güç hedefine ulaşmak için özel taşları çalıştır. Zincirleme patlamalar da sayılır.')+btn('close','Dön')
 }else if(which==='legacy'){
  html='<h2>Eski bölümün</h2><p>İlk oyunda geldiğin bölüm numarasını seç. O bölüme kadar harita açılır. Eski puanlar ve yarım tahtalar aktarılmaz.</p><input id="legacy" type="number" min="1" max="101" inputmode="numeric" value="1">'+btn('recover','Haritayı aç')+btn('close','Vazgeç',true)
 }else if(which==='album'){
  html='<small>Keşif defteri</small><h2>'+stars()+' yıldız</h2><div class="medals">'+lands.map((name,i)=>'<div class="'+(prefs.seals[i]?'earned':'')+'">'+picture([1,2,3,4,5,40,50,9,30,110][i%10])+'<span>'+(i+1)+'</span></div>').join('')+'</div><p>Her bölgenin çift tahtalı finalini bitirip mührünü kazan. Yıldızlar için bir zincir kur ve bölümü önerilen hamleyle bitir.</p>'+btn('themes','Tahta renkleri')+btn('home','Sıradaki bölüme git')+btn('close','Kapat',true)
 }else if(which==='themes'){
  html='<small>'+stars()+' yıldız</small><h2>Tahta renkleri</h2><p>Yıldızlar harcanmaz. Yeterli sayıya ulaştığında renk kalıcı olarak açılır.</p>'+skins.map(([name,n,a,b,c],j)=>'<button data-tone="'+j+'" class="action" style="background:linear-gradient(130deg,'+a+','+b+');border-color:'+c+'">'+(j===prefs.skin?'✓ ':'')+name+(n>stars()?' · '+n+' ★':'')+'</button>').join('')+btn('close','Dön',true)
 }else if(which==='reset')html='<h2>Baştan başla?</h2>Bu bölümdeki hamlelerin silinecek.'+btn('again','Yeniden başla')+btn('close','Vazgeç',true);
 else if(which==='win'){
  html='<small>Bölüm '+state.l+'</small><h2>'+(state.l===LAST?'Vadi tamamlandı!':'Bölüm tamamlandı!')+'</h2><div class="winStars">'+'★'.repeat(state.rating)+'<span>'+'★'.repeat(3-state.rating)+'</span></div><strong>'+state.score.toLocaleString('tr-TR')+' puan</strong><p>'+state.steps+' hamle · En uzun zincir ×'+state.peak+'</p>'+(state.l%10===0?'<div class="seal">'+lands[page]+' mührü kazanıldı</div>':'')+(state.l===LAST?'':btn('advance','Bölüm '+(state.l+1)+'  ›'))+btn('map','Haritaya dön',true)
 }
 $('dialog').innerHTML=html;$('dialog').scrollTop=0;covers()
}
function stars(){return Object.values(prefs.stars).reduce((a,b)=>a+b,0)}
function back(){if(dialog==='win')map();else if(dialog)hide();else if(state)map();else return false;return true}
function suggest(){
 armed=false;goals();caption();hints=state.lesson&&!state.steps&&!state.mixed?state.lesson:suggestMove(state);selected=-1;ding(3)
}
document.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el)return;
 if(el.dataset.l){begin(+el.dataset.l);return}
 if(el.dataset.tone!=null){
  let index=Number(el.dataset.tone);
  if(stars()<skins[index][1]){note((skins[index][1]-stars())+' yıldız daha topla.');return}
  prefs.skin=index;save();scenery();if(state)paintBase();show('themes');ding(6);return
 }
 let act=el.dataset.act;
 if(['music','sound','quiet'].includes(act)){prefs[act]=!prefs[act];music();save();show('settings');return}
 if(act==='map'||act==='home'){if(act==='home'||(state&&won(state)&&!busy))page=Math.min(19,Math.floor(prefs.done/10));map()}
 if(act==='prev'||act==='next'){page+=act==='prev'?-1:1;map()}
 if(act==='close')hide();
 if(act==='advance')begin(state.l+1);
 if(act==='again'){delete prefs.games[state.l];save();begin(state.l)}
 if(act==='recover'){
  let n=Number($('legacy').value);
  if(!Number.isInteger(n)||n<1||n>101){note('1 ile 101 arasında bir bölüm seç.');return}
  prefs.done=Math.max(prefs.done,n-1);save();page=Math.floor((n-1)/10);map();return
 }
 if(['help','settings','reset','combos','album','objectives','legacy','themes'].includes(act))show(act);
 if(act==='hint'&&!busy)suggest();
 if(act==='mix'&&!busy){shuffle();caption();goals();checkpoint();ding(1);ding(3,.08)}
 if(act==='sun'&&!busy){
  if(state.charge<FULL){note('Taş kırarak doldur. Hazır olunca 3×3 alan seç.');return}
  armed=!armed;selected=-1;hints=[];goals();caption()
 }
 if(act==='record'&&!busy)note('Ek yıldızlar için ×2 zincir ve en fazla '+state.par+' hamle. Sınır yok.')
});
function shuffle(){state.b=fill(state.k,state.b);armed=false;state.mixed=true;selected=-1;hints=[];note('Taşlar karıştı. Hedeflerin aynı kaldı.')}
function checkpoint(){prefs.games[state.l]=JSON.parse(JSON.stringify(state));save()}
function scaleUI(){
 if(document.documentElement)document.documentElement.style.fontSize=Math.min(window.innerWidth/100,window.innerHeight*.00585,6.4)+'px'
}
scaleUI();
function resize(){
 scaleUI();
 if(!state)return;
 let root=parseFloat(window.getComputedStyle?window.getComputedStyle(document.documentElement).fontSize:4);
 let size=Math.min(93/N,(($('app').clientHeight||800)/root-62)/H);
 $('case').style.width=(size*N+4)+'rem';$('case').style.height=(size*H+4)+'rem';
 let px=Math.max(1,Math.min(122,Math.round(board.clientWidth*devicePixelRatio/N)));
 for(let id of ['model','fx','base']){
  let el=$(id);el.width=px*(N+1);el.height=px*(H+1);
  Object.assign(el.style,{width:(100+100/N)+'%',height:(100+100/H)+'%',left:(-50/N)+'%',top:(-50/H)+'%'});
  if(id!=='model')el.getContext('2d').setTransform(px,0,0,px,px,px)
 }
 paintBase();draw()
}
window.addEventListener('resize',resize);
function box(c,x,y,w,h,r){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function shine(x,y,r,color,opacity=1){
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=opacity;ctx.fillStyle=color;
 ctx.beginPath();for(let p=0;p<8;p++){let a=p*Math.PI/4,f=p%2?.22:1;ctx.lineTo(r*f*Math.cos(a),r*f*Math.sin(a))}ctx.closePath();ctx.fill();ctx.restore()
}
const clamp=t=>Math.max(0,Math.min(1,t));
function draw(anim={},ms=0){
 let t=performance.now()/1000,items=[],cover=[],old=anim.old||state.b,k=anim.k||state.k,w=anim.wave,quiet=prefs.quiet;
 ctx.clearRect(-1,-1,N+1,H+1);sparkItems=items;
 for(let i of cells){
  let x=X(i),y=Y(i),v=old[i],q=type(v),pick=i===selected||hints.includes(i);
  let size=1,z=0,ax=0,ay=0,az=0;
  if(q>0&&q<3)ax=quiet?0:t*1.2;
  if(pick){
   ctx.save();ctx.translate(x,y);ctx.strokeStyle=hints.length?'#fff7a5':'#ffdb48';ctx.lineWidth=.055;ctx.shadowBlur=9;ctx.shadowColor='#ffd34d';box(ctx,-.47,-.47,.94,.94,.14);ctx.stroke();ctx.restore();
   size=quiet?1.04:1.04+.034*Math.cos(t*3.7);ay+=quiet?0:.1*Math.sin(t*3);z=.6
  }
  if(anim.swap&&anim.swap.includes(i)){
   let j=anim.swap.find(j=>j!==i),u=(1-Math.cos(Math.PI*ms/anim.duration))/2;
   if(anim.reverse)u=1-u;
   x+=(X(j)-x)*u;y+=(Y(j)-y)*u;z=i===anim.swap[0]?1:.1;size+=Math.sin(Math.PI*u)*(z===1?.12:-.1)
  }
  if(anim.fall&&anim.fall[i]){
   let dy=anim.fall[i],u=clamp(ms/FX.fall(dy)),p=clamp(u/.83);
   y-=dy*(1-p*p);if(u>.83)y+=.052*Math.sin((u-.83)*Math.PI/.17);
   if(y<-.85)continue;
   size*=clamp(1.07+y);ax+=(1-u)*.55
  }
  if(w&&w.hits.has(i)){
   let time=ms-w.hits.get(i);
   if(time>=0){
    let u=clamp(time/FX.breakMs),p=clamp((u-.17)/.83),c=palette[col(v)]||'#ffda8f';
    if(u<1&&!quiet&&u<.32&&!q){
     // Fine seams follow the cut for a moment before the facets separate.
     ctx.save();ctx.translate(x,y);ctx.rotate(i*2.4);ctx.globalAlpha=.62*Math.sin(u/.32*Math.PI);
     ctx.strokeStyle='#f7f4d5';ctx.lineWidth=.018;ctx.beginPath();
     for(let j=0;j<3;j++){
      ctx.moveTo(0,0);ctx.lineTo(.094,.04);ctx.lineTo(.14,-.02);ctx.lineTo(.285,.024);ctx.rotate(2.094)
     }
     ctx.stroke();ctx.restore()
    }
    if(p>0&&p<1){
     let fade=1-p,ease=1-fade*fade;
     ctx.save();ctx.beginPath();ctx.arc(x,y,.14+.49*ease,0,Math.PI*2);
     ctx.lineWidth=.012+.023*fade;ctx.strokeStyle=c;ctx.globalAlpha=.43*fade;ctx.stroke();ctx.restore();
     if(!quiet)shine(x,y,.29*fade,'#fff1c5',.54*fade);
     for(let j=0;j<(quiet?2:w.hits.size>28?5:9);j++){
      let angle=j*2.4+i*3.87,speed=(quiet?.31:.55)+.42*Math.abs(Math.sin(3.7*i+j*2.71)),depth=Math.sin(j*5.4+i);
      let scale=1+.29*depth*Math.sin(p*Math.PI),dist=speed*(.18+.82*ease)*scale;
      let xx=x+Math.cos(angle)*dist,yy=y+Math.sin(angle)*dist+.94*p*p-.56*p;
      if(j%3===0)shine(xx,yy,.085*fade,'#ffe9ad',.78*fade);
      else items.push({v:col(v)||1+j%5,x:xx,y:yy,z:1.6+depth*p,size:scale*fade*.36,ax:p*4+angle,ay:angle-p*5,az:p*3+angle,shard:true})
     }
    }
    if(w.spawn.has(i)&&u>=.22){
     v=w.spawn.get(i);let f=clamp((u-.22)/.78);size=1-Math.pow(1-f,3)+.084*Math.sin(Math.PI*f);ax=(1-f)*.88;az=0
    }else size*=u<.16?1+.06*Math.sin(Math.PI*u/.16):1-clamp((u-.16)/(w.spawn.has(i)?.06:.25))
   }
  }
  if(size<.01)continue;
  if(k[i]){
   let event=w&&w.broken.find(b=>b.i===i&&b.was!==8),progress=event?clamp((ms-event.t)/330):0;
   if(progress<1)cover.push([k[i],x,y,1-progress]);
   size*=.79+.21*progress
  }
  if(v===60||type(v)>=4){icon(ctx,v,x,y,size,quiet?0:t);continue}
  items.push({x,y,v,size,ax,ay,az,z})
 }
 for(let args of cover)barrier(ctx,...args);
 if(w)rays(w,ms);
 studio.draw(items,quiet?0:t)
}
function idle(t){
 if(state&&!busy&&!dialog&&active&&t-last>(prefs.quiet?90:studio.gl?40:80)){draw();last=t}
 requestAnimationFrame(idle)
}
function animate(anim,id){
 return new Promise(resolve=>{
  let start=performance.now();
  function frame(t){
   if(id!==epoch){resolve(false);return}
   let u=Math.max(0,t-start);
   draw(anim,Math.min(u,anim.duration));
   if(u>=anim.duration)resolve(true);else requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 })
}
function pulse(text){
 if(prefs.quiet)return;
 const el=$('burst');el.textContent=text;el.className='';
 void el.offsetWidth;el.className='flash'
}
function fly(old,w){
 if(prefs.quiet||!document.createElement)return;
 let rect=board.getBoundingClientRect(),unit=rect.width/N;
 for(let g of state.goals){
  if(g.id>5)continue;
  let goal=$('goal'+g.id);if(!goal)continue;
  let dst=goal.getBoundingClientRect(),n=0;
  for(let [i,d] of w.hits)if(col(old[i])===g.id&&!w.spawn.has(i)&&n++<2){
   let el=document.createElement('img');el.src='g'+g.id+'.png';el.className='fly';
   let x=rect.left+(X(i)+.5)*unit,y=rect.top+(Y(i)+.5)*unit;
   Object.assign(el.style,{width:unit*.8+'px',left:x-unit*.4+'px',top:y-unit*.4+'px'});
   document.body.appendChild(el);
   let dx=dst.left+dst.width*.45-x,dy=dst.top+dst.height*.5-y;
   if(!el.animate){el.remove();continue}
   let f=el.animate([{opacity:0,transform:'scale(.55)'},{offset:.24,opacity:1,transform:'translate('+dx*.14+'px,'+(dy*.27-23)+'px) scale(1)'},{opacity:.36,transform:'translate('+dx+'px,'+dy+'px) scale(.36)'}],{duration:610,delay:d+76,easing:'ease-out',fill:'both'});
   f.onfinish=()=>el.remove()
  }
 }
}
async function play(i,j,manual=false){
 if(busy||dialog||!state||i<0||state.k[i]<0)return;
 let single=i===j;
 if(!manual&&(state.k[i]||state.k[j]||state.b[i]===60||state.b[j]===60||(single?!type(state.b[i]):!near(i).includes(j))))return;
 if(manual&&(state.charge<FULL||!single))return;
 let id=epoch;selected=-1;hints=[];armed=false;busy=true;
 if(!single){
  let valid=legal(state.b,state.k,i,j);
  if(!await animate({swap:[i,j],duration:180},id))return;
  if(!valid){
   if(!await animate({swap:[i,j],duration:185,reverse:true},id))return;
   busy=false;return
  }
  exchange(state.b,i,j)
 }
 if(!manual)state.steps++;
 let chain=0;
 while(true){
  let old=state.b.slice(),k=state.k.slice(),w=wave(state,chain?null:[j,i],!chain&&manual);if(!w)break;
  chain++;state.peak=Math.max(chain,state.peak);state.score+=(w.hits.size*10+w.broken.length*22+w.rays.length*45+w.spawn.size*30)*chain;
  ding(Math.min(8,1+chain));ding(Math.min(9,3+chain),.066,.042);
  if(w.rays.length)for(let z=0;z<5;z++)ding(z+4,z*.091,.024);
  if(w.title)pulse(w.title);else if(chain>1)pulse('Zincir ×'+chain);else if(w.spawn.size)pulse(['','Matkap','Matkap','Renkli küre','Güneş','Kelebek'][type([...w.spawn.values()][0])]);
  fly(old,w);
  if(!await animate({old,k,wave:w,duration:w.end},id))return;
  let fall={},max=0,was=state.delivered||0;
  for(let f of drop(state)){fall[f.to]=f.dy;max=Math.max(max,f.dy)}
  if((state.delivered||0)>was){pulse('İdol kurtuldu');ding(7)}
  goals();paintBase();
  if(!await animate({fall,duration:FX.fall(max)},id))return;
 }
 if(won(state)){
  if(state.l%10===0&&!state.stage){
   let old=state;state=create(old.l,1);for(let a of ['score','charge','steps','peak','used'])state[a]=old[a];
   hud();checkpoint();pulse('İkinci avlu');ding(6);ding(8,.21)
  }else{
   state.rating=1+(state.steps<=state.par?1:0)+(state.peak>=2?1:0);
   prefs.stars[state.l]=Math.max(prefs.stars[state.l]||0,state.rating);
   if(state.l%10===0)prefs.seals[page]=true;
   prefs.done=Math.max(prefs.done,state.l);delete prefs.games[state.l];save();
   [2,3,5,7,8].forEach((v,i)=>ding(v,i*.125));show('win')
  }
 }else{
  if(!moves(state.b,state.k,true).length)shuffle();
  caption();checkpoint()
 }
 busy=false
}
function cell(e){
 let rect=board.getBoundingClientRect(),unit=rect.width/N,x=Math.floor((e.clientX-rect.left)/unit),y=Math.floor((e.clientY-rect.top)/unit);
 return x>=0&&y>=0&&x<N&&y<H?x+N*y:-1
}
board.onpointerdown=e=>{
 if(busy||dialog||!state||touch)return;
 let i=cell(e);if(i<0||state.k[i]<0)return;
 if(armed){play(i,i,true);return}
 if(state.b[i]===60){note('İdolün altındaki taşları kır.');return}
 if(state.k[i]){note(state.k[i]===1?'Yanında bir eşleşme yap.':state.k[i]===3?'Yanında iki eşleşme yap.':'Bir eşleşme daha yeter.');return}
 touch={i,x:e.clientX,y:e.clientY,p:e.pointerId};board.setPointerCapture(e.pointerId);hints=[]
};
function drag(e){
 if(!touch||touch.p!==e.pointerId)return;
 let {i,x,y}=touch,dx=e.clientX-x,dy=e.clientY-y;
 if(Math.max(Math.abs(dx),Math.abs(dy))>board.clientWidth*.32/N){
  touch=null;play(i,i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):N*Math.sign(dy)))
 }
}
board.onpointermove=drag;
board.onpointercancel=()=>touch=null;
board.onpointerup=e=>{
 drag(e);if(!touch||touch.p!==e.pointerId||busy||dialog||!state)return;
 let {i}=touch;touch=null;
 if(selected===i&&type(state.b[i]))play(i,i);
 else if(selected>=0&&near(selected).includes(i))play(selected,i);
 else{selected=selected===i?-1:i;ding(2,0,.024)}
};
$('model').addEventListener('webglcontextrestored',()=>{studio=jewelStudio($('model'));resize()});
map();requestAnimationFrame(idle)
