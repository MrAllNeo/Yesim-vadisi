'use strict';
const palette=['','#e22e4e','#98dce7','#29bc89','#546fe2','#c1d55a','#67cd3f','#ba9981'];
function jewelStudio(canvas){
 const gl=!(typeof location!=="undefined" && location.hash==="#lite")&&canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
 let meshes={},data=[];
 function tri(a,b,c,mat=0){
  let u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  let n=u.map((x,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
  let d=Math.hypot(...n)||1;
  for(let p of [a,b,c])data.push(...p,...n.map(x=>x/d),mat)
 }
 function stitch(a,b,mat=0,alt=0){
  for(let i=0;i<a.length;i++){
   let j=(i+1)%a.length;
   if(alt&&i%2){tri(a[i],a[j],b[i],mat);tri(b[i],a[j],b[j],mat)}
   else{tri(a[i],a[j],b[j],mat);tri(a[i],b[j],b[i],mat)}
  }
 }
 function ring(n,rad,z,offset=0,ratio=1,power=1){
  let p=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
  return Array.from({length:n},(_,i)=>[rad*p(cos((i+offset)*TAU/n))*ratio,rad*p(sin((i+offset)*TAU/n)),z])
 }
 function save(id){meshes[id]={vertices:data};data=[]}
 // Wide crowns and a shallow bevel keep the stone readable at phone size.
 function cut(id,outline,ratio=.61){
  const layer=(s,z,offset=0)=>outline.map(([x,y])=>[s*x,s*y+offset,z]);
  const rim=layer(.93,.048),edge=layer(1,.003),crown=layer(ratio,.17,.018),back=layer(.024,-.31);
  stitch(back,edge);stitch(edge,rim,5);
  for(let i=0;i<edge.length;i++){
   const j=(i+1)%edge.length;
   let a=rim[i],b=rim[j],c=crown[j],d=crown[i];
   let mid=a.map((x,k)=>(x+b[k])*.5);mid[2]+=.024;
   tri(a,mid,d,7);tri(mid,c,d,8);tri(mid,b,c,7);
   tri(d,c,[0,.018,.17],9);
  }
  save(id)
 }
 // Red octagon, ice kite, step-cut emerald, lapis hexagon and jade pear.
 cut(1,ring(8,.421,0,.5),.62);
 cut(2,[[0,.461],[-.385,.051],[-.385,-.017],[0,-.455],[.385,-.017],[.385,.051]],.62);
 cut(3,[[-.261,.366],[-.346,.278],[-.346,-.278],[-.261,-.366],[.261,-.366],[.346,-.278],[.346,.278],[.261,.366]],.68);
 cut(4,ring(6,.397,0,0,1.095),.63);
 cut(5,[[0,.46],[-.229,.191],[-.34,-.036],[-.312,-.224],[-.18,-.355],[0,-.402],[.18,-.355],[.312,-.224],[.34,-.036],[.229,.191]],.63);
 function ball(id,rx,ry,mat){
  let prev;
  for(let i=-8;i<=8;i++){
   let t=i*TAU/32,b=ring(28,ry*cos(t),ry*sin(t),0,rx/ry);
   if(prev)stitch(prev,b,mat);prev=b
  }
  save(id)
 }
 ball(30,.422,.422,2);
 function drill(){
  function section(x,r){return ring(22,r,0).map(p=>[x,p[0],p[1]])}
  for(let sign of [-1,1]){
   let prev=section(0,.197);
   for(let [x,r,m] of [[.095,.197,6],[.103,.227,3],[.14,.227,3],[.153,.176,4],[.17,.166,3],[.47,0,4]]){
    let b=section(sign*x,r);stitch(prev,b,m);prev=b
   }
   for(let k=0;k<70;k++){
    function spiral(j,d){
     let f=j/70,a=f*TAU*3.35,r=(1-f)*.174+d*(1-f);
     return [sign*(.17+.3*f+d*.72),cos(a)*r,sin(a)*r]
    }
    let a=spiral(k,0),b=spiral(k,.047),c=spiral(k+1,.047),d=spiral(k+1,0);
    tri(a,b,c,3);tri(a,c,d,3)
   }
  }
  save(10)
 }
 drill();
 let top=[.1,.25,.85],bottom=[-.27,-.25,-.67],r=ring(4,.52,0);
 for(let i=0;i<4;i++){tri(r[i],r[(i+1)%4],top);tri(r[(i+1)%4],r[i],bottom)}save(40);
 let drawGL;
 if(gl){
 const program=gl.createProgram();
 function shader(kind,src){
  const h=gl.createShader(kind);gl.shaderSource(h,src);gl.compileShader(h);
  if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));
  gl.attachShader(program,h)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 p,n;attribute float m;
 uniform vec2 grid;uniform mat3 rot;uniform vec4 pos;
 varying vec3 norm,local,world;varying float mat;
 void main(){
  world=rot*p;norm=rot*n;mat=m;local=p;
  vec3 pt=world*pos.z;
  gl_Position=vec4((2.*(pt.x+pos.x+1.)/grid.x-1.),(1.+2.*(pt.y-pos.y-1.)/grid.y),-(pt.z+pos.w)*.18,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 norm,local,world;varying float mat;
 uniform vec3 tint;uniform float id,tm;
 float sat(float x){return clamp(x,0.,1.);}
 void main(){
  vec3 n=normalize(norm);if(n.z<0.)n=-n;
  vec3 L=normalize(vec3(-.54,.75,.64)),V=vec3(0,0,1);
  vec3 a=local;vec3 color=tint;
  if(mat>0.5&&mat<2.5)n=normalize(world*vec3(id==5.?1.65:1.,1.,1.));
  if((mat>2.5&&mat<4.5)||(mat>5.5&&mat<6.5)){
   color=mat<3.5?vec3(1.,.63,.095):mat>5.5?tint:vec3(.56,.74,.81);
   float s=cos(n.y*10.+1.);
   color=color*(.36+.68*sat(n.y+.5)+.28*s)+.55*pow(sat(s),8.);
  }else if(mat>1.5&&mat<2.5){
   vec2 q=world.xy*2.35;float f=length(q);
   float t=atan(q.y,q.x)+tm*.51+f*2.3;
   color=.53+.34*cos(t+vec3(0.,4.189,2.094));
   color+=.1*cos(f*13.-t*2.)+.25*pow(1.-sat(f),2.);
   color+=.21*smoothstep(.92,1.,cos(f*15.-t*2.));
  }else{
   float l=dot(n,L);
   vec3 shadow=tint*vec3(.35,.29,.46);
   vec3 white=vec3(1.,.976,.929);
   float up=sat(.5+a.y*1.18);
   float side=sat(.5-a.x*1.08);
   if(mat>8.5){
    // Subtle internal reflection at the lower edge and a single soft window.
    float f=sat(.48-1.63*a.y-.54*a.x);
    color=mix(shadow,tint,.29+.71*f);
    color=mix(color,white,.01+.19*pow(1.-up,4.));
    float h=smoothstep(.087,.094,a.y-.41*a.x+.45*a.x*a.x);
    color=mix(color,white,h*(.05+.36*up)*side);
    float glint=length(vec2((a.x+.105)*9.,(a.y-.151-.38*(a.x+.105))*32.));
    color=mix(color,white,.56*(1.-smoothstep(.31,.95,glint)));
   }else if(mat>6.5){
    float value=sat(.14+.69*l+.18*side+(mat>7.5?.26:0.));
    color=mix(shadow,tint,value);
    color=mix(color,white,sat((l-.57)*.91+(mat>7.5?.13:0.))*.77);
    if(a.y<-.05&&mat>7.5)color=mix(tint,white,.125);
   }else if(mat>4.5){
    color=mix(shadow,tint,sat(.21+up*.86));
    color=mix(color,white,.10+up*.34);
   }else color=mix(shadow,tint,.42+.58*sat(l))+.16*sat(l);
  }
  if(mat<4.5||(mat>5.5&&mat<6.5)){
   float d=dot(n,normalize(L+V));
   color+=pow(sat(d),34.)*.32+pow(1.-sat(n.z),3.)*.15;
  }
  gl_FragColor=vec4(min(color,vec3(.965)),1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 let uniforms={};for(let key of ['grid','rot','pos','tint','tm','id'])uniforms[key]=gl.getUniformLocation(program,key);
 let attrs=['p','n','m'].map(k=>gl.getAttribLocation(program,k));
 for(let m of Object.values(meshes)){
  m.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.vertices),gl.STATIC_DRAW)
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 drawGL=(items,t)=>{
  gl.uniform2f(uniforms.grid,N+1,H+1);gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(uniforms.tm,t);
  for(let {v,x,y,size=1,ax=0,ay=0,az=0,z=0,shard=false} of items){
   let id=col(v),q=type(v),m=meshes[shard?40:q===3?30:q?10:id];
   if(!m)continue;
   if(!shard&&q===2)az+=Math.PI/2;
   let C=cos(ax),S=sin(ax),D=cos(ay),T=sin(ay),E=cos(az),U=sin(az);
   gl.uniformMatrix3fv(uniforms.rot,false,[D*E,D*U,-T,S*T*E-C*U,S*T*U+C*E,S*D,C*T*E+S*U,C*T*U-S*E,C*D]);
   let h=parseInt((palette[id]||'#ffd561').slice(1),16);
   gl.uniform3f(uniforms.tint,(h>>16)/255,((h>>8)&255)/255,(h&255)/255);
   gl.uniform1f(uniforms.id,id);gl.uniform4f(uniforms.pos,x,y,size,z);
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);
   attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===2?1:3,gl.FLOAT,false,28,i*12)});
   gl.drawArrays(gl.TRIANGLES,0,m.vertices.length/7)
  }
 }
 }
 const ctx=gl?null:canvas.getContext('2d');
 const sprites={};
 if(!gl)for(let id of [1,2,3,4,5,10,30]){let img=new Image();img.src='g'+id+'.png';sprites[id]=img}
 function fallback(items,t){
  let g=ctx,u=canvas.width/(N+1);g.clearRect(0,0,canvas.width,canvas.height);
  for(let {v,x,y,size=1,az=0,shard=false} of items){
   let id=col(v),q=type(v);g.save();g.translate((x+1)*u,(y+1)*u);g.scale(size*u,size*u);g.rotate(-az);
   let img=sprites[q===3?30:q?10:id];
   if(img&&img.naturalWidth&&!shard){
    if(q===2)g.rotate(Math.PI*.5);
    if(q===3)g.rotate(t*.42);
    g.drawImage(img,-.5,-.5,1,1);
    if(q===1||q===2){g.fillStyle=palette[id];g.fillRect(-.081,-.172,.162,.344)}
    g.restore();continue
   }
   let a=g.createRadialGradient(-.13,-.21,.02,0,0,.45);a.addColorStop(0,'white');a.addColorStop(.43,palette[id]||'#61eefa');a.addColorStop(.89,q===3?'#f21691':palette[id]||'#b12dfe');a.addColorStop(1,'#233245');g.fillStyle=a;
   if(q===2)g.rotate(1.57);
   let n=shard?3:q===3?32:q?4:[0,10,4,8,6,28][id];
   g.beginPath();
   for(let j=0;j<n;j++){let t=TAU*j/n;g.lineTo(.425*cos(t)*(!q&&id===5?.76:1),.422*sin(t)*(q&&q!==3?.5:1))}
   g.closePath();g.fill();g.strokeStyle=q?'#ffe062':'#fff9';g.lineWidth=q?.044:.014;g.stroke();
   if(q===1||q===2){g.fillStyle='#ffcf43';for(let j=-2;j<=2;j++)g.fillRect(j*.106,-.15,.05,.3)}g.restore()
  }
 }
 return {draw:drawGL||fallback,gl:!!gl}
}
