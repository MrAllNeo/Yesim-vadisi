'use strict';
const symbols={8:'❄',9:'◆',10:'✿',11:'✦',40:'☀',50:'✥'};
function disk(g,x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
}
function metal(g,colors){
 let m=g.createLinearGradient(0,-.45,.13,.46);colors.forEach((c,j)=>m.addColorStop(j/(colors.length-1),c));return m
}
function icon(g,v,x,y,r=1,t=0){
 g.save();g.translate(x,y);g.scale(r,r);g.lineJoin='round';g.lineCap='round';
 const gold=metal(g,['#fff4bc','#ffc124','#ad4f14','#ffdf63']),cyan=metal(g,['#fff','#96fefe','#187cac','#59ffed']);
 function path(pts,c,stroke,width=.029){
  g.beginPath();pts.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=c;g.fill();
  if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
 }
 if(v===60||v===9){
  path([[-.31,-.44],[.31,-.44],[.45,-.23],[.36,.24],[0,.46],[-.36,.24],[-.45,-.23]],gold,'#fff2a1');
  path([[-.3,-.25],[0,-.11],[.3,-.25],[.24,.16],[0,.3],[-.24,.16]],'#063c48','#c36b1b');
  for(let d of [-1,1]){
   disk(g,d*.159,-.014,.095,'#020f22');disk(g,d*.159,-.014,.064,'#66fff5');
   path([[0,.16],[d*.27,.08],[d*.31,.18],[0,.34]],gold)
  }
  path([[-.11,-.29],[0,-.43],[.11,-.29],[0,-.13]],'#27ebce','#fff9bd');
  path([[0,.52],[-.14,.375],[.14,.375]],'#fff5ad')
 }else if(v===8){
  path([[-.44,-.24],[-.19,-.45],[.24,-.42],[.43,-.16],[.39,.33],[-.25,.42],[-.45,.19]],'#58d8ff94','#b6faff');
  for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.strokeStyle='white';g.lineWidth=.046;g.beginPath();g.moveTo(0,0);g.lineTo(0,-.33);g.moveTo(-.09,-.25);g.lineTo(0,-.16);g.lineTo(.09,-.25);g.stroke()}
 }else if(v===10){
  for(let j=0;j<6;j++){g.rotate(Math.PI/3);disk(g,.23,0,.165,'#ff9fcb');disk(g,.2,0,.128,'#f54b93')}
  disk(g,0,0,.178,'#fcd143');disk(g,-.045,-.047,.095,'#fff888')
 }else if(v===11){
  for(let i=0;i<4;i++){g.rotate(Math.PI*.5);path([[0,-.48],[.16,0],[0,.25],[-.16,0]],gold)}
  disk(g,0,0,.115,'#fffee7')
 }else if(type(v)===4){
  g.rotate(.29*Math.sin(t*2));
  for(let i=0;i<10;i++){g.rotate(Math.PI/5);path([[-.105,-.285],[0,-.478],[.105,-.285]],gold,'#ffef8f',.018)}
  disk(g,0,0,.344,'#683412');disk(g,0,0,.316,gold);disk(g,0,0,.247,'#711323');disk(g,0,0,.202,palette[col(v)]||'#ff692e');
  disk(g,-.05,-.068,.08,'#fffbd8');
 }else{
  g.rotate(.085*Math.sin(t*2.4));
  const fold=.77+.23*Math.cos(t*8),silk=metal(g,['#ffefbb','#81f0d0','#218a97','#225991']);
  for(let d of [-1,1]){
   g.save();g.scale(d*fold,1);
   g.beginPath();g.moveTo(.025,-.005);
   g.bezierCurveTo(.33,-.12,.47,.2,.3,.26);
   g.quadraticCurveTo(.28,.37,.16,.306);g.quadraticCurveTo(.045,.24,.025,-.005);
   g.fillStyle=silk;g.fill();g.lineWidth=.023;g.strokeStyle='#f4d893';g.stroke();
   disk(g,.225,.18,.063,'#235273');disk(g,.225,.18,.032,'#ffc785');
   g.beginPath();g.moveTo(.018,.038);g.bezierCurveTo(.05,-.26,.34,-.44,.478,-.398);
   g.quadraticCurveTo(.52,-.335,.455,-.24);g.bezierCurveTo(.45,-.03,.27,.08,.018,.038);
   g.fillStyle=silk;g.fill();g.stroke();
   g.lineWidth=.014;g.strokeStyle='#fef5d8b0';g.beginPath();
   for(let n=0;n<3;n++){g.moveTo(.03,.028);g.quadraticCurveTo(.22,-.02-n*.11,.405-n*.022,-.145-n*.095)}
   g.stroke();
   for(let n=0;n<3;n++)disk(g,.414-.04*n,-.301+.101*n,.025-n*.003,'#fff8cc');
   g.lineWidth=.019;g.strokeStyle='#ffdf91';g.beginPath();g.moveTo(.02,-.11);g.quadraticCurveTo(.03,-.26,.125,-.294);g.stroke();
   disk(g,.125,-.294,.018,'#fce5a5');g.restore()
  }
  path([[-.078,.04],[0,-.16],[.078,.04],[0,.321]],gold,'#f4c972');
  disk(g,0,-.126,.063,'#ffeeb6');disk(g,0,.008,.114,gold);
  disk(g,0,.008,.079,palette[col(v)]||'#198c9a');disk(g,-.026,-.026,.023,'#fff7d5')
 }
 g.restore()
}
function paintBase(){
 base.clearRect(-1,-1,N+1,H+1);
 for(let i of cells){
  let x=X(i),y=Y(i),ice=state.ice[i],plant=state.garden[i],dark=(x+y)%2;
  base.fillStyle=plant?'#288158':ice?'#65c1ec':skins[prefs.skin][dark?2:3];
  box(base,x-.487,y-.487,.974,.974,.115);base.fill();
  base.lineWidth=ice?.052:.017;base.strokeStyle=plant?'#95f574':ice?'#cbffff':'#9ae1d733';base.stroke();
  if(ice){
   base.strokeStyle='#d8ffffbc';base.lineWidth=.032;base.beginPath();
   base.moveTo(x-.44,y+.22);base.lineTo(x-.24,y+.16);base.lineTo(x-.1,y+.38);base.lineTo(x+.42,y-.3);base.stroke()
  }
  if(plant)icon(base,10,x+.31,y-.315,.39)
 }
 for(let list of columns)if(list.some(j=>state.b[j]===60)){
  let i=list[list.length-1],x=X(i),y=Y(i);
  base.strokeStyle='#ffdc70';base.lineWidth=.063;base.beginPath();base.moveTo(x-.31,y+.35);base.lineTo(x,y+.52);base.lineTo(x+.31,y+.35);base.stroke()
 }
}
function rays(w,ms){
 for(let r of w.rays){
  let dt=ms-r.t;if(dt<0)continue;
  let x=X(r.i),y=Y(r.i),h=r.q===1;
  ctx.save();ctx.lineCap='round';
  if(r.q===4){
   let u=clamp(dt/FX.pulse);
   if(u<1){
    let radius=(r.extra||2)*Math.SQRT2+.27,progress=1-(1-u)**2;
    let gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,'#fff2ba');gradient.addColorStop(.55,'#ffa96794');gradient.addColorStop(1,'#c6582400');
    ctx.globalAlpha=(prefs.quiet?.14:.42)*(1-u);disk(ctx,x,y,radius*progress,gradient);
    for(let n=0;n<2;n++){
     let p=clamp((u-n*.13)/.86);if(!p)continue;
     ctx.globalAlpha=(prefs.quiet?.27:.67)*(1-p);
     ctx.strokeStyle=n?'#e7a353':'#ffe9ae';ctx.lineWidth=.019+.042*(1-p);ctx.beginPath();
     ctx.arc(x,y,.04+(1-(1-p)**2)*radius*(1-n*.2),0,Math.PI*2);ctx.stroke()
    }
    if(!prefs.quiet)for(let j=0;j<16;j++){
     let a=j*Math.PI/8+.15*u,dist=radius*(j%2?.67:.94)*progress;
     let xx=x+Math.cos(a)*dist,yy=y+Math.sin(a)*dist+.21*u*u;
     ctx.save();ctx.translate(xx,yy);ctx.rotate(a);ctx.globalAlpha=.72*(1-u);
     ctx.beginPath();ctx.ellipse(0,0,.16*(1-u),.042*(1-u),0,0,Math.PI*2);
     ctx.fillStyle=j%2?'#ffd18c':'#fff1c7';ctx.fill();ctx.restore()
    }
   }
  }else if(r.q===5){
   let j=r.targets[0],u=clamp(dt/FX.flight);
   if(j!=null&&u<1){
    let dx=X(j)-x,dy=Y(j)-y,len=Math.hypot(dx,dy)||1;
    let sign=(-dy*(N-1-2*x-dx)+dx*(H-1-2*y-dy))>0?1:-1;
    function point(p){
     let a=.5-.5*Math.cos(Math.PI*p);
     let arc=sign*Math.min(1.15,.32+len*.134)*Math.sin(a*Math.PI);
     return [Math.max(-.09,Math.min(N-.91,x+dx*a-dy/len*arc)),Math.max(-.09,Math.min(H-.91,y+dy*a+dx/len*arc))]
    }
    let [xx,yy]=point(u),[nx,ny]=point(u+.004);
    if(!prefs.quiet)for(let n=10;n>0;n--){
     if(u<n*.021)continue;
     let [tx,ty]=point(u-.021*n),p=1-n/11;
     disk(ctx,tx,ty,.064*p,'#87e8d5ad');
     if(n%3===0)shine(tx+.074*Math.cos(n),ty-.1,.093*p,'#ffedb1',p)
    }
    ctx.translate(xx,yy);ctx.rotate(Math.atan2(ny-yy,nx-xx)+Math.PI/2+.12*Math.sin(u*Math.PI*4));
    icon(ctx,50,0,0,.72+.47*Math.sin(u*Math.PI),prefs.quiet?0:dt*.0026)
   }else if(j!=null&&dt<FX.flight+175&&!prefs.quiet){
    let f=(dt-FX.flight)/175;
    for(let n=0;n<5;n++)shine(X(j)+Math.cos(n*1.257)*f*.58,Y(j)+Math.sin(n*1.257)*f*.58,.124*(1-f),'#fff0ad',.74*(1-f))
   }
  }else if(r.q===3){
   for(let j of r.targets){
    let dx=X(j)-x,dy=Y(j)-y,p=dt/(Math.hypot(dx,dy)*FX.beam);
    if(p>1.32)continue;
    ctx.globalAlpha= .46*clamp(1.32-p);ctx.strokeStyle=palette[r.color||1+j%5];ctx.lineWidth=.047;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*clamp(p),y+dy*clamp(p));ctx.stroke();
    shine(x+dx*clamp(p),y+dy*clamp(p),.13,'#fff1c6',.61*clamp(1.32-p))
   }
  }else for(let dir of [-1,1]){
   let d=dt/FX.drill,dx=h?dir:0,dy=h?0:dir,xx=x+dx*d,yy=y+dy*d;
   if(xx<-.64||xx>N-.36||yy<-.64||yy>H-.36)continue;
   sparkItems.push({v:r.q*10+(r.color||2),x:xx,y:yy,size:1.05,ax:dt*.024,z:2.8});
   for(let a of [-1,0,1]){
    ctx.globalAlpha=a?.36:.59;ctx.strokeStyle=a?'#ffac4e':'#fff7ac';ctx.lineWidth=a?.054:.108;
    ctx.beginPath();ctx.moveTo(x+dx*Math.max(0,d-1.8)+a*dy*.18,y+dy*Math.max(0,d-1.8)+a*dx*.18);ctx.lineTo(xx,yy);ctx.stroke()
   }
   shine(xx+.33*dx,yy+.33*dy,.162,'#ffecb6',.72)
  }
  ctx.restore()
 }
 for(let j of w.created){
  let u=clamp((ms-w.hits.get(j))/FX.breakMs);if(u>0&&u<1)icon(ctx,10,X(j),Y(j),.92*Math.sin(Math.PI*u))
 }
 for(let b of w.broken){
  let u=(ms-b.t)/FX.breakMs;if(u<0||u>=1)continue;
  for(let n=0;n<(prefs.quiet?2:6);n++){
   let a=n*1.047+b.i,d=.84*(1-(1-u)**2);
   ctx.save();ctx.translate(X(b.i)+d*Math.cos(a),Y(b.i)+d*Math.sin(a)+.4*u*u);ctx.rotate(a+u*3);
   ctx.scale(1-u,1-u);ctx.fillStyle=b.was===8?'#ade2eb':b.was===1?'#94c774':'#c79e79';
   ctx.beginPath();ctx.moveTo(-.135,0);ctx.lineTo(.023,-.088);ctx.lineTo(.143,.012);ctx.lineTo(.008,.079);ctx.fill();ctx.restore()
  }
 }
}
let sparkItems=[];
