/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Neon Racer 3D
 */
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{background:#070d12;color:#eef2f7;padding:6px}
#app{max-width:380px;margin:0 auto;background:linear-gradient(180deg,#1a1230,#0d0a1c);border:1px solid #3a2a5e;border-radius:16px;padding:10px;box-shadow:0 0 24px rgba(255,45,149,.2)}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 17px Arial;text-align:center;margin:4px 0 8px;color:#fff;text-shadow:0 0 10px #ff2d95}
.info{display:flex;justify-content:space-between;font-size:12px;color:#a99cc9;margin-bottom:6px}
canvas{width:100%;aspect-ratio:320/420;display:block;border-radius:12px;border:2px solid #4a2a7a;background:#050a0f;touch-action:none}
.g3{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:8px;margin-top:10px}
.k{padding:17px 0;background:linear-gradient(180deg,#3a2c5e,#241a40);border:1px solid #5a4690;border-bottom:3px solid #0e0820;border-radius:13px;color:#fff;font-size:21px;font-weight:bold}
.k:active{transform:translateY(2px);border-bottom-width:1px;background:linear-gradient(180deg,#ff4fa8,#d81b78)}
.k.nit{background:linear-gradient(180deg,#0ea5c6,#0b6c86);border-color:#4cd6f0;font-size:15px}
.k.nit.on{background:linear-gradient(180deg,#67e8f9,#06b6d4);color:#031a22;box-shadow:0 0 16px #22d3ee}
.btn{width:100%;margin-top:10px;padding:12px;background:linear-gradient(180deg,#14d3a6,#00a884);border:none;border-radius:12px;font-weight:bold;color:#06231b;font-size:15px}
.btn:active{transform:scale(.98)}
.status{text-align:center;font-size:12px;color:#a99cc9;margin-top:8px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">نيون ريسر 3D 🏎️</div>
<div class="info"><span id="score">نقاط: 0</span><span id="coins">🪙 0</span><span id="best">أفضل: 0</span></div>
<canvas id="cv" width="320" height="420"></canvas>
<div class="g3">
<button class="k" id="bl">◀</button><button class="k nit" id="bn">⚡ نيترو</button><button class="k" id="br">▶</button>
</div>
<div class="status">◀ ▶ تبديل المسار • ⚡ شغّل/أطفئ النيترو • اجمع العملات وتجنب السيارات</div>
<button class="btn" id="start">ابدأ / إعادة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var W=320,H=420,HY=165,RH=H-HY,K=0.08,TP=0.93;
var LN=[-0.75,-0.25,0.25,0.75];
var st=null,best=0,last=0,T=0;
try{best=parseInt(localStorage.getItem('itachi_racer_best')||'0',10)||0;}catch(e){}
function $(i){return document.getElementById(i);}
var stars=[],bld=[],bw=0,i0;
for(i0=0;i0<46;i0++)stars.push({x:Math.random()*W,y:Math.random()*(HY-50),s:Math.random()*1.3+.4,p:Math.random()*6});
for(i0=0;i0<36;i0++){var bww=14+Math.floor(Math.random()*16),bhh=14+Math.floor(Math.random()*44);bld.push({w:bww,h:bhh,s:i0});bw+=bww+2;}
var CARCOL=[['#38bdf8','#0369a1'],['#facc15','#a16207'],['#a3e635','#4d7c0f'],['#f472b6','#9d174d'],['#fb923c','#9a3412'],['#c084fc','#6b21a8']];
function init(run){
  st={pos:0,speed:run?30:14,px:LN[2],lane:2,cars:[],coins:[],parts:[],score:0,alive:true,run:run,nit:0,nitE:100,shake:0,bg:0,curve:0,nc:40,ncoin:50,got:0,flash:0};
  upd();
}
function upd(){
  $('score').textContent='نقاط: '+Math.floor(st.score);
  $('coins').textContent='🪙 '+st.got;
  $('best').textContent='أفضل: '+best;
  $('bn').className='k nit'+(st.nit?' on':'');
}
function bind(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();f();});}
function lane(d){if(!st||!st.run||!st.alive)return;var n=st.lane+d;if(n<0||n>3)return;st.lane=n;}
function nitro(){
  if(!st||!st.run||!st.alive)return;
  if(st.nit){st.nit=0;}else if(st.nitE>15){st.nit=1;}
  upd();
}
bind('bl',function(){lane(-1);});bind('br',function(){lane(1);});bind('bn',nitro);bind('start',function(){init(true);});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function rw(t){return 14+t*150;}
function cxAt(t){var w=rw(t);return W/2-st.px*w+st.curve*90*(1-t)*(1-t);}
function boom(x,y,n,cols){for(var i=0;i<n;i++){var a=Math.random()*6.283,s=1+Math.random()*5;st.parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,l:1,c:cols[Math.floor(Math.random()*cols.length)],r:1.5+Math.random()*3});}}
function spawnCars(){
  var n=Math.random()<0.35?2:1,ls=[0,1,2,3];
  for(var i=ls.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=ls[i];ls[i]=ls[j];ls[j]=t;}
  for(var k=0;k<n;k++)st.cars.push({x:LN[ls[k]],z:st.pos+160,v:6+Math.random()*10,col:CARCOL[Math.floor(Math.random()*CARCOL.length)]});
}
function update(dt){
  if(!st)return;
  var sp=st.speed*(st.nit?1.5:1);
  st.pos+=sp*dt;
  st.curve=Math.sin(st.pos/80)*0.9+Math.sin(st.pos/31)*0.3;
  st.bg+=st.curve*sp*dt*0.35;
  st.px+=(LN[st.lane]-st.px)*Math.min(1,dt*9);
  if(st.shake>0)st.shake=Math.max(0,st.shake-dt*30);
  if(st.flash>0)st.flash=Math.max(0,st.flash-dt*2);
  for(var p=st.parts.length-1;p>=0;p--){var q=st.parts[p];q.x+=q.vx;q.y+=q.vy;q.vy+=0.18;q.l-=dt*1.6;if(q.l<=0)st.parts.splice(p,1);}
  if(!st.run||!st.alive)return;
  st.speed=Math.min(62,st.speed+dt*0.7);
  if(st.nit){st.nitE-=dt*28;if(st.nitE<=0){st.nitE=0;st.nit=0;upd();}}else st.nitE=Math.min(100,st.nitE+dt*9);
  st.score+=sp*dt*(st.nit?0.28:0.14);
  st.nc-=sp*dt;if(st.nc<=0){spawnCars();st.nc=15+Math.random()*16-Math.min(8,st.speed/9);}
  st.ncoin-=sp*dt;
  if(st.ncoin<=0){var l=Math.floor(Math.random()*4);for(var k=0;k<5;k++)st.coins.push({x:LN[l],z:st.pos+160+k*5});st.ncoin=70+Math.random()*70;}
  var pz=st.pos+(1/TP-1)/K;
  for(var i=st.cars.length-1;i>=0;i--){
    var c=st.cars[i];c.z+=c.v*dt;
    if(c.z<st.pos-3){st.cars.splice(i,1);continue;}
    if(Math.abs(c.z-pz)<1.0&&Math.abs(c.x-st.px)<0.3){
      st.alive=false;st.nit=0;st.shake=16;st.flash=1;
      boom(W/2,HY+TP*RH-26,46,['#ffb347','#ff5a36','#fff3b0','#ff2d95']);
      if(st.score>best){best=Math.floor(st.score);try{localStorage.setItem('itachi_racer_best',String(best));}catch(e){}}
      upd();return;
    }
  }
  for(var j=st.coins.length-1;j>=0;j--){
    var co=st.coins[j];
    if(co.z<st.pos-3){st.coins.splice(j,1);continue;}
    if(Math.abs(co.z-pz)<1.3&&Math.abs(co.x-st.px)<0.32){
      st.coins.splice(j,1);st.got++;st.score+=50;
      boom(W/2+(co.x-st.px)*100,HY+TP*RH-40,8,['#fde047','#fff7b0']);
      upd();
    }
  }
  if(Math.floor(st.score)%5===0)upd();
}
function sky(){
  var g=ctx.createLinearGradient(0,0,0,HY);
  g.addColorStop(0,'#0b0220');g.addColorStop(.55,'#3b0a63');g.addColorStop(.85,'#c2185b');g.addColorStop(1,'#ff7a3d');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,HY+1);
  for(var i=0;i<stars.length;i++){var s=stars[i];ctx.globalAlpha=0.35+0.65*Math.abs(Math.sin(T*1.6+s.p));ctx.fillStyle='#fff';ctx.fillRect(s.x,s.y,s.s,s.s);}
  ctx.globalAlpha=1;
  var sx=W/2+Math.sin(st.bg*0.012)*30,sy=HY-52,R=46;
  var h=ctx.createRadialGradient(sx,sy,10,sx,sy,120);h.addColorStop(0,'rgba(255,90,170,.55)');h.addColorStop(1,'rgba(255,90,170,0)');
  ctx.fillStyle=h;ctx.fillRect(sx-120,sy-120,240,240);
  ctx.save();ctx.beginPath();ctx.arc(sx,sy,R,0,6.283);ctx.clip();
  var sg=ctx.createLinearGradient(0,sy-R,0,sy+R);sg.addColorStop(0,'#fff176');sg.addColorStop(.55,'#ff8a3d');sg.addColorStop(1,'#ff2d95');
  ctx.fillStyle=sg;ctx.fillRect(sx-R,sy-R,R*2,R*2);
  ctx.fillStyle='#5b0f57';
  for(var k=0;k<6;k++)ctx.fillRect(sx-R,sy+4+k*8,R*2,1+k*0.9);
  ctx.restore();
}
function ridge(off,amp,fill,edge){
  ctx.beginPath();ctx.moveTo(0,HY);
  for(var x=0;x<=W;x+=6){var u=x+off;var y=HY-(Math.sin(u*0.021)*0.5+Math.sin(u*0.047+1.3)*0.3+Math.sin(u*0.11)*0.12+0.95)*amp;ctx.lineTo(x,y);}
  ctx.lineTo(W,HY);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  ctx.strokeStyle=edge;ctx.lineWidth=1.2;ctx.stroke();
}
function city(){
  var off=((st.bg*1.6)%bw+bw)%bw,x=-off,i=0;
  while(x<W){
    var b=bld[i%bld.length];
    ctx.fillStyle='#10051c';ctx.fillRect(x,HY-b.h,b.w,b.h);
    if(x>-b.w){
      for(var wy=HY-b.h+4;wy<HY-4;wy+=6)for(var wx=3;wx<b.w-3;wx+=5){
        var hsh=(b.s*13+Math.floor(wx/5)*7+Math.floor((HY-wy)/6)*3)%5;
        if(hsh===0){ctx.fillStyle='rgba(34,211,238,.85)';ctx.fillRect(x+wx,wy,2,3);}
        else if(hsh===2){ctx.fillStyle='rgba(255,45,149,.8)';ctx.fillRect(x+wx,wy,2,3);}
      }
    }
    x+=b.w+2;i++;
  }
}
function road(){
  for(var y=HY;y<H;y++){
    var t=(y-HY+1)/RH,rz=(1/t-1)/K,wz=st.pos+rz,w=rw(t),cx=cxAt(t);
    var band=Math.floor(wz/5)%2;
    ctx.fillStyle=band?'#1d0a3a':'#160730';ctx.fillRect(0,y,W,1);
    ctx.fillStyle='rgba(255,45,149,.30)';
    for(var g=-9;g<=9;g++){if(g>-2&&g<2)continue;var gx=cx+g*w*0.6;if(gx>0&&gx<W)ctx.fillRect(gx|0,y,1,1);}
    ctx.fillStyle=(Math.floor(wz/3)%2)?'#ff2d95':'#22d3ee';
    ctx.fillRect((cx-w*1.12)|0,y,Math.ceil(w*2.24)+1,1);
    ctx.fillStyle=band?'#272140':'#2c2548';
    ctx.fillRect((cx-w)|0,y,Math.ceil(w*2)+1,1);
    ctx.fillStyle='rgba(255,255,255,.9)';
    ctx.fillRect((cx-w*0.985)|0,y,Math.max(1,Math.ceil(w*0.022)),1);
    ctx.fillRect((cx+w*0.965)|0,y,Math.max(1,Math.ceil(w*0.022)),1);
    if(Math.floor(wz/4)%2){
      ctx.fillStyle='rgba(255,255,255,.75)';
      for(var l=-1;l<=1;l++)ctx.fillRect((cx+l*0.5*w-w*0.01)|0,y,Math.max(1,Math.ceil(w*0.022)),1);
    }
  }
  var hg=ctx.createLinearGradient(0,HY-16,0,HY+36);hg.addColorStop(0,'rgba(255,90,150,0)');hg.addColorStop(.4,'rgba(255,90,150,.45)');hg.addColorStop(1,'rgba(255,90,150,0)');
  ctx.fillStyle=hg;ctx.fillRect(0,HY-16,W,52);
}
function car(x,y,w,col,flame){
  var h=w*0.58;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(x,y+1,w*0.6,w*0.09,0,0,6.283);ctx.fill();
  if(flame){
    var fl=w*(0.35+Math.random()*0.25);
    for(var s=-1;s<=1;s+=2){
      var fx=x+s*w*0.27,fg=ctx.createLinearGradient(0,y-h*0.2,0,y+fl);
      fg.addColorStop(0,'#ffffff');fg.addColorStop(.35,'#38bdf8');fg.addColorStop(1,'rgba(168,85,247,0)');
      ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(fx-w*0.07,y-h*0.2);ctx.lineTo(fx+w*0.07,y-h*0.2);ctx.lineTo(fx,y+fl);ctx.closePath();ctx.fill();
    }
  }
  ctx.fillStyle='#07070d';ctx.fillRect(x-w*0.5,y-h*0.42,w*0.15,h*0.42);ctx.fillRect(x+w*0.35,y-h*0.42,w*0.15,h*0.42);
  var g2=ctx.createLinearGradient(0,y-h*0.7,0,y-h*0.1);g2.addColorStop(0,col[0]);g2.addColorStop(1,col[1]);
  ctx.fillStyle=g2;rr(x-w*0.47,y-h*0.68,w*0.94,h*0.55,w*0.08);ctx.fill();
  ctx.fillStyle='#0b1220';ctx.beginPath();ctx.moveTo(x-w*0.33,y-h*0.66);ctx.lineTo(x-w*0.24,y-h*1.02);ctx.lineTo(x+w*0.24,y-h*1.02);ctx.lineTo(x+w*0.33,y-h*0.66);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(125,211,252,.35)';ctx.beginPath();ctx.moveTo(x-w*0.27,y-h*0.7);ctx.lineTo(x-w*0.2,y-h*0.96);ctx.lineTo(x-w*0.02,y-h*0.96);ctx.lineTo(x-w*0.1,y-h*0.7);ctx.closePath();ctx.fill();
  ctx.fillStyle=col[0];ctx.fillRect(x-w*0.5,y-h*0.78,w,h*0.07);
  ctx.fillStyle='#ff2244';ctx.fillRect(x-w*0.44,y-h*0.5,w*0.2,h*0.14);ctx.fillRect(x+w*0.24,y-h*0.5,w*0.2,h*0.14);
  ctx.fillStyle='#ff7a90';ctx.fillRect(x-w*0.24,y-h*0.45,w*0.48,h*0.04);
  ctx.fillStyle='#e2e8f0';ctx.fillRect(x-w*0.1,y-h*0.3,w*0.2,h*0.1);
  ctx.globalCompositeOperation='lighter';
  for(var q=-1;q<=1;q+=2){
    var lx=x+q*w*0.34,ly=y-h*0.43,lg=ctx.createRadialGradient(lx,ly,0,lx,ly,w*0.28);
    lg.addColorStop(0,'rgba(255,40,80,.7)');lg.addColorStop(1,'rgba(255,40,80,0)');
    ctx.fillStyle=lg;ctx.fillRect(lx-w*0.3,ly-w*0.3,w*0.6,w*0.6);
  }
  ctx.globalCompositeOperation='source-over';
}
function pole(t,side,idx){
  var w=rw(t),x=cxAt(t)+side*1.38*w,y=HY+t*RH,ph=t*95,pw=Math.max(1,t*5);
  var col=idx%2?'#22d3ee':'#ff2d95';
  ctx.fillStyle='#2f2850';ctx.fillRect(x-pw/2,y-ph,pw,ph);
  ctx.fillStyle=col;ctx.fillRect(x-side*pw*4,y-ph-pw*0.3,pw*4,Math.max(1,pw*0.7));
  var lr=Math.max(1.5,t*7),lx=x-side*pw*4,ly=y-ph;
  ctx.globalCompositeOperation='lighter';
  var g=ctx.createRadialGradient(lx,ly,0,lx,ly,lr*3.2);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(lx-lr*3.2,ly-lr*3.2,lr*6.4,lr*6.4);
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(lx,ly,lr*0.55,0,6.283);ctx.fill();
}
function coin(t,x,z){
  var w=rw(t),sx=cxAt(t)+x*w,y=HY+t*RH-t*18,r=Math.max(2,t*13);
  var sq=Math.abs(Math.cos(T*4+z*0.5))*0.85+0.15;
  var g=ctx.createRadialGradient(sx,y,0,sx,y,r*2);g.addColorStop(0,'rgba(253,224,71,.55)');g.addColorStop(1,'rgba(253,224,71,0)');
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(sx-r*2,y-r*2,r*4,r*4);ctx.globalCompositeOperation='source-over';
  var cg=ctx.createLinearGradient(sx,y-r,sx,y+r);cg.addColorStop(0,'#fff7b0');cg.addColorStop(1,'#d99a06');
  ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(sx,y,r*sq,r,0,0,6.283);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(.5,r*0.12);ctx.stroke();
}
function draw(){
  ctx.save();
  if(st.shake>0)ctx.translate((Math.random()-.5)*st.shake,(Math.random()-.5)*st.shake);
  sky();
  ridge(st.bg*0.6,38,'#2b0b4d','rgba(255,45,149,.65)');
  ridge(st.bg*1.0+90,22,'#1a0733','rgba(34,211,238,.5)');
  city();
  road();
  var items=[];
  for(var i=0;i<st.cars.length;i++)items.push({k:'c',rel:st.cars[i].z-st.pos,o:st.cars[i]});
  for(var j=0;j<st.coins.length;j++)items.push({k:'o',rel:st.coins[j].z-st.pos,o:st.coins[j]});
  for(var zz=Math.ceil(st.pos/10)*10;zz<st.pos+150;zz+=10){
    var idx=Math.round(zz/10);
    items.push({k:'p',rel:zz-st.pos,side:-1,idx:idx});items.push({k:'p',rel:zz-st.pos,side:1,idx:idx});
  }
  items.sort(function(a,b){return b.rel-a.rel;});
  for(var n=0;n<items.length;n++){
    var it=items[n];if(it.rel<-2.5)continue;
    var t=1/(1+it.rel*K);if(t>1.25)continue;
    if(it.k==='p')pole(t,it.side,it.idx);
    else if(it.k==='o')coin(t,it.o.x,it.o.z);
    else {var w=rw(t);car(cxAt(t)+it.o.x*w,HY+t*RH,w*0.36,it.o.col,false);}
  }
  var sp=st.speed*(st.nit?1.5:1);
  if(st.nit&&st.alive){
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;
    for(var s=0;s<16;s++){var a=Math.random()*6.283,r1=50+Math.random()*110,r2=r1+30+Math.random()*60;ctx.beginPath();ctx.moveTo(W/2+Math.cos(a)*r1,HY+Math.sin(a)*r1*0.8+60);ctx.lineTo(W/2+Math.cos(a)*r2,HY+Math.sin(a)*r2*0.8+60);ctx.stroke();}
  }
  if(st.alive&&st.run){
    ctx.save();ctx.translate(W/2,HY+TP*RH);ctx.rotate((LN[st.lane]-st.px)*0.1);
    car(0,0,62,['#22d3ee','#0e7490'],st.nit);
    ctx.restore();
  }
  ctx.globalCompositeOperation='lighter';
  for(var p=0;p<st.parts.length;p++){var q=st.parts[p];ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r*q.l+.5,0,6.283);ctx.fill();}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.restore();
  var vg=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(st.flash>0){ctx.fillStyle='rgba(255,255,255,'+(st.flash*0.6)+')';ctx.fillRect(0,0,W,H);}
  // HUD
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 22px Arial';
  ctx.shadowColor='#ff2d95';ctx.shadowBlur=8;
  ctx.fillText(String(Math.round(sp*3.2)),12,28);
  ctx.font='bold 10px Arial';ctx.fillText('كم/س',12,40);
  ctx.shadowBlur=0;
  ctx.fillStyle='rgba(0,0,0,.45)';rr(W-108,12,96,10,5);ctx.fill();
  var ng=ctx.createLinearGradient(W-108,0,W-12,0);ng.addColorStop(0,'#22d3ee');ng.addColorStop(1,'#ff2d95');
  ctx.fillStyle=ng;rr(W-108,12,Math.max(2,96*st.nitE/100),10,5);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='bold 10px Arial';ctx.textAlign='right';ctx.fillText('⚡ نيترو',W-12,36);
  ctx.textAlign='left';
  if(!st.run||!st.alive){
    ctx.fillStyle='rgba(6,2,16,.72)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#ff2d95';ctx.shadowBlur=16;
    ctx.font='bold 30px Arial';ctx.fillText(st.run?'تحطمت! 💥':'NEON RACER 3D',W/2,H/2-24);
    ctx.shadowBlur=0;ctx.font='16px Arial';ctx.fillStyle='#d6c9f5';
    if(st.run){ctx.fillText('النقاط: '+Math.floor(st.score)+'  •  🪙 '+st.got,W/2,H/2+10);}
    ctx.fillStyle='#9fb4be';ctx.font='14px Arial';ctx.fillText('اضغط ابدأ',W/2,H/2+(st.run?38:10));
    ctx.textAlign='left';
  }
}
function loop(t){
  requestAnimationFrame(loop);
  var dt=Math.min(0.05,(t-last)/1000);if(!(dt>0))dt=0.016;last=t;T+=dt;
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
        submessages:[{messageType:2,messageText:BRAND+' • Neon Racer 3D'}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-racer3d',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • Racer غير متاح حالياً');}
};
handler.command = ['سباق', 'racer', 'race3d', 'ريسر'];
handler.usage = ['سباق'];
handler.category = "games";
handler.help = ['سباق'];
handler.tags = ['games'];
export default handler;