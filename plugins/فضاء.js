/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Space Fighter 3D
 */
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{background:#070d12;color:#eef2f7;padding:6px}
#app{max-width:380px;margin:0 auto;background:linear-gradient(180deg,#0f1a30,#080d1a);border:1px solid #223a66;border-radius:16px;padding:10px;box-shadow:0 0 24px rgba(34,211,238,.18)}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 17px Arial;text-align:center;margin:4px 0 8px;color:#fff;text-shadow:0 0 10px #22d3ee}
.info{display:flex;justify-content:space-between;font-size:12px;color:#8fa9d0;margin-bottom:6px}
canvas{width:100%;aspect-ratio:320/420;display:block;border-radius:12px;border:2px solid #25427a;background:#02050c;touch-action:none}
.ctl{display:grid;grid-template-columns:132px 1fr;gap:10px;margin-top:10px;align-items:stretch}
.pad{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr 1fr;gap:5px}
.pad .empty{visibility:hidden}
.act{display:flex;flex-direction:column;gap:7px}
.k{padding:12px 0;background:linear-gradient(180deg,#2c4270,#1a2748);border:1px solid #476098;border-bottom:3px solid #0a1226;border-radius:12px;color:#fff;font-size:19px;font-weight:bold}
.k:active{transform:translateY(2px);border-bottom-width:1px;background:linear-gradient(180deg,#38d4f0,#0891b2);color:#021820}
.fire{flex:1.6;font-size:17px;background:linear-gradient(180deg,#ff6a3d,#d9381e);border-color:#ff9a78;display:flex;align-items:center;justify-content:center}
.fire:active{background:linear-gradient(180deg,#ffd166,#ff8a3d);color:#2a1000}
.small{font-size:14px;padding:11px 0}
.small.on{background:linear-gradient(180deg,#67e8f9,#06b6d4);color:#031a22;box-shadow:0 0 14px #22d3ee}
.btn{width:100%;margin-top:10px;padding:12px;background:linear-gradient(180deg,#14d3a6,#00a884);border:none;border-radius:12px;font-weight:bold;color:#06231b;font-size:15px}
.btn:active{transform:scale(.98)}
.status{text-align:center;font-size:12px;color:#8fa9d0;margin-top:8px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">حرب الفضاء 3D 🚀</div>
<div class="info"><span id="score">نقاط: 0</span><span id="lives">❤️❤️❤️</span><span id="bombs">💣 2</span><span id="best">أفضل: 0</span></div>
<canvas id="cv" width="320" height="420"></canvas>
<div class="ctl">
<div class="pad">
<div class="empty"></div><button class="k" id="bu">▲</button><div class="empty"></div>
<button class="k" id="bl">◀</button><div class="empty"></div><button class="k" id="br">▶</button>
<div class="empty"></div><button class="k" id="bd">▼</button><div class="empty"></div>
</div>
<div class="act">
<button class="k fire" id="bf">🔥 إطلاق</button>
<button class="k small" id="ba">🔁 إطلاق تلقائي</button>
<button class="k small" id="bb">💥 قنبلة</button>
</div>
</div>
<div class="status">الأسهم تحرك المركبة خطوة خطوة • الإطلاق التلقائي يريحك من الضغط</div>
<button class="btn" id="start">ابدأ / إعادة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var W=320,H=420,CX=160,CY=178,F=230,SZ=7;
var st=null,best=0,last=0,T=0,stars=[],faces=[],MESH={};
try{best=parseInt(localStorage.getItem('itachi_space_best')||'0',10)||0;}catch(e){}
function $(i){return document.getElementById(i);}
function norm(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];}
var L=norm([-0.35,0.8,-0.6]);
function mk(v,f0,cull){
  var f=f0.map(function(a){return a.slice();}),fs=[];
  for(var i=0;i<f.length;i++){
    var a=v[f[i][0]],b=v[f[i][1]],c=v[f[i][2]];
    var u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    var n=norm([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);
    if(cull){
      var mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3,mz=(a[2]+b[2]+c[2])/3;
      if(n[0]*mx+n[1]*my+n[2]*mz<0){n=[-n[0],-n[1],-n[2]];var tmp=f[i][1];f[i][1]=f[i][2];f[i][2]=tmp;}
    }
    fs.push({i:f[i],n:n,c:null});
  }
  return {v:v,f:fs,cull:cull};
}
var tt=(1+Math.sqrt(5))/2;
var IV=[[-1,tt,0],[1,tt,0],[-1,-tt,0],[1,-tt,0],[0,-1,tt],[0,1,tt],[0,-1,-tt],[0,1,-tt],[tt,0,-1],[tt,0,1],[-tt,0,-1],[-tt,0,1]].map(norm);
var IF=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
function rock(){return mk(IV.map(function(p){var j=0.78+Math.random()*0.45;return[p[0]*j,p[1]*j,p[2]*j];}),IF,true);}
MESH.rocks=[rock(),rock(),rock(),rock()];
MESH.drone=mk([[0,0,1.6],[0,0,-1.2],[1.5,0,0],[-1.5,0,0],[0,0.6,0],[0,-0.6,0]],[[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]],true);
MESH.gem=mk([[0,1,0],[0,-1,0],[0.7,0,0],[-0.7,0,0],[0,0,0.7],[0,0,-0.7]],[[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]],true);
MESH.ship=mk(
 [[0,0,2.4],[0,0.5,-0.5],[0,-0.35,-0.5],[-0.55,0,-0.5],[0.55,0,-0.5],[0,0,-1.5],[-2.3,-0.1,-1.4],[2.3,-0.1,-1.4],[-0.5,0,0.3],[0.5,0,0.3],[-0.5,0,-1.3],[0.5,0,-1.3],[-2.3,0.75,-1.6],[2.3,0.75,-1.6],[-2.3,-0.1,-0.4],[2.3,-0.1,-0.4],[0,0.8,0.3]],
 [[0,1,3],[0,4,1],[0,3,2],[0,2,4],[5,3,1],[5,1,4],[5,2,3],[5,4,2],[8,6,10],[9,11,7],[6,12,14],[7,13,15],[16,0,3],[16,4,0],[16,3,1],[16,1,4]],false);
(function(){
  var C=[[214,224,240],[214,224,240],[214,224,240],[214,224,240],[150,166,196],[150,166,196],[150,166,196],[150,166,196],[37,99,235],[37,99,235],[34,211,238],[34,211,238],[90,225,255],[90,225,255],[90,225,255],[90,225,255]];
  for(var i=0;i<C.length;i++)MESH.ship.f[i].c=C[i];
})();
var ROCKC=[[150,118,96],[128,128,150],[112,160,190],[170,110,110]];
for(var s0=0;s0<90;s0++)stars.push({x:(Math.random()*2-1)*45,y:(Math.random()*2-1)*32,z:3+Math.random()*120});
function info(){
  var h='';for(var i=0;i<st.lives;i++)h+='❤️';
  $('score').textContent='نقاط: '+Math.floor(st.score);
  $('lives').textContent=h||'💔';
  $('bombs').textContent='💣 '+st.bombs;
  $('best').textContent='أفضل: '+best;
  $('ba').className='k small'+(st.auto?' on':'');
}
function init(run){
  st={run:run,alive:true,ix:0,iy:0,px:0,py:0,cam:0,roll:0,pit:0,obs:[],bolts:[],ebul:[],parts:[],score:0,lives:3,bombs:2,bombAward:0,t:0,spd:44,sp:0.9,fcd:0,inv:0,shake:0,flash:0,auto:false,hit:0};
  info();
}
function bind(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();f();});}
function mv(dx,dy){
  if(!st||!st.run||!st.alive)return;
  st.ix=Math.max(-3,Math.min(3,st.ix+dx));
  st.iy=Math.max(-2,Math.min(2,st.iy+dy));
}
function fire(){
  if(!st||!st.run||!st.alive||st.fcd>0)return;
  st.fcd=0.12;
  st.bolts.push({x:st.px-0.75,y:st.py-0.05,z:SZ+1.2},{x:st.px+0.75,y:st.py-0.05,z:SZ+1.2});
}
function bomb(){
  if(!st||!st.run||!st.alive||st.bombs<=0)return;
  st.bombs--;st.flash=1;st.shake=14;
  for(var i=st.obs.length-1;i>=0;i--){var o=st.obs[i];if(o.k==='g')continue;destroy(o,true);}
  st.ebul=[];info();
}
bind('bl',function(){mv(-1,0);});bind('br',function(){mv(1,0);});
bind('bu',function(){mv(0,1);});bind('bd',function(){mv(0,-1);});
bind('bf',fire);
bind('ba',function(){if(!st||!st.run)return;st.auto=!st.auto;info();});
bind('bb',bomb);bind('start',function(){init(true);});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
function boom(x,y,z,col,n,sp){
  for(var i=0;i<n;i++){
    var a=norm([Math.random()-.5,Math.random()-.5,Math.random()-.5]),s=(0.5+Math.random())*sp;
    st.parts.push({x:x,y:y,z:z,vx:a[0]*s,vy:a[1]*s,vz:a[2]*s,l:1,d:0.7+Math.random()*0.7,c:col,s:0.12+Math.random()*0.2});
  }
}
function destroy(o,fromBomb){
  var idx=st.obs.indexOf(o);if(idx>=0)st.obs.splice(idx,1);
  boom(o.x,o.y,o.z,[255,170,60],o.k==='d'?30:22,o.k==='d'?9:7);
  boom(o.x,o.y,o.z,[255,240,200],8,5);
  st.score+=o.k==='d'?60:(o.s>1.4?40:20);
  if(!fromBomb)st.shake=Math.max(st.shake,3);
  var aw=Math.floor(st.score/1000);
  if(aw>st.bombAward){st.bombAward=aw;st.bombs=Math.min(5,st.bombs+1);}
  info();
}
function spawn(){
  var r=Math.random(),x,y;
  if(Math.random()<0.35){x=st.px+(Math.random()-0.5)*1.4;y=st.py+(Math.random()-0.5)*1.4;}
  else{x=(Math.random()*2-1)*4.4;y=(Math.random()*2-1)*2.8;}
  var o={x:x,y:y,z:150,rx:Math.random()*6,ry:Math.random()*6,rz:Math.random()*6,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,ph:Math.random()*6,fire:1+Math.random()*1.5,hit:0};
  if(r<0.62){o.k='r';o.s=0.8+Math.random()*1.1;o.r=o.s;o.hp=o.s>1.4?3:(o.s>1.1?2:1);o.m=MESH.rocks[Math.floor(Math.random()*4)];o.col=ROCKC[Math.floor(Math.random()*ROCKC.length)];}
  else if(r<0.93){o.k='d';o.s=0.85;o.r=1.3;o.hp=2;o.m=MESH.drone;o.col=[225,45,75];o.ry=Math.PI;}
  else{o.k='g';o.s=0.8;o.r=1.0;o.hp=99;o.m=MESH.gem;o.col=[60,235,170];}
  st.obs.push(o);
}
function hurt(){
  if(st.inv>0)return;
  st.lives--;st.inv=1.6;st.shake=14;st.flash=0.8;
  boom(st.px,st.py,SZ,[255,120,60],24,6);
  if(st.lives<=0){
    st.alive=false;st.lives=0;
    boom(st.px,st.py,SZ,[255,200,90],70,10);
    if(st.score>best){best=Math.floor(st.score);try{localStorage.setItem('itachi_space_best',String(best));}catch(e){}}
  }
  info();
}
function update(dt){
  T+=dt;
  var spd=st.run&&st.alive?st.spd:22;
  for(var i=0;i<stars.length;i++){var s=stars[i];s.z-=spd*dt*1.1;if(s.z<1.5){s.z=120;s.x=(Math.random()*2-1)*45;s.y=(Math.random()*2-1)*32;}}
  var tx=st.ix*1.2,ty=st.iy*1.2,k=Math.min(1,dt*9);
  var ox=st.px;
  st.px+=(tx-st.px)*k;st.py+=(ty-st.py)*k;
  st.cam+=((st.px*0.4)-st.cam)*Math.min(1,dt*5);
  st.roll+=((-(tx-st.px)*0.28)-st.roll)*Math.min(1,dt*8);
  st.pit+=(((ty-st.py)*0.18)-st.pit)*Math.min(1,dt*8);
  if(st.shake>0)st.shake=Math.max(0,st.shake-dt*30);
  if(st.flash>0)st.flash=Math.max(0,st.flash-dt*1.8);
  if(st.inv>0)st.inv-=dt;
  if(st.fcd>0)st.fcd-=dt;
  for(var p=st.parts.length-1;p>=0;p--){var q=st.parts[p];q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt-spd*dt*0.5;q.vx*=0.97;q.vy*=0.97;q.vz*=0.97;q.l-=dt/q.d;if(q.l<=0||q.z<1)st.parts.splice(p,1);}
  if(!st.run||!st.alive)return;
  st.t+=dt;st.spd=Math.min(85,44+st.t*0.45);
  st.score+=dt*6;
  if(st.auto)fire();
  st.sp-=dt;
  if(st.sp<=0){spawn();st.sp=Math.max(0.42,1.05-st.t*0.006)*(0.7+Math.random()*0.6);}
  for(var oi=st.obs.length-1;oi>=0;oi--){
    var o=st.obs[oi];
    o.z-=st.spd*dt;
    o.rx+=o.vx*dt;o.ry+=o.vy*dt;o.rz+=o.vz*dt;
    if(o.hit>0)o.hit-=dt*5;
    if(o.k==='d'){
      o.x+=Math.sin(T*2+o.ph)*dt*1.6;o.rz+=dt*1.5;o.rx=0;o.ry=Math.PI;
      o.fire-=dt;
      if(o.fire<=0&&o.z<100&&o.z>SZ+14){
        o.fire=1.6+Math.random()*1.4;
        var tm=(o.z-SZ)/(st.spd+40);
        st.ebul.push({x:o.x,y:o.y,z:o.z,vx:(st.px-o.x)/tm,vy:(st.py-o.y)/tm,vz:-(st.spd+40)});
      }
    }
    if(o.z<SZ-4){st.obs.splice(oi,1);continue;}
    var dx=o.x-st.px,dy=o.y-st.py,dz=o.z-SZ;
    if(Math.abs(dz)<o.r+1.4&&dx*dx+dy*dy<(o.r+0.8)*(o.r+0.8)){
      if(o.k==='g'){
        st.obs.splice(oi,1);
        if(st.lives<5)st.lives++;else st.score+=150;
        boom(o.x,o.y,o.z,[80,255,190],20,6);st.flash=0.35;info();
      } else {
        destroy(o,true);hurt();if(!st.alive)return;
      }
    }
  }
  for(var bi=st.bolts.length-1;bi>=0;bi--){
    var b=st.bolts[bi];b.z+=100*dt;
    if(b.z>170){st.bolts.splice(bi,1);continue;}
    for(var oj=0;oj<st.obs.length;oj++){
      var o2=st.obs[oj];if(o2.k==='g')continue;
      var ddx=o2.x-b.x,ddy=o2.y-b.y;
      if(Math.abs(o2.z-b.z)<o2.r+2.2&&ddx*ddx+ddy*ddy<(o2.r+0.3)*(o2.r+0.3)){
        o2.hp--;o2.hit=1;boom(b.x,b.y,b.z,[255,230,150],6,4);
        if(o2.hp<=0)destroy(o2,false);
        st.bolts.splice(bi,1);break;
      }
    }
  }
  for(var ei=st.ebul.length-1;ei>=0;ei--){
    var e=st.ebul[ei];e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;
    if(e.z<SZ-3){st.ebul.splice(ei,1);continue;}
    var ex=e.x-st.px,ey=e.y-st.py;
    if(Math.abs(e.z-SZ)<1.8&&ex*ex+ey*ey<0.85){st.ebul.splice(ei,1);hurt();if(!st.alive)return;}
  }
}
function addMesh(m,x,y,z,rx,ry,rz,s,col,flash){
  var cxx=Math.cos(rx),sxx=Math.sin(rx),cyy=Math.cos(ry),syy=Math.sin(ry),czz=Math.cos(rz),szz=Math.sin(rz);
  function R(p){
    var x1=p[0]*czz-p[1]*szz,y1=p[0]*szz+p[1]*czz,z1=p[2];
    var y2=y1*cxx-z1*sxx,z2=y1*sxx+z1*cxx;
    return[x1*cyy+z2*syy,y2,-x1*syy+z2*cyy];
  }
  var wv=[],i;
  for(i=0;i<m.v.length;i++){var r=R(m.v[i]);wv.push([r[0]*s+x,r[1]*s+y,r[2]*s+z]);}
  var fog=Math.min(1,Math.max(0,(z-35)/110));
  for(i=0;i<m.f.length;i++){
    var f=m.f[i],a=wv[f.i[0]],b=wv[f.i[1]],c=wv[f.i[2]];
    if(a[2]<0.6||b[2]<0.6||c[2]<0.6)continue;
    var n=R(f.n),mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3,mz=(a[2]+b[2]+c[2])/3;
    if(m.cull&&n[0]*mx+n[1]*my+n[2]*mz>=0)continue;
    var d=n[0]*L[0]+n[1]*L[1]+n[2]*L[2];if(!m.cull)d=Math.abs(d);if(d<0)d=0;
    var sh=0.3+0.8*d,base=f.c||col;
    var rr_=Math.min(255,base[0]*sh),gg=Math.min(255,base[1]*sh),bb=Math.min(255,base[2]*sh);
    rr_=rr_*(1-fog)+12*fog;gg=gg*(1-fog)+10*fog;bb=bb*(1-fog)+34*fog;
    if(flash>0){rr_+=(255-rr_)*flash;gg+=(255-gg)*flash;bb+=(255-bb)*flash;}
    faces.push({z:mz,p:[[CX+(a[0]-st.cam)*F/a[2],CY-a[1]*F/a[2]],[CX+(b[0]-st.cam)*F/b[2],CY-b[1]*F/b[2]],[CX+(c[0]-st.cam)*F/c[2],CY-c[1]*F/c[2]]],c:'rgb('+(rr_|0)+','+(gg|0)+','+(bb|0)+')'});
  }
}
function proj(x,y,z){return[CX+(x-st.cam)*F/z,CY-y*F/z,F/z];}
function bgDraw(){
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#040616');g.addColorStop(.6,'#0a0d2a');g.addColorStop(1,'#150a2c');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  var blobs=[[70,110,130,'rgba(80,60,200,.28)'],[250,280,150,'rgba(200,40,140,.2)'],[190,60,110,'rgba(20,160,200,.18)']];
  for(var i=0;i<blobs.length;i++){
    var b=blobs[i],bx=b[0]-st.cam*3,rg=ctx.createRadialGradient(bx,b[1],0,bx,b[1],b[2]);
    rg.addColorStop(0,b[3]);rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(bx-b[2],b[1]-b[2],b[2]*2,b[2]*2);
  }
  var px=252-st.cam*4,py=88;
  var pg=ctx.createRadialGradient(px-12,py-12,4,px,py,40);pg.addColorStop(0,'#ffd6a0');pg.addColorStop(.55,'#d9663a');pg.addColorStop(1,'#3a0f3a');
  ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,py,38,0,6.283);ctx.fill();
  ctx.strokeStyle='rgba(255,220,180,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,64,12,-0.35,0.15*Math.PI,0.85*Math.PI);ctx.stroke();
  ctx.beginPath();ctx.ellipse(px,py,64,12,-0.35,1.15*Math.PI,1.85*Math.PI);ctx.stroke();
  ctx.fillStyle='rgba(0,0,10,.35)';ctx.beginPath();ctx.arc(px+14,py+10,34,0,6.283);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  var sp=st.run&&st.alive?st.spd:22;
  for(var s=0;s<stars.length;s++){
    var t=stars[s],a=proj(t.x,t.y,t.z),b2=proj(t.x,t.y,t.z+sp*0.045);
    if(a[0]<-5||a[0]>W+5||a[1]<-5||a[1]>H+5)continue;
    var al=Math.min(1,(130-t.z)/90+0.2);
    ctx.strokeStyle='rgba(180,210,255,'+al+')';ctx.lineWidth=Math.min(2.2,0.4+a[2]*0.05);
    ctx.beginPath();ctx.moveTo(b2[0],b2[1]);ctx.lineTo(a[0],a[1]);ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';
}
function draw(){
  ctx.save();
  if(st.shake>0)ctx.translate((Math.random()-.5)*st.shake,(Math.random()-.5)*st.shake);
  bgDraw();
  // aim guide dots
  for(var k=0;k<7;k++){var z=SZ+12+k*14,a=proj(st.px,st.py,z);ctx.fillStyle='rgba(34,211,238,'+(0.4-k*0.05)+')';ctx.beginPath();ctx.arc(a[0],a[1],Math.max(1,a[2]*0.06),0,6.283);ctx.fill();}
  faces=[];
  for(var i=0;i<st.obs.length;i++){var o=st.obs[i];addMesh(o.m,o.x,o.y,o.z,o.rx,o.ry,o.rz,o.s,o.col,Math.max(0,o.hit));}
  var showShip=st.run?st.alive&&!(st.inv>0&&Math.floor(T*16)%2===0):true;
  var shipY=st.run?st.py:Math.sin(T*1.5)*0.25;
  if(showShip)addMesh(MESH.ship,st.px,shipY,SZ,st.pit,0,st.roll,0.7,[200,210,230],0);
  faces.sort(function(a,b){return b.z-a.z;});
  ctx.lineJoin='round';
  for(var f=0;f<faces.length;f++){
    var fc=faces[f],p=fc.p;
    ctx.fillStyle=fc.c;ctx.strokeStyle='rgba(255,255,255,.1)';ctx.lineWidth=0.7;
    ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.lineTo(p[1][0],p[1][1]);ctx.lineTo(p[2][0],p[2][1]);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.globalCompositeOperation='lighter';
  // drone cores + gem glow
  for(var j=0;j<st.obs.length;j++){
    var ob=st.obs[j],c=proj(ob.x,ob.y,ob.z);
    if(ob.k==='r')continue;
    var gr=Math.max(4,c[2]*(ob.k==='d'?1.4:1.6)),col=ob.k==='d'?'255,60,100':'80,255,190';
    var rg=ctx.createRadialGradient(c[0],c[1],0,c[0],c[1],gr*1.6);rg.addColorStop(0,'rgba('+col+',.65)');rg.addColorStop(1,'rgba('+col+',0)');
    ctx.fillStyle=rg;ctx.fillRect(c[0]-gr*1.6,c[1]-gr*1.6,gr*3.2,gr*3.2);
  }
  // engine glow
  if(showShip){
    var en=proj(st.px,shipY,SZ-1.1),er=en[2]*0.9*(1+0.15*Math.sin(T*40));
    var eg=ctx.createRadialGradient(en[0],en[1],0,en[0],en[1],er*2.2);eg.addColorStop(0,'rgba(180,240,255,.95)');eg.addColorStop(.35,'rgba(34,211,238,.5)');eg.addColorStop(1,'rgba(34,211,238,0)');
    ctx.fillStyle=eg;ctx.fillRect(en[0]-er*2.2,en[1]-er*2.2,er*4.4,er*4.4);
  }
  // lasers
  for(var b=0;b<st.bolts.length;b++){
    var bt=st.bolts[b],a1=proj(bt.x,bt.y,bt.z),a2=proj(bt.x,bt.y,bt.z+3.5);
    ctx.strokeStyle='rgba(120,255,200,.9)';ctx.lineWidth=Math.max(1.5,a1[2]*0.09);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(a2[0],a2[1]);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=Math.max(.6,a1[2]*0.03);ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(a2[0],a2[1]);ctx.stroke();
  }
  // enemy bullets
  for(var e=0;e<st.ebul.length;e++){
    var eb=st.ebul[e],c2=proj(eb.x,eb.y,eb.z),r2=Math.max(3,c2[2]*0.4);
    var bg=ctx.createRadialGradient(c2[0],c2[1],0,c2[0],c2[1],r2*2);bg.addColorStop(0,'rgba(255,255,255,1)');bg.addColorStop(.3,'rgba(255,60,160,.9)');bg.addColorStop(1,'rgba(255,60,160,0)');
    ctx.fillStyle=bg;ctx.fillRect(c2[0]-r2*2,c2[1]-r2*2,r2*4,r2*4);
  }
  // particles
  for(var q=0;q<st.parts.length;q++){
    var pt=st.parts[q],pp=proj(pt.x,pt.y,pt.z),pr=Math.max(1,pt.s*pp[2]*pt.l);
    ctx.fillStyle='rgba('+pt.c[0]+','+pt.c[1]+','+pt.c[2]+','+Math.max(0,pt.l)+')';
    ctx.beginPath();ctx.arc(pp[0],pp[1],pr,0,6.283);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
  ctx.restore();
  var vg=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,10,.55)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(st.flash>0){ctx.fillStyle='rgba(255,255,255,'+(st.flash*0.55)+')';ctx.fillRect(0,0,W,H);}
  if(st.run&&st.inv>0&&st.alive){ctx.fillStyle='rgba(255,40,60,'+(Math.min(0.25,st.inv*0.15))+')';ctx.fillRect(0,0,W,H);}
  if(!st.run||!st.alive){
    ctx.fillStyle='rgba(2,4,14,.7)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#22d3ee';ctx.shadowBlur=16;
    ctx.font='bold 28px Arial';ctx.fillText(st.run?'سقطت مركبتك 💥':'SPACE FIGHTER 3D',W/2,H/2-26);
    ctx.shadowBlur=0;ctx.font='16px Arial';ctx.fillStyle='#bcd3f5';
    if(st.run)ctx.fillText('النقاط: '+Math.floor(st.score),W/2,H/2+8);
    ctx.fillStyle='#9fb4be';ctx.font='14px Arial';ctx.fillText('اضغط ابدأ',W/2,H/2+(st.run?36:8));
    ctx.textAlign='left';
  }
}
function loop(t){
  requestAnimationFrame(loop);
  var dt=Math.min(0.05,(t-last)/1000);if(!(dt>0))dt=0.016;last=t;
  update(dt);draw();
}
init(false);
requestAnimationFrame(loop);
})();
</script></body></html>`;
const handler = async (m,{conn})=>{
  try{
    await conn.relayMessage(m.chat,{
      messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},
      botForwardedMessage:{message:{richResponseMessage:{
        messageType:1,
        submessages:[{messageType:2,messageText:BRAND+' • Space Fighter '}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-space3d',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • Space غير متاح حالياً');}
};
handler.command = ['فضاء', 'space', 'space3d', 'مركبة'];
handler.usage = ['فضاء'];
handler.category = "games";
handler.help = ['فضاء'];
handler.tags = ['games'];
export default handler;