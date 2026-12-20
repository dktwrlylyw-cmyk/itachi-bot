/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Jump King
 */
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{background:#070d12;color:#eef2f7;padding:6px}
#app{max-width:380px;margin:0 auto;background:linear-gradient(180deg,#1b1a2e,#0e0d1c);border:1px solid #3d3a66;border-radius:16px;padding:10px;box-shadow:0 0 24px rgba(251,191,36,.16)}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 17px Arial;text-align:center;margin:4px 0 8px;color:#fff;text-shadow:0 0 10px #fbbf24}
.info{display:flex;justify-content:space-between;font-size:12px;color:#a9a6cc;margin-bottom:6px}
canvas{width:100%;aspect-ratio:320/420;display:block;border-radius:12px;border:2px solid #4a4680;background:#050a0f;touch-action:none}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px}
.k{padding:15px 0;background:linear-gradient(180deg,#38365e,#23213f);border:1px solid #585490;border-bottom:3px solid #0c0b1c;border-radius:13px;color:#fff;font-size:20px;font-weight:bold}
.k:active{transform:translateY(2px);border-bottom-width:1px;background:linear-gradient(180deg,#00c79c,#00a884);color:#04130f}
.jump{grid-column:1 / 4;font-size:18px;padding:17px 0;background:linear-gradient(180deg,#fbbf24,#d97706);border-color:#fde68a;color:#2a1500}
.jump:active{background:linear-gradient(180deg,#fff2a8,#fbbf24)}
.btn{width:100%;margin-top:10px;padding:12px;background:linear-gradient(180deg,#14d3a6,#00a884);border:none;border-radius:12px;font-weight:bold;color:#06231b;font-size:15px}
.btn:active{transform:scale(.98)}
.status{text-align:center;font-size:12px;color:#a9a6cc;margin-top:8px;line-height:1.6}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">ملك القفز 👑</div>
<div class="info"><span id="hgt">ارتفاع: 0م</span><span id="fall">سقطات: 0</span><span id="tm">⏱ 00:00</span><span id="best">أعلى: 0م</span></div>
<canvas id="cv" width="320" height="420"></canvas>
<div class="g3">
<button class="k" id="bl">◀</button><button class="k" id="bu">⬆ عمودي</button><button class="k" id="br">▶</button>
<button class="k jump" id="bj">🦘 اقفز بالاتجاه</button>
</div>
<div class="status">◀ ▶ خطوة وتحديد الاتجاه • شريط القوة يتحرك لحاله، اضغط اقفز في اللحظة المناسبة<br>وصّل لقمة البرج وخذ التاج 👑</div>
<button class="btn" id="start">ابدأ / إعادة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var W=320,SH=420,SC=9,WH=SC*SH,GY=WH-28;
var G=0.45,MAXF=17,P,plats=[],crown,cam=WH-SH,T=0,acc=0,last=0;
var started=false,won=false,steps=0,runT=false,falls=0,mm=0,md=1,shake=0,maxH=0,best=0,bestTime=0,parts=[],stars=[];
try{best=parseInt(localStorage.getItem('itachi_jk_best')||'0',10)||0;}catch(e){}
function $(i){return document.getElementById(i);}
var seed=1337;
function rnd(){seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}
for(var si=0;si<70;si++)stars.push({x:Math.random()*W,y:Math.random()*SH,s:Math.random()*1.5+.4,p:Math.random()*6});
function build(){
  seed=1337;
  plats=[{x:8,y:GY,w:W-16,h:28,t:0,fin:false}];
  var cx=W/2,pw=0,y=GY,n=0;
  function place(w,py,ice,fin){
    var dir=rnd()<0.5?-1:1;
    for(var tr=0;tr<2;tr++){
      var maxOff=dir>0?(W-14-w/2-cx):(cx-(14+w/2));
      var room=maxOff-(w+pw)/2;
      if(room>=38){
        var gap=38+rnd()*Math.min(30,room-38);
        var nx=cx+dir*((w+pw)/2+gap);
        plats.push({x:Math.round(nx-w/2),y:Math.round(py),w:Math.round(w),h:16,t:ice?1:0,fin:!!fin});
        cx=nx;pw=w;return true;
      }
      dir=-dir;
    }
    return false;
  }
  while(true){
    var dy=62+rnd()*24;y-=dy;
    if(y<150)break;
    n++;
    var wide=(n%7===0);
    var w=wide?92:(38+rnd()*26);
    var ice=(!wide&&y<GY-1200&&rnd()<0.35);
    if(!place(w,y,ice,false)){if(!place(38,y,ice,false))place(38,y,false,false);}
  }
  var fp=false;
  if(!place(84,y,false,true))if(!place(60,y,false,true))place(38,y,false,true);
  var fl=plats[plats.length-1];
  crown={x:fl.x+fl.w/2-8,y:fl.y-24,w:16,h:16};
}
function reset(){
  build();
  P={x:W/2-8,y:GY-28,w:16,h:28,vx:0,vy:0,on:true,sup:plats[0],face:1,walk:0,stun:0,gy:GY-28};
  cam=WH-SH;started=true;won=false;steps=0;runT=false;falls=0;mm=0;md=1;shake=0;maxH=0;parts=[];
  info();
}
function info(){
  var h=Math.max(0,Math.round((GY-(P.y+P.h))/10));
  if(h>maxH)maxH=h;
  if(maxH>best){best=maxH;try{localStorage.setItem('itachi_jk_best',String(best));}catch(e){}}
  var s=Math.floor(steps/60),mn=Math.floor(s/60),sc=s%60;
  $('hgt').textContent='ارتفاع: '+h+'م';
  $('fall').textContent='سقطات: '+falls;
  $('tm').textContent='⏱ '+(mn<10?'0':'')+mn+':'+(sc<10?'0':'')+sc;
  $('best').textContent='أعلى: '+best+'م';
}
function ov(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function dust(x,y,n,c,sp){for(var i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*10,y:y,vx:(Math.random()-.5)*sp,vy:-Math.random()*sp*0.6,l:1,d:0.5+Math.random()*0.4,c:c,r:1.5+Math.random()*2});}
function moveX(dx){
  if(dx===0)return false;
  P.x+=dx;var hit=false;
  if(P.x<8){P.x=8;hit=true;}else if(P.x>W-8-P.w){P.x=W-8-P.w;hit=true;}
  for(var i=0;i<plats.length;i++){var q=plats[i];if(ov(P,q)){if(dx>0)P.x=q.x-P.w;else P.x=q.x+q.w;hit=true;}}
  if(hit){
    if(!P.on){
      if(Math.abs(P.vx)>1){dust(P.x+(dx>0?P.w:0),P.y+10,5,'#cfd8e6',2.5);shake=Math.max(shake,2);}
      P.vx=-P.vx*0.55;
    } else {P.vx=0;P.walk=0;}
  }
  return hit;
}
function landed(impact,q){
  P.on=true;P.sup=q;P.vy=0;
  if(q.t!==1)P.vx=0;
  if(impact>13){P.stun=42;shake=Math.max(shake,8);dust(P.x+P.w/2,P.y+P.h,16,'#e2e8f0',4);}
  else if(impact>8){dust(P.x+P.w/2,P.y+P.h,7,'#e2e8f0',3);shake=Math.max(shake,2);}
  else dust(P.x+P.w/2,P.y+P.h,3,'#e2e8f0',2);
  if(P.y>P.gy+60)falls++;
  P.gy=P.y;
  mm=0;md=1;
  info();
}
function moveY(dy){
  P.y+=dy;var lq=null;
  for(var i=0;i<plats.length;i++){
    var q=plats[i];
    if(ov(P,q)){
      if(dy>0){P.y=q.y-P.h;lq=q;}
      else if(dy<0){P.y=q.y+q.h;P.vy=1;dust(P.x+P.w/2,P.y,4,'#cfd8e6',2);shake=Math.max(shake,2);}
    }
  }
  return lq;
}
function step(){
  if(runT)steps++;
  var i;
  if(P.stun>0)P.stun--;
  if(!won){
    if(P.on&&P.stun<=0){mm+=md*0.02;if(mm>=1){mm=1;md=-1;}else if(mm<=0){mm=0;md=1;}}
    if(P.on){
      if(P.sup&&P.sup.t===1&&Math.abs(P.vx)>0.04){moveX(P.vx);P.vx*=0.985;if(Math.abs(P.vx)<=0.04)P.vx=0;}
      else if(P.walk!==0&&P.stun<=0){
        var s=Math.min(1.8,Math.abs(P.walk))*(P.walk<0?-1:1);
        moveX(s);P.walk-=s;if(Math.abs(P.walk)<0.01)P.walk=0;
      }
      var probe={x:P.x,y:P.y+1,w:P.w,h:P.h},sup=null;
      for(i=0;i<plats.length;i++)if(ov(probe,plats[i])){sup=plats[i];break;}
      if(!sup){P.on=false;P.walk=0;}else P.sup=sup;
    } else {
      P.vy+=G;if(P.vy>MAXF)P.vy=MAXF;
      moveX(P.vx);
      var impact=P.vy,lq=moveY(P.vy);
      if(lq)landed(impact,lq);
    }
    if(ov(P,crown)){
      won=true;shake=10;
      for(var c=0;c<90;c++)parts.push({x:crown.x+8,y:crown.y+8,vx:(Math.random()-.5)*7,vy:-Math.random()*8-1,l:1,d:1.4+Math.random(),c:['#fbbf24','#f472b6','#38bdf8','#a3e635','#fff'][c%5],r:2+Math.random()*2.5,g:1});
      var tsec=Math.floor(steps/60);
      if(!bestTime||tsec<bestTime){bestTime=tsec;}
      info();
    }
  }
  // camera
  var sIdx=Math.floor((WH-(P.y+P.h/2))/SH);if(sIdx<0)sIdx=0;if(sIdx>SC-1)sIdx=SC-1;
  var tg=WH-(sIdx+1)*SH;cam+=(tg-cam)*0.2;
  if(shake>0)shake=Math.max(0,shake-0.5);
  for(var p=parts.length-1;p>=0;p--){var q=parts[p];q.x+=q.vx;q.y+=q.vy;q.vy+=q.g?0.22:0.12;q.vx*=0.97;q.l-=1/60/q.d;if(q.l<=0)parts.splice(p,1);}
  if(steps%15===0)info();
}
function bind(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();f();});}
function go(dir){
  if(!started||won||!P.on||P.stun>0)return;
  P.face=dir;
  if(P.sup&&P.sup.t===1)P.vx=dir*1.7;else P.walk=dir*12;
}
function jump(vert){
  if(!started||won||!P.on||P.stun>0)return;
  P.vy=-(5.4+6.4*mm);
  P.vx=vert?0:P.face*3.3;
  P.on=false;P.walk=0;runT=true;
  dust(P.x+P.w/2,P.y+P.h,5,'#e2e8f0',2.5);
}
bind('bl',function(){go(-1);});bind('br',function(){go(1);});
bind('bu',function(){jump(true);});bind('bj',function(){jump(false);});
bind('start',reset);
document.addEventListener('contextmenu',function(e){e.preventDefault();});
// ---------- drawing ----------
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
var PAL=[[[20,56,42],[58,124,84]],[[30,20,42],[82,56,66]],[[8,10,42],[44,76,140]]];
var PCOL=[['#6b7a8f','#4b586b','#8fa0b8'],['#7a6558','#56443a','#a08a7a'],['#9db4d6','#6f87ab','#d4e4fb']];
function themeW(){
  var mid=(WH-(cam+SH/2))/WH*3;if(mid<0)mid=0;if(mid>2.999)mid=2.999;
  var w=[],s=0,i;
  for(i=0;i<3;i++){w[i]=Math.max(0,1-Math.abs(mid-(i+0.5)));s+=w[i];}
  for(i=0;i<3;i++)w[i]/=s;
  return w;
}
function bgDraw(cy){
  var w=themeW(),i,tr=0,tg=0,tb=0,br=0,bg=0,bb=0;
  for(i=0;i<3;i++){tr+=PAL[i][0][0]*w[i];tg+=PAL[i][0][1]*w[i];tb+=PAL[i][0][2]*w[i];br+=PAL[i][1][0]*w[i];bg+=PAL[i][1][1]*w[i];bb+=PAL[i][1][2]*w[i];}
  var g=ctx.createLinearGradient(0,0,0,SH);
  g.addColorStop(0,'rgb('+(tr|0)+','+(tg|0)+','+(tb|0)+')');g.addColorStop(1,'rgb('+(br|0)+','+(bg|0)+','+(bb|0)+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,SH);
  // theme 0: pines + fireflies
  if(w[0]>0.02){
    ctx.globalAlpha=w[0];
    var px=[14,52,96,138,176,214,252,290,160,70,230];
    for(i=0;i<px.length;i++){
      var py=((i*47+260-cy*0.35)%560+560)%560-70,sz=30+(i*13)%22;
      ctx.fillStyle='rgba(8,34,22,.75)';
      for(var k=0;k<3;k++){ctx.beginPath();ctx.moveTo(px[i],py-sz+k*sz*0.38);ctx.lineTo(px[i]-sz*0.45+k*2,py+k*sz*0.38);ctx.lineTo(px[i]+sz*0.45-k*2,py+k*sz*0.38);ctx.closePath();ctx.fill();}
      ctx.fillRect(px[i]-2,py+sz*0.8,4,sz*0.3);
    }
    ctx.globalCompositeOperation='lighter';
    for(i=0;i<14;i++){
      var fx=(i*53+Math.sin(T*0.8+i)*14)%W,fy=((i*71-cy*0.5)%SH+SH)%SH;
      ctx.fillStyle='rgba(220,255,140,'+(0.35+0.4*Math.sin(T*2+i))+')';ctx.fillRect(fx,fy,2,2);
    }
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }
  // theme 1: castle bricks + glowing windows
  if(w[1]>0.02){
    ctx.globalAlpha=w[1];
    ctx.strokeStyle='rgba(255,255,255,.06)';ctx.lineWidth=1;
    var off=((cy*0.5)%36+36)%36;
    for(var yy=-36;yy<SH+36;yy+=36){
      var ly=yy+off;ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W,ly);ctx.stroke();
      var row=Math.round((yy)/36)%2;
      for(var xx=(row?0:18);xx<W;xx+=36){ctx.beginPath();ctx.moveTo(xx,ly);ctx.lineTo(xx,ly+36);ctx.stroke();}
    }
    for(i=0;i<3;i++){
      var wy=((i*210+120-cy*0.5)%630+630)%630-100;
      for(var wx=0;wx<2;wx++){
        var ax=wx?236:84;
        var wg=ctx.createRadialGradient(ax,wy,2,ax,wy,46);wg.addColorStop(0,'rgba(255,170,70,.55)');wg.addColorStop(1,'rgba(255,170,70,0)');
        ctx.globalCompositeOperation='lighter';ctx.fillStyle=wg;ctx.fillRect(ax-46,wy-46,92,92);ctx.globalCompositeOperation='source-over';
        ctx.fillStyle='rgba(255,190,90,.35)';ctx.fillRect(ax-9,wy-8,18,26);ctx.beginPath();ctx.arc(ax,wy-8,9,Math.PI,0);ctx.fill();
        ctx.fillStyle='rgba(20,10,30,.8)';ctx.fillRect(ax-1,wy-17,2,43);ctx.fillRect(ax-9,wy+2,18,2);
      }
    }
    ctx.globalAlpha=1;
  }
  // theme 2: stars, moon, clouds, aurora
  if(w[2]>0.02){
    ctx.globalAlpha=w[2];
    for(i=0;i<stars.length;i++){var s=stars[i];ctx.globalAlpha=w[2]*(0.4+0.6*Math.abs(Math.sin(T*1.5+s.p)));ctx.fillStyle='#fff';ctx.fillRect(s.x,((s.y-cy*0.15)%SH+SH)%SH,s.s,s.s);}
    ctx.globalAlpha=w[2];
    var mg=ctx.createRadialGradient(248,86,4,248,86,60);mg.addColorStop(0,'rgba(255,250,220,.9)');mg.addColorStop(.3,'rgba(255,250,220,.25)');mg.addColorStop(1,'rgba(255,250,220,0)');
    ctx.fillStyle=mg;ctx.fillRect(180,20,140,140);ctx.fillStyle='#fff8dc';ctx.beginPath();ctx.arc(248,86,19,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(200,190,160,.5)';ctx.beginPath();ctx.arc(242,81,4,0,6.283);ctx.fill();ctx.beginPath();ctx.arc(254,92,3,0,6.283);ctx.fill();
    ctx.globalCompositeOperation='lighter';
    var ag=ctx.createLinearGradient(0,60,0,200);ag.addColorStop(0,'rgba(80,255,180,0)');ag.addColorStop(.5,'rgba(80,255,180,.16)');ag.addColorStop(1,'rgba(160,80,255,0)');
    ctx.fillStyle=ag;ctx.beginPath();ctx.moveTo(0,120);
    for(var ax2=0;ax2<=W;ax2+=16)ctx.lineTo(ax2,110+Math.sin(ax2*0.03+T*0.6)*24);
    ctx.lineTo(W,230);ctx.lineTo(0,230);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='rgba(255,255,255,.22)';
    for(i=0;i<5;i++){
      var cx2=((i*97+T*6-cy*0.1)%(W+120)+W+120)%(W+120)-60,cy2=((i*131-cy*0.6)%560+560)%560-60;
      ctx.beginPath();ctx.ellipse(cx2,cy2,38,10,0,0,6.283);ctx.ellipse(cx2+22,cy2-6,24,9,0,0,6.283);ctx.ellipse(cx2-22,cy2-4,22,8,0,0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
}
function platDraw(q,cy){
  var x=q.x,y=Math.round(q.y-cy);
  if(y>SH+20||y+q.h<-20)return;
  var th=Math.min(2,Math.floor((WH-q.y)/(WH/3)));if(th<0)th=0;
  if(q.t===1){
    var g=ctx.createLinearGradient(0,y,0,y+q.h);g.addColorStop(0,'#e8f9ff');g.addColorStop(1,'#78c0e6');
    ctx.fillStyle=g;rr(x,y,q.w,q.h,4);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;rr(x+.5,y+.5,q.w-1,q.h-1,4);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.55)';
    for(var s=6;s<q.w;s+=16){ctx.beginPath();ctx.moveTo(x+s,y+q.h-3);ctx.lineTo(x+s+6,y+3);ctx.stroke();}
    ctx.fillStyle='rgba(200,240,255,.35)';ctx.fillRect(x+2,y+q.h,q.w-4,3);
    return;
  }
  var c=PCOL[th];
  ctx.fillStyle=c[0];ctx.fillRect(x,y,q.w,q.h);
  ctx.fillStyle=c[1];ctx.fillRect(x,y+q.h-4,q.w,4);
  ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1;
  for(var r=0;r<q.h;r+=8){
    ctx.beginPath();ctx.moveTo(x,y+r+.5);ctx.lineTo(x+q.w,y+r+.5);ctx.stroke();
    var o=((r/8)%2)?6:0;
    for(var v=o+10;v<q.w;v+=18){ctx.beginPath();ctx.moveTo(x+v,y+r);ctx.lineTo(x+v,y+Math.min(q.h,r+8));ctx.stroke();}
  }
  ctx.fillStyle=c[2];ctx.fillRect(x,y,q.w,2);
  if(q.fin){ctx.fillStyle='#fbbf24';ctx.fillRect(x,y,q.w,3);ctx.fillStyle='#fde68a';ctx.fillRect(x,y,q.w,1);}
  else if(th===0){
    ctx.fillStyle='#4ea34a';ctx.fillRect(x,y-3,q.w,5);
    ctx.fillStyle='#7bd35f';for(var m=2;m<q.w;m+=7){ctx.fillRect(x+m,y-5,2,3);}
  }
}
function king(){
  var x=P.x+P.w/2,y=P.y+P.h,sy=1,sx=1;
  if(P.on&&P.stun<=0&&!won){sy=1-0.16*mm;sx=1+0.1*mm;}
  if(P.stun>0){sy=0.72;sx=1.2;}
  if(!P.on){var vs=Math.min(0.18,Math.abs(P.vy)*0.012);sy=1+vs;sx=1-vs*0.6;}
  ctx.save();ctx.translate(Math.round(x),Math.round(y-cam));ctx.scale(P.face*sx,sy);
  // cape
  var tipx=-11-(P.on?0:Math.min(5,Math.abs(P.vx)*1.4)),tipy=-3+(P.on?0:Math.max(-12,Math.min(8,P.vy*0.9)));
  ctx.fillStyle='#c81e3c';ctx.beginPath();ctx.moveTo(-6,-18);ctx.lineTo(tipx,tipy);ctx.lineTo(-4,-5);ctx.lineTo(-2,-8);ctx.closePath();ctx.fill();
  ctx.fillStyle='#8f1230';ctx.beginPath();ctx.moveTo(-6,-18);ctx.lineTo(tipx*0.8,tipy-4);ctx.lineTo(-7,-12);ctx.closePath();ctx.fill();
  // boots / legs
  ctx.fillStyle='#3a2414';ctx.fillRect(-6,-4,5,4);ctx.fillRect(1,-4,5,4);
  ctx.fillStyle='#2b3a6b';ctx.fillRect(-5,-8,4,4);ctx.fillRect(1,-8,4,4);
  // tunic
  var tg=ctx.createLinearGradient(0,-18,0,-8);tg.addColorStop(0,'#3b82f6');tg.addColorStop(1,'#1d4ed8');
  ctx.fillStyle=tg;ctx.fillRect(-7,-18,14,10);
  ctx.fillStyle='#fbbf24';ctx.fillRect(-7,-12,14,2);ctx.fillRect(-1,-12,3,2);
  ctx.fillStyle='#f0c8a0';ctx.fillRect(7,-16,2,4);
  // head
  ctx.fillStyle='#f0c8a0';ctx.fillRect(-5,-26,10,9);
  ctx.fillStyle='#e8ecf2';ctx.fillRect(-5,-20,10,4);ctx.fillRect(-6,-22,2,5);
  ctx.fillStyle='#111';ctx.fillRect(1,-24,2,2);
  // crown
  ctx.fillStyle='#fbbf24';ctx.fillRect(-5,-29,10,3);
  ctx.fillRect(-5,-32,2,3);ctx.fillRect(-1,-33,2,4);ctx.fillRect(3,-32,2,3);
  ctx.fillStyle='#ef4444';ctx.fillRect(-1,-28,2,1);
  ctx.restore();
}
function draw(){
  var cy=Math.round(cam);
  ctx.save();
  if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  bgDraw(cy);
  // torches
  ctx.globalCompositeOperation='source-over';
  for(var s=0;s<SC;s++){
    var ty=WH-(s+1)*SH+120-cy;if(ty<-40||ty>SH+40)continue;
    for(var sd=0;sd<2;sd++){
      var tx=sd?W-8:8,dir=sd?-1:1;
      ctx.fillStyle='#4a3a2a';ctx.fillRect(tx+(sd?-8:0),ty,8,3);ctx.fillRect(tx+(sd?-6:1),ty+2,5,10);
      var fl=Math.sin(T*9+s*3+sd)*2;
      ctx.fillStyle='#f97316';ctx.beginPath();ctx.ellipse(tx+dir*5,ty-3,4,7+fl,0,0,6.283);ctx.fill();
      ctx.fillStyle='#fde047';ctx.beginPath();ctx.ellipse(tx+dir*5,ty-2,2,4+fl*0.5,0,0,6.283);ctx.fill();
      ctx.globalCompositeOperation='lighter';
      var gl=ctx.createRadialGradient(tx+dir*5,ty-3,0,tx+dir*5,ty-3,50);gl.addColorStop(0,'rgba(255,150,50,.45)');gl.addColorStop(1,'rgba(255,150,50,0)');
      ctx.fillStyle=gl;ctx.fillRect(tx+dir*5-50,ty-53,100,100);
      ctx.globalCompositeOperation='source-over';
    }
  }
  for(var i=0;i<plats.length;i++)platDraw(plats[i],cy);
  // crown
  var cyy=crown.y-cy+Math.sin(T*3)*3;
  if(cyy>-40&&cyy<SH+40){
    ctx.globalCompositeOperation='lighter';
    var cg=ctx.createRadialGradient(crown.x+8,cyy+8,0,crown.x+8,cyy+8,38);cg.addColorStop(0,'rgba(255,220,80,.65)');cg.addColorStop(1,'rgba(255,220,80,0)');
    ctx.fillStyle=cg;ctx.fillRect(crown.x-30,cyy-30,76,76);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#fbbf24';ctx.fillRect(crown.x,cyy+6,16,9);
    ctx.beginPath();ctx.moveTo(crown.x,cyy+6);ctx.lineTo(crown.x,cyy);ctx.lineTo(crown.x+4,cyy+4);ctx.lineTo(crown.x+8,cyy-2);ctx.lineTo(crown.x+12,cyy+4);ctx.lineTo(crown.x+16,cyy);ctx.lineTo(crown.x+16,cyy+6);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ef4444';ctx.fillRect(crown.x+7,cyy+8,2,3);ctx.fillStyle='#38bdf8';ctx.fillRect(crown.x+2,cyy+9,2,2);ctx.fillRect(crown.x+12,cyy+9,2,2);
    ctx.fillStyle='#fff';var tw=Math.abs(Math.sin(T*5));ctx.globalAlpha=tw;ctx.fillRect(crown.x+14,cyy-4,2,2);ctx.fillRect(crown.x-2,cyy+2,2,2);ctx.globalAlpha=1;
  }
  king();
  for(var p=0;p<parts.length;p++){var q=parts[p];ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.fillRect(q.x-q.r/2,q.y-cy-q.r/2,q.r,q.r);}
  ctx.globalAlpha=1;
  // walls
  for(var sd2=0;sd2<2;sd2++){
    var wx=sd2?W-8:0;
    var wg=ctx.createLinearGradient(wx,0,wx+8,0);wg.addColorStop(0,sd2?'#2a2f3a':'#1b1f28');wg.addColorStop(1,sd2?'#1b1f28':'#2a2f3a');
    ctx.fillStyle=wg;ctx.fillRect(wx,0,8,SH);
    ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1;
    var off=((-cy)%14+14)%14;
    for(var yy=off-14;yy<SH;yy+=14){ctx.beginPath();ctx.moveTo(wx,yy+.5);ctx.lineTo(wx+8,yy+.5);ctx.stroke();}
  }
  // progress bar
  var prog=Math.max(0,Math.min(1,(GY-(P.y+P.h))/(GY-crown.y)));
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(W-6,20,3,SH-70);
  ctx.fillStyle='#fbbf24';ctx.fillRect(W-7,20+(SH-70)*(1-prog)-3,5,6);
  ctx.restore();
  // power meter
  if(started&&!won&&P.on&&P.stun<=0){
    ctx.fillStyle='rgba(0,0,0,.55)';rr(18,SH-26,W-36,12,6);ctx.fill();
    var mg=ctx.createLinearGradient(18,0,W-18,0);mg.addColorStop(0,'#22d3ee');mg.addColorStop(.55,'#fbbf24');mg.addColorStop(1,'#ef4444');
    ctx.fillStyle=mg;rr(20,SH-24,Math.max(4,(W-40)*mm),8,4);ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(20+(W-40)*mm-1,SH-29,3,18);
    ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle='#e8e6ff';ctx.fillText('القوة',W/2,SH-32);
    var ax=Math.round(P.x+P.w/2),ay=Math.round(P.y-cy)-40;
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath();ctx.moveTo(ax+P.face*14,ay);ctx.lineTo(ax+P.face*6,ay-5);ctx.lineTo(ax+P.face*6,ay+5);ctx.closePath();ctx.fill();
    ctx.textAlign='left';
  }
  if(!started||won){
    ctx.fillStyle='rgba(6,4,18,.74)';ctx.fillRect(0,0,W,SH);
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#fbbf24';ctx.shadowBlur=16;
    ctx.font='bold 30px Arial';ctx.fillText(won?'وصلت للتاج! 👑':'ملك القفز',W/2,SH/2-34);
    ctx.shadowBlur=0;ctx.font='16px Arial';ctx.fillStyle='#d6d0f5';
    if(won){
      var sec=Math.floor(steps/60);
      ctx.fillText('الوقت: '+Math.floor(sec/60)+' د '+(sec%60)+' ث',W/2,SH/2);
      ctx.fillText('السقطات: '+falls,W/2,SH/2+26);
      ctx.fillStyle='#9fb4be';ctx.font='14px Arial';ctx.fillText('اضغط ابدأ للعب من جديد',W/2,SH/2+58);
    } else {
      ctx.fillText('تسلّق البرج وخذ التاج',W/2,SH/2);
      ctx.fillStyle='#9fb4be';ctx.font='14px Arial';ctx.fillText('اضغط ابدأ',W/2,SH/2+30);
    }
    ctx.textAlign='left';
  }
}
function loop(t){
  requestAnimationFrame(loop);
  var dt=Math.min(0.1,(t-last)/1000);if(!(dt>0))dt=0.016;last=t;T+=dt;
  acc+=dt;var n=0;
  while(acc>=1/60&&n<5){step();acc-=1/60;n++;}
  if(n>=5)acc=0;
  draw();
}
build();
P={x:W/2-8,y:GY-28,w:16,h:28,vx:0,vy:0,on:true,sup:plats[0],face:1,walk:0,stun:0,gy:GY-28};
info();
requestAnimationFrame(loop);
})();
</script></body></html>`;
const handler = async (m,{conn})=>{
  try{
    await conn.relayMessage(m.chat,{
      messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},
      botForwardedMessage:{message:{richResponseMessage:{
        messageType:1,
        submessages:[{messageType:2,messageText:BRAND+' • Jump King'}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-jumpking',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • Jump King غير متاح حالياً');}
};
handler.command = ['ملك', 'jumpking', 'قفز', 'ملك_القفز'];
handler.usage = ['ملك'];
handler.category = "games";
handler.help = ['ملك'];
handler.tags = ['games'];
export default handler;