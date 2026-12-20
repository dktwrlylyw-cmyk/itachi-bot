/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Super Adventure (Mario-style)
 */
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{background:#070d12;color:#eef2f7;padding:6px}
#app{max-width:420px;margin:0 auto;background:linear-gradient(180deg,#1a2a3a,#0d1722);border:1px solid #2f4c66;border-radius:16px;padding:10px;box-shadow:0 0 24px rgba(255,140,40,.16)}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 17px Arial;text-align:center;margin:4px 0 8px;color:#fff;text-shadow:0 0 10px #ff8a1e}
canvas{width:100%;aspect-ratio:320/260;display:block;border-radius:10px;border:2px solid #3a5a78;background:#5fb7ff;touch-action:none;image-rendering:pixelated}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px}
.k{padding:16px 0;background:linear-gradient(180deg,#3a5068,#243546);border:1px solid #58728c;border-bottom:3px solid #0b1520;border-radius:13px;color:#fff;font-size:21px;font-weight:bold}
.k:active{transform:translateY(2px);border-bottom-width:1px;background:linear-gradient(180deg,#00c79c,#00a884);color:#04130f}
.k.on{background:linear-gradient(180deg,#00c79c,#00a884);color:#04130f}
.jump{grid-column:1 / 3;font-size:18px;background:linear-gradient(180deg,#ffb347,#e07a10);border-color:#ffd8a0;color:#2a1500}
.jump:active{background:linear-gradient(180deg,#fff0b0,#ffb347)}
.btn{width:100%;margin-top:10px;padding:12px;background:linear-gradient(180deg,#14d3a6,#00a884);border:none;border-radius:12px;font-weight:bold;color:#06231b;font-size:15px}
.btn:active{transform:scale(.98)}
.status{text-align:center;font-size:12px;color:#9fb4c8;margin-top:8px;line-height:1.6}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">سوبر مغامر 🍄</div>
<canvas id="cv" width="320" height="260"></canvas>
<div class="g3">
<button class="k" id="bl">◀</button><button class="k" id="bn">⏹</button><button class="k" id="br">▶</button>
<button class="k jump" id="bj">🦘 قفز</button><button class="k" id="bm">🔊</button>
</div>
<div class="status">◀ ▶ يشغّلوا الركض وتضل ماشي • ⏹ توقف • 🦘 قفز (اضغط مرتين بسرعة للقفزة المتتالية)<br>اقفز على الأعداء، اكسر الصناديق، واوصل للعلم 🚩</div>
<button class="btn" id="start">ابدأ / إعادة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var W=320,H=260,T=20,ROWS=13,GR=11,G=0.38,SP=1.9;
var m,N,ents,coins,plants,items,bumps,parts,mush,pole;
var P,run=0,jumpReq=0,st='title',lv=0,score=0,lives=3,coinN=0,timeLeft=300,tk=0,camX=0,clearT=0,deadT=0,best=0,acc=0,last=0,TT=0,fwT=0;
try{best=parseInt(localStorage.getItem('itachi_mario_best')||'0',10)||0;}catch(e){}
function $(i){return document.getElementById(i);}
var seed=1;
function rnd(){seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}
// ---------------- AUDIO ----------------
var AC=null,master=null,muted=false,musicOn=false,nextT=0,mi=0,schedId=null;
function initAudio(){
  if(!AC){
    try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=0.2;master.connect(AC.destination);}catch(e){AC=null;}
  }
  if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}
}
function tone(f,d,type,v,f2,when){
  if(!AC||muted)return;
  try{
    var t=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
    o.type=type||'square';o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(v||0.4,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+d+0.03);
  }catch(e){}
}
function noise(d,v){
  if(!AC||muted)return;
  try{
    var n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);
    for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
    var s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v||0.4;s.connect(g);g.connect(master);s.start();
  }catch(e){}
}
function arp(notes,dt,type,v){if(!AC)return;var t=AC.currentTime;for(var i=0;i<notes.length;i++)tone(notes[i],dt*1.6,type||'square',v||0.3,null,t+i*dt);}
function sJump(){tone(300,0.17,'square',0.28,820);}
function sCoin(){if(!AC)return;tone(988,0.07,'square',0.25);tone(1319,0.28,'square',0.25,null,AC.currentTime+0.07);}
function sStomp(){tone(260,0.13,'square',0.35,70);}
function sBump(){tone(120,0.09,'triangle',0.6,70);}
function sBreak(){noise(0.28,0.55);}
function sPower(){arp([392,523,659,784,1047,1319],0.06,'square',0.26);}
function sHurt(){tone(700,0.35,'square',0.3,120);}
function sDie(){if(!AC)return;arp([523,494,466,440],0.12,'square',0.3);tone(330,0.7,'triangle',0.5,50,AC.currentTime+0.5);}
function sWin(){arp([523,659,784,1047,784,1047,1319,1568],0.1,'square',0.28);}
function s1up(){arp([659,784,1319,1047,1175,1568],0.08,'square',0.26);}
var LEAD=[76,0,79,0,81,79,76,72,74,0,77,0,79,77,74,71,72,76,79,84,83,81,79,76,74,77,81,79,77,74,72,0];
var BASS=[48,0,48,0,43,0,43,0,45,0,45,0,41,0,43,0,48,0,48,0,43,0,43,0,45,0,41,0,43,0,43,0];
function mf(n){return 440*Math.pow(2,(n-69)/12);}
function sched(){
  if(!AC||!musicOn){return;}
  var dur=(60/(150+lv*18))/2;
  while(nextT<AC.currentTime+0.25){
    var l=LEAD[mi],b=BASS[mi];
    if(!muted){
      if(l)tone(mf(l),dur*0.9,'square',0.13,null,nextT);
      if(b)tone(mf(b),dur*1.8,'triangle',0.38,null,nextT);
      if(mi%4===2)tone(mf(84),0.03,'square',0.04,null,nextT);
    }
    nextT+=dur;mi=(mi+1)%32;
  }
}
function musicStart(){
  if(!AC)return;
  musicOn=true;mi=0;nextT=AC.currentTime+0.08;
  if(!schedId)schedId=setInterval(sched,60);
}
function musicStop(){musicOn=false;}
// ---------------- LEVEL ----------------
function tl(x,y){if(x<0)return 5;if(x>=N||y<0||y>=ROWS)return 0;return m[x*ROWS+y];}
function sol(id){return id>=1;}
function set(x,y,v){if(x>=0&&x<N&&y>=0&&y<ROWS)m[x*ROWS+y]=v;}
function buildLevel(L){
  seed=[2024,7117,9090][L];
  N=150+L*30;
  m=new Uint8Array(N*ROWS);ents=[];coins=[];plants=[];items={};bumps=[];parts=[];mush=[];
  var gnd=[],i,x=14;
  for(i=0;i<N;i++)gnd[i]=true;
  function blk(bx,by,v,it){set(bx,by,v);if(it)items[bx+','+by]=it;}
  function enemy(tx){if(tx<N-24&&gnd[tx])ents.push({x:tx*T+3,y:GR*T-14,w:14,h:14,vx:-0.45-L*0.1,vy:0,dead:0,act:false,fl:0});}
  blk(6,8,2);blk(7,8,3,'c');blk(8,8,3,'m');blk(9,8,3,'c');blk(10,8,2);
  while(x<N-26){
    var r=rnd();
    if(r<0.2){gnd[x]=false;gnd[x+1]=false;x+=2+4;}
    else if(r<0.4){
      var h=2+(rnd()<0.4?1:0);
      for(var ph=0;ph<h;ph++){set(x,GR-1-ph,6);set(x+1,GR-1-ph,6);}
      if(rnd()<0.35+0.2*L)plants.push({tx:x,ty:GR-h,ph:Math.floor(rnd()*180)});
      x+=2+4;
    }
    else if(r<0.62){
      var len=3+Math.floor(rnd()*3);
      for(i=0;i<len;i++){
        var q=((i===1&&rnd()<0.6)||(i===len-2&&rnd()<0.3));
        blk(x+i,8,q?3:2,q?(rnd()<0.3?'m':'c'):null);
        if(rnd()<0.7)coins.push({x:(x+i)*T+10,y:7*T+4,got:false});
      }
      if(rnd()<0.4&&len>=4){for(i=1;i<len-1;i++){blk(x+i,5,2);if(rnd()<0.6)coins.push({x:(x+i)*T+10,y:4*T+4,got:false});}}
      if(rnd()<0.6)enemy(x+len+1);
      x+=len+4;
    }
    else if(r<0.74){
      var n=3+(rnd()<0.4?1:0);
      for(i=0;i<2*n-1;i++){var hh=n-Math.abs(i-(n-1));for(var j=0;j<hh;j++)set(x+i,GR-1-j,5);}
      x+=2*n+3;
    }
    else if(r<0.9){
      var cnt=1+L+Math.floor(rnd()*2);
      for(var k=0;k<cnt;k++)enemy(x+k*3);
      x+=cnt*3+3;
    }
    else{
      for(i=0;i<5;i++)coins.push({x:(x+i)*T+10,y:(8-Math.sin(i/4*Math.PI)*2.5)*T,got:false});
      x+=7;
    }
  }
  for(i=0;i<N;i++)if(gnd[i]){set(i,11,1);set(i,12,1);}
  var x0=N-20;
  for(i=0;i<8;i++)for(var jj=0;jj<=i;jj++)set(x0+i,GR-1-jj,5);
  set(N-9,10,5);
  pole={x:(N-9)*T+8,y:2*T,w:4,h:8*T};
}
function startLevel(){
  buildLevel(lv);
  P={x:40,y:GR*T-16,w:12,h:16,vx:0,vy:0,py:GR*T-16,on:true,face:1,big:false,inv:0,an:0,coy:0};
  run=0;jumpReq=0;camX=0;timeLeft=300;tk=0;st='play';clearT=0;deadT=0;
  musicStart();
}
function newGame(){lv=0;score=0;lives=3;coinN=0;startLevel();}
// ---------------- BODIES ----------------
function mvX(o){
  o.x+=o.vx;var hit=false,x0=Math.floor(o.x/T),x1=Math.floor((o.x+o.w-0.01)/T),y0=Math.floor(o.y/T),y1=Math.floor((o.y+o.h-0.01)/T);
  for(var ty=y0;ty<=y1;ty++)for(var tx=x0;tx<=x1;tx++){
    if(sol(tl(tx,ty))){
      if(o.vx>0)o.x=tx*T-o.w;else if(o.vx<0)o.x=(tx+1)*T;
      hit=true;x0=Math.floor(o.x/T);x1=Math.floor((o.x+o.w-0.01)/T);
    }
  }
  return hit;
}
function mvY(o){
  o.y+=o.vy;var land=false,head=null,x0=Math.floor(o.x/T),x1=Math.floor((o.x+o.w-0.01)/T),y0=Math.floor(o.y/T),y1=Math.floor((o.y+o.h-0.01)/T);
  for(var ty=y0;ty<=y1;ty++)for(var tx=x0;tx<=x1;tx++){
    if(sol(tl(tx,ty))){
      if(o.vy>0){o.y=ty*T-o.h;land=true;}
      else if(o.vy<0){
        o.y=(ty+1)*T;
        var best=null,bd=1e9,cx=o.x+o.w/2;
        for(var bx=x0;bx<=x1;bx++)if(sol(tl(bx,ty))){var d=Math.abs(bx*T+T/2-cx);if(d<bd){bd=d;best=bx;}}
        head={tx:best,ty:ty};
      }
    }
  }
  if(land||head)o.vy=head?0.6:0;
  return {land:land,head:head};
}
function pop(x,y,n,c,sp,g){for(var i=0;i<n;i++)parts.push({x:x,y:y,vx:(Math.random()-.5)*sp,vy:-Math.random()*sp,l:1,d:0.5+Math.random()*0.6,c:c,r:2+Math.random()*2,g:g!==undefined?g:0.25});}
function addScore(n){score+=n;if(score>best){best=score;try{localStorage.setItem('itachi_mario_best',String(best));}catch(e){}}}
function giveCoin(){coinN++;addScore(200);if(coinN>=100){coinN=0;lives++;s1up();}else sCoin();}
function grow(){if(P.big)return;P.big=true;P.y-=14;P.h=30;P.w=14;P.inv=30;}
function shrink(){P.big=false;P.y+=14;P.h=16;P.w=12;}
function hitBlock(tx,ty){
  var id=tl(tx,ty);
  if(id===3){
    set(tx,ty,4);bumps.push({tx:tx,ty:ty,t:0});
    var it=items[tx+','+ty];
    if(it==='m'&&!P.big){mush.push({x:tx*T+3,y:ty*T+6,w:14,h:14,vx:1.1,vy:0,rise:20});sBump();}
    else{giveCoin();parts.push({k:'coin',x:tx*T+10,y:ty*T-4,vx:0,vy:-6,l:1,d:0.6,g:0.5});}
    killAbove(tx,ty);
  } else if(id===2){
    if(P.big){set(tx,ty,0);addScore(50);sBreak();for(var i=0;i<4;i++)parts.push({k:'brick',x:tx*T+(i%2)*10+3,y:ty*T+Math.floor(i/2)*10+3,vx:(i%2?1:-1)*(1+Math.random()*1.5),vy:-4-Math.random()*3,l:1,d:1.1,g:0.4});}
    else{bumps.push({tx:tx,ty:ty,t:0});sBump();}
    killAbove(tx,ty);
  } else sBump();
}
function killAbove(tx,ty){
  for(var i=0;i<ents.length;i++){var e=ents[i];if(e.dead)continue;if(e.x+e.w>tx*T&&e.x<tx*T+T&&Math.abs(e.y+e.h-ty*T)<5){e.dead=2;e.vy=-4;e.vx=P.face*1.2;addScore(100);}}
}
function hurt(){
  if(P.inv>0||st!=='play')return;
  if(P.big){shrink();P.inv=100;sHurt();}
  else die();
}
function die(){
  if(st!=='play')return;
  st='dead';deadT=0;P.vy=-7;P.vx=0;lives--;musicStop();sDie();
}
// ---------------- UPDATE ----------------
function step(){
  tk++;
  var i;
  if(st==='play'){
    if(tk%60===0){timeLeft--;if(timeLeft<=0){timeLeft=0;die();}}
    var a=P.on?0.28:0.16,tg=run*SP;
    if(P.vx<tg)P.vx=Math.min(tg,P.vx+a);else if(P.vx>tg)P.vx=Math.max(tg,P.vx-a);
    if(run!==0)P.face=run;
    if(P.on)P.coy=6;else if(P.coy>0)P.coy--;
    if(jumpReq>0){
      jumpReq--;
      if(P.on||P.coy>0){P.vy=-7.6;P.on=false;P.coy=0;jumpReq=0;sJump();}
    }
    P.vy+=G;if(P.vy>8)P.vy=8;
    P.py=P.y;
    if(mvX(P))P.vx=0;
    if(P.x<camX){P.x=camX;if(P.vx<0)P.vx=0;}
    var r=mvY(P);
    P.on=r.land;
    if(r.head)hitBlock(r.head.tx,r.head.ty);
    P.an+=Math.abs(P.vx)*0.12;
    if(P.inv>0)P.inv--;
    if(P.y>ROWS*T+30)die();
    // coins
    for(i=0;i<coins.length;i++){var c=coins[i];if(!c.got&&Math.abs(c.x-(P.x+P.w/2))<12&&Math.abs(c.y-(P.y+P.h/2))<P.h/2+8){c.got=true;giveCoin();}}
    // mushrooms
    for(i=mush.length-1;i>=0;i--){
      var ms=mush[i];
      if(ms.rise>0){ms.rise--;ms.y-=1;}
      else{
        ms.vy+=G;if(ms.vy>7)ms.vy=7;
        if(mvX(ms))ms.vx=-ms.vx;
        mvY(ms);
        if(ms.y>ROWS*T+30){mush.splice(i,1);continue;}
      }
      if(ms.x<P.x+P.w&&ms.x+ms.w>P.x&&ms.y<P.y+P.h&&ms.y+ms.h>P.y){
        mush.splice(i,1);
        if(!P.big){grow();sPower();addScore(1000);}else{addScore(1000);s1up();}
      }
    }
    // enemies
    for(i=ents.length-1;i>=0;i--){
      var e=ents[i];
      if(!e.act&&e.x<camX+W+30)e.act=true;
      if(!e.act)continue;
      if(e.dead===1){e.fl--;if(e.fl<=0)ents.splice(i,1);continue;}
      e.vy+=G;if(e.vy>7)e.vy=7;
      if(e.dead===2){e.x+=e.vx;e.y+=e.vy;if(e.y>H+60)ents.splice(i,1);continue;}
      if(mvX(e))e.vx=-e.vx;
      mvY(e);
      if(e.y>ROWS*T+40||e.x<camX-120){ents.splice(i,1);continue;}
      if(e.x<P.x+P.w-1&&e.x+e.w>P.x+1&&e.y<P.y+P.h&&e.y+e.h>P.y){
        if(P.vy>0&&P.py+P.h<=e.y+9){e.dead=1;e.fl=22;P.vy=-5.2;P.on=false;sStomp();addScore(100);pop(e.x+7,e.y+8,5,'#c9a0ff',3);}
        else hurt();
      }
    }
    // plants
    for(i=0;i<plants.length;i++){
      var pl=plants[i],near=Math.abs(P.x+P.w/2-(pl.tx*T+T))<36;
      pl.ph=(pl.ph+1)%200;
      if(pl.ph<70&&near)pl.ph=0;
      var ph=pl.ph,amt=ph<70?0:ph<100?(ph-70)/30:ph<160?1:(200-ph)/40;
      pl.amt=amt;
      if(amt>0.5){
        var px=pl.tx*T+T-8,py=pl.ty*T-18*amt;
        if(px<P.x+P.w&&px+16>P.x&&py<P.y+P.h&&py+18>P.y)hurt();
      }
    }
    // pole
    if(P.x+P.w>pole.x&&P.x<pole.x+pole.w&&P.y+P.h>pole.y&&P.y<pole.y+pole.h){
      st='clear';clearT=0;musicStop();sWin();
      var bonus=Math.round((200-P.y)/160*40)*100;if(bonus<400)bonus=400;
      addScore(bonus+timeLeft*10);
      P.x=pole.x-P.w+3;P.vx=0;P.vy=0;P.face=1;run=0;fwT=0;
    }
  }
  else if(st==='dead'){
    deadT++;
    if(deadT>20){P.vy+=0.4;P.y+=P.vy;}
    if(deadT>150){
      if(lives>0)startLevel();
      else st='over';
    }
  }
  else if(st==='clear'){
    clearT++;P.an+=0.25;
    if(P.y+P.h<200-1)P.y+=1.8;
    else{P.face=1;P.x+=1.3;if(P.x>pole.x+10)P.x=Math.min(P.x,N*T);}
    if(clearT%25===0)pop(pole.x+Math.random()*60-10,60+Math.random()*60,16,['#ffd34d','#ff5a8a','#5ad1ff','#9dff6a'][Math.floor(Math.random()*4)],5,0.12);
    if(clearT>260){
      lv++;
      if(lv>=3){st='won';}else startLevel();
    }
  }
  // camera
  var tg2=Math.max(0,Math.min(N*T-W,P.x-110));
  if(st!=='dead'&&tg2>camX)camX+=(tg2-camX)*0.15;
  for(i=bumps.length-1;i>=0;i--){bumps[i].t++;if(bumps[i].t>10)bumps.splice(i,1);}
  for(i=parts.length-1;i>=0;i--){var q=parts[i];q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;q.l-=1/60/q.d;if(q.l<=0||q.y>H+40)parts.splice(i,1);}
}
// ---------------- INPUT ----------------
function bind(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();initAudio();f();});}
bind('bl',function(){if(st==='play')run=-1;});
bind('br',function(){if(st==='play')run=1;});
bind('bn',function(){if(st==='play')run=0;});
bind('bj',function(){if(st==='play')jumpReq=8;});
bind('bm',function(){muted=!muted;$('bm').textContent=muted?'🔇':'🔊';$('bm').className='k'+(muted?' on':'');});
bind('start',function(){newGame();});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
// ---------------- DRAW ----------------
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
var SKY=[['#4aa8ff','#c4ecff'],['#ff8a50','#ffe0a8'],['#070c2a','#2c3f86']];
var HILL=['#5fbf62','#a8643a','#1a2a5c'],HILL2=['#3f9e4a','#7a4228','#121c44'];
var stars=[];for(var si=0;si<50;si++)stars.push({x:Math.random()*W,y:Math.random()*150,s:Math.random()*1.4+.4,p:Math.random()*6});
function bgDraw(){
  var L=Math.min(2,lv);
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,SKY[L][0]);g.addColorStop(1,SKY[L][1]);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(L===2){
    for(var s=0;s<stars.length;s++){ctx.globalAlpha=0.4+0.6*Math.abs(Math.sin(TT*1.4+stars[s].p));ctx.fillStyle='#fff';ctx.fillRect(stars[s].x,stars[s].y,stars[s].s,stars[s].s);}
    ctx.globalAlpha=1;ctx.fillStyle='#fff6d8';ctx.beginPath();ctx.arc(250,44,16,0,6.283);ctx.fill();
    ctx.fillStyle='#2c3f86';ctx.beginPath();ctx.arc(256,40,14,0,6.283);ctx.fill();
  } else {
    var sg=ctx.createRadialGradient(262,46,2,262,46,40);sg.addColorStop(0,L?'rgba(255,240,180,1)':'rgba(255,255,200,1)');sg.addColorStop(1,'rgba(255,240,180,0)');
    ctx.fillStyle=sg;ctx.fillRect(220,6,80,80);
    ctx.fillStyle=L?'#fff2b8':'#fff9c4';ctx.beginPath();ctx.arc(262,46,15,0,6.283);ctx.fill();
  }
  var i,bx;
  for(i=0;i<5;i++){
    bx=((i*150-camX*0.3)%(W+150)+W+150)%(W+150)-75;
    ctx.fillStyle=HILL2[L];ctx.beginPath();ctx.ellipse(bx,GR*T,70+i*6,48+(i%2)*14,0,Math.PI,0);ctx.fill();
  }
  for(i=0;i<5;i++){
    bx=((i*130+60-camX*0.5)%(W+130)+W+130)%(W+130)-65;
    ctx.fillStyle=HILL[L];ctx.beginPath();ctx.ellipse(bx,GR*T,50+(i%3)*8,30+(i%2)*10,0,Math.PI,0);ctx.fill();
  }
  if(L!==2){
    ctx.fillStyle=L?'rgba(255,230,200,.75)':'rgba(255,255,255,.9)';
    for(i=0;i<5;i++){
      var cx=((i*118-camX*0.45+TT*4)%(W+120)+W+120)%(W+120)-60,cy=24+(i*37)%70;
      ctx.beginPath();ctx.ellipse(cx,cy,24,9,0,0,6.283);ctx.ellipse(cx+14,cy-5,15,8,0,0,6.283);ctx.ellipse(cx-14,cy-3,14,7,0,0,6.283);ctx.fill();
    }
  }
}
function tileDraw(id,tx,ty,x,y){
  if(id===1){
    var top=!sol(tl(tx,ty-1));
    ctx.fillStyle='#c47a3a';ctx.fillRect(x,y,T,T);
    ctx.fillStyle='#a85f28';ctx.fillRect(x+3,y+8,3,3);ctx.fillRect(x+12,y+13,3,3);ctx.fillRect(x+9,y+4,2,2);
    if(top){ctx.fillStyle='#4cb04a';ctx.fillRect(x,y,T,6);ctx.fillStyle='#86e070';ctx.fillRect(x,y,T,2);ctx.fillStyle='#2f8a3a';for(var k=0;k<T;k+=5)ctx.fillRect(x+k,y+6,3,2);}
    ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(x+T-1,y,1,T);
  } else if(id===2){
    ctx.fillStyle='#c0602a';ctx.fillRect(x,y,T,T);
    ctx.fillStyle='#7a3414';ctx.fillRect(x,y+T/2-1,T,2);ctx.fillRect(x,y,T,1);ctx.fillRect(x+T/2-1,y,2,T/2);ctx.fillRect(x+4,y+T/2,2,T/2);ctx.fillRect(x+T-6,y+T/2,2,T/2);
    ctx.fillStyle='rgba(255,200,150,.35)';ctx.fillRect(x+1,y+1,T-2,1);
  } else if(id===3){
    var sh=0.5+0.5*Math.sin(TT*5+tx);
    ctx.fillStyle='#8a5a00';ctx.fillRect(x,y,T,T);
    var qg=ctx.createLinearGradient(0,y,0,y+T);qg.addColorStop(0,'#ffd34d');qg.addColorStop(1,'#e69a10');
    ctx.fillStyle=qg;ctx.fillRect(x+1,y+1,T-2,T-2);
    ctx.fillStyle='rgba(255,255,255,'+(0.2+0.3*sh)+')';ctx.fillRect(x+2,y+2,T-4,3);
    ctx.fillStyle='#8a5a00';ctx.fillRect(x+2,y+2,2,2);ctx.fillRect(x+T-4,y+2,2,2);ctx.fillRect(x+2,y+T-4,2,2);ctx.fillRect(x+T-4,y+T-4,2,2);
    ctx.fillStyle='#fff7c8';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText('?',x+T/2,y+T-5);ctx.textAlign='left';
  } else if(id===4){
    ctx.fillStyle='#5a4028';ctx.fillRect(x,y,T,T);ctx.fillStyle='#8a6a48';ctx.fillRect(x+1,y+1,T-2,T-2);
    ctx.fillStyle='#5a4028';ctx.fillRect(x+2,y+2,2,2);ctx.fillRect(x+T-4,y+2,2,2);ctx.fillRect(x+2,y+T-4,2,2);ctx.fillRect(x+T-4,y+T-4,2,2);
  } else if(id===5){
    ctx.fillStyle='#6a7388';ctx.fillRect(x,y,T,T);ctx.fillStyle='#b6bfd2';ctx.fillRect(x,y,T,2);ctx.fillRect(x,y,2,T);
    ctx.fillStyle='#464e62';ctx.fillRect(x,y+T-2,T,2);ctx.fillRect(x+T-2,y,2,T);ctx.fillStyle='#8c95aa';ctx.fillRect(x+4,y+4,T-8,T-8);
  } else if(id===6){
    var left=tl(tx-1,ty)!==6,topT=tl(tx,ty-1)!==6;
    ctx.fillStyle='#2fb34a';
    if(topT){
      ctx.fillStyle='#1f8a38';ctx.fillRect(x-(left?2:0),y,T+2,T);
      ctx.fillStyle='#34c256';ctx.fillRect(x-(left?1:0),y+1,T,T-2);
      ctx.fillStyle=left?'#9af59a':'#34c256';if(left)ctx.fillRect(x+2,y+2,4,T-4);
    } else {
      ctx.fillStyle='#2fb34a';ctx.fillRect(x+2,y,T-2,T);
      ctx.fillStyle='#1f8a38';ctx.fillRect(left?x+2:x+T-3,y,1,T);
      ctx.fillStyle=left?'#8df08f':'#1f8a38';ctx.fillRect(left?x+5:x+T-6,y,3,T);
    }
  }
}
function plantDraw(pl){
  var amt=pl.amt||0;if(amt<=0)return;
  var x=pl.tx*T+T-8-camX,y=pl.ty*T-18*amt;
  ctx.fillStyle='#2f9a40';ctx.fillRect(x+6,y+12,4,20);
  ctx.fillStyle='#e8433a';ctx.beginPath();ctx.arc(x+8,y+8,9,0,6.283);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+4,y+5,2.4,0,6.283);ctx.arc(x+12,y+4,2,0,6.283);ctx.arc(x+10,y+11,2,0,6.283);ctx.fill();
  ctx.fillStyle='#2a0a10';ctx.beginPath();ctx.moveTo(x-1,y+8);ctx.lineTo(x+17,y+8);ctx.lineTo(x+8,y+14+Math.sin(TT*10)*2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(x+2,y+8,2,2);ctx.fillRect(x+7,y+8,2,2);ctx.fillRect(x+12,y+8,2,2);
}
function slimeDraw(e){
  var x=Math.round(e.x-camX),y=Math.round(e.y);
  if(e.dead===1){ctx.fillStyle='#8a5acb';ctx.fillRect(x,y+e.h-4,e.w,4);return;}
  ctx.save();if(e.dead===2){ctx.translate(x+e.w/2,y+e.h/2);ctx.scale(1,-1);ctx.translate(-e.w/2,-e.h/2);x=0;y=0;}
  var wob=Math.sin(TT*10+e.x)*1;
  ctx.fillStyle='#7d48c4';ctx.beginPath();ctx.ellipse(x+e.w/2,y+e.h/2+2,e.w/2+wob*0.4,e.h/2-1-wob*0.3,0,Math.PI,0);ctx.fillRect(x,y+e.h/2+2,e.w,e.h/2-2);ctx.fill();
  ctx.fillStyle='#a67be8';ctx.fillRect(x+2,y+3,5,2);
  ctx.fillStyle='#fff';ctx.fillRect(x+2,y+5,4,4);ctx.fillRect(x+8,y+5,4,4);
  ctx.fillStyle='#111';ctx.fillRect(e.vx<0?x+2:x+4,y+6,2,3);ctx.fillRect(e.vx<0?x+8:x+10,y+6,2,3);
  ctx.fillStyle='#2a1050';ctx.fillRect(x+1,y+4,5,1);ctx.fillRect(x+8,y+4,5,1);
  ctx.fillStyle='#3a1a60';ctx.fillRect(x+1,y+e.h-2,5,2);ctx.fillRect(x+8,y+e.h-2,5,2);
  ctx.restore();
}
function mushDraw(ms){
  var x=Math.round(ms.x-camX),y=Math.round(ms.y);
  ctx.fillStyle='#f5e3c0';ctx.fillRect(x+3,y+8,8,6);
  ctx.fillStyle='#ff5a3a';ctx.beginPath();ctx.ellipse(x+7,y+7,8,7,0,Math.PI,0);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+4,y+4,2,0,6.283);ctx.arc(x+10,y+3,2,0,6.283);ctx.fill();
  ctx.fillStyle='#111';ctx.fillRect(x+4,y+10,1,2);ctx.fillRect(x+9,y+10,1,2);
}
function coinDraw(c){
  var x=c.x-camX,w=Math.abs(Math.cos(TT*5+c.x*0.1))*4+1;
  ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(x,c.y,w,6,0,0,6.283);ctx.fill();
  ctx.fillStyle='#b8860b';ctx.fillRect(x-0.5,c.y-3,1,6);
}
function playerDraw(){
  if(P.inv>0&&st==='play'&&Math.floor(tk/3)%2===0)return;
  var big=P.big,h=P.h,w=P.w,x=Math.round(P.x-camX),y=Math.round(P.y);
  ctx.save();ctx.translate(x+w/2,y);
  if(st==='dead')ctx.scale(1,1);
  ctx.scale(P.face,1);
  var hx=-w/2,capH=big?5:4,faceH=big?8:5,tor=big?9:4,legs=h-capH-faceH-tor,air=!P.on&&st==='play',moving=Math.abs(P.vx)>0.3&&P.on;
  var yy=0;
  ctx.fillStyle='#ff8a1e';ctx.fillRect(hx,yy,w,capH);ctx.fillRect(hx+w-4,yy+capH-2,6,2);ctx.fillStyle='#ffd08a';ctx.fillRect(hx+3,yy+1,3,2);
  yy+=capH;
  ctx.fillStyle='#f2c9a0';ctx.fillRect(hx+1,yy,w-2,faceH);ctx.fillStyle='#111';ctx.fillRect(hx+w-6,yy+(big?3:2),2,2);
  ctx.fillStyle='#4a2a10';ctx.fillRect(hx+w-8,yy+faceH-2,7,2);ctx.fillRect(hx,yy+1,2,faceH-2);
  yy+=faceH;
  ctx.fillStyle='#12a8a0';ctx.fillRect(hx,yy,w,tor);
  ctx.fillStyle='#2a3f9a';ctx.fillRect(hx+2,yy,2,tor);ctx.fillRect(hx+w-4,yy,2,tor);
  if(big){ctx.fillStyle='#2a3f9a';ctx.fillRect(hx+1,yy+tor-4,w-2,4);ctx.fillStyle='#ffd34d';ctx.fillRect(hx+3,yy+tor-3,2,2);ctx.fillRect(hx+w-5,yy+tor-3,2,2);}
  else{ctx.fillStyle='#2a3f9a';ctx.fillRect(hx+1,yy+tor-2,w-2,2);}
  yy+=tor;
  var lw=Math.floor(w/2)-1,off=moving?(Math.floor(P.an)%2?2:-2):0;
  if(air){ctx.fillStyle='#2a3f9a';ctx.fillRect(hx+1,yy,lw,legs-2);ctx.fillRect(hx+w-lw-1+2,yy,lw,legs-2);ctx.fillStyle='#5a3418';ctx.fillRect(hx+1,yy+legs-2,lw+1,2);ctx.fillRect(hx+w-lw+1,yy+legs-2,lw+1,2);}
  else{
    ctx.fillStyle='#2a3f9a';ctx.fillRect(hx+1+off,yy,lw,legs-2);ctx.fillRect(hx+w-lw-1-off,yy,lw,legs-2);
    ctx.fillStyle='#5a3418';ctx.fillRect(hx+off,yy+legs-2,lw+2,2);ctx.fillRect(hx+w-lw-2-off,yy+legs-2,lw+2,2);
  }
  ctx.restore();
}
function flagDraw(){
  var x=pole.x-camX;
  if(x<-40||x>W+40)return;
  ctx.fillStyle='#e8f0ff';ctx.fillRect(x,pole.y,4,pole.h);
  ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(x+2,pole.y-3,4,0,6.283);ctx.fill();
  var fy=pole.y+4+(st==='clear'?Math.min(pole.h-30,clearT*1.8):0);
  ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.moveTo(x,fy);ctx.lineTo(x-24,fy+8);ctx.lineTo(x,fy+16);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(x-14,fy+6,4,4);
  // castle
  var cx=(N-5)*T-camX;
  ctx.fillStyle='#8a6a58';ctx.fillRect(cx,8*T,4*T,3*T);ctx.fillStyle='#6a4c3c';
  for(var k=0;k<4;k++)ctx.fillRect(cx+k*T+2,8*T-6,T-4,6);
  ctx.fillStyle='#2a1a14';ctx.beginPath();ctx.arc(cx+2*T,10*T,T*0.7,Math.PI,0);ctx.fillRect(cx+2*T-T*0.7,10*T,T*1.4,T);ctx.fill();
}
function hud(){
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,16);
  ctx.font='bold 10px Arial';ctx.fillStyle='#fff';ctx.textAlign='left';
  ctx.fillText('نقاط '+('000000'+score).slice(-6),6,11);
  ctx.fillText('🪙×'+(coinN<10?'0':'')+coinN,96,11);
  ctx.fillText('❤×'+lives,142,11);
  ctx.textAlign='center';ctx.fillText('عالم '+(Math.min(2,lv)+1),198,11);
  ctx.textAlign='right';ctx.fillText('⏱ '+timeLeft,W-6,11);
  ctx.textAlign='left';
}
function draw(){
  ctx.save();
  bgDraw();
  var cx=Math.round(camX);
  var x0=Math.floor(cx/T),x1=x0+Math.ceil(W/T)+1,tx,ty,i;
  flagDraw();
  for(i=0;i<plants.length;i++)plantDraw(plants[i]);
  for(tx=x0;tx<=x1;tx++)for(ty=0;ty<ROWS;ty++){
    var id=tl(tx,ty);if(!id)continue;
    var by=0;
    for(var b=0;b<bumps.length;b++)if(bumps[b].tx===tx&&bumps[b].ty===ty)by=-Math.sin(bumps[b].t/10*Math.PI)*6;
    tileDraw(id,tx,ty,tx*T-cx,Math.round(ty*T+by));
  }
  for(i=0;i<coins.length;i++)if(!coins[i].got&&coins[i].x-camX>-10&&coins[i].x-camX<W+10)coinDraw(coins[i]);
  for(i=0;i<mush.length;i++)mushDraw(mush[i]);
  for(i=0;i<ents.length;i++)if(ents[i].act)slimeDraw(ents[i]);
  playerDraw();
  for(i=0;i<parts.length;i++){
    var q=parts[i];
    if(q.k==='coin'){ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(q.x-camX,q.y,Math.abs(Math.cos(q.l*14))*4+1,6,0,0,6.283);ctx.fill();}
    else if(q.k==='brick'){ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle='#c0602a';ctx.fillRect(q.x-camX,q.y,6,6);}
    else{ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.fillRect(q.x-camX,q.y,q.r,q.r);}
  }
  ctx.globalAlpha=1;
  hud();
  ctx.restore();
  if(st==='title'||st==='over'||st==='won'){
    ctx.fillStyle='rgba(6,10,24,.72)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#ff8a1e';ctx.shadowBlur=14;
    ctx.font='bold 26px Arial';
    ctx.fillText(st==='won'?'🏆 أنهيت اللعبة!':st==='over'?'انتهت اللعبة':'سوبر مغامر 🍄',W/2,H/2-26);
    ctx.shadowBlur=0;ctx.font='14px Arial';ctx.fillStyle='#d6e4f5';
    if(st!=='title')ctx.fillText('النقاط: '+score,W/2,H/2+2);
    ctx.fillText('أفضل نتيجة: '+best,W/2,H/2+(st==='title'?4:22));
    ctx.fillStyle='#9fb4be';ctx.font='13px Arial';ctx.fillText('اضغط ابدأ',W/2,H/2+(st==='title'?30:48));
    ctx.textAlign='left';
  }
  if(st==='clear'){
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.font='bold 22px Arial';
    ctx.fillText('🚩 أحسنت! المرحلة '+(lv+1)+' خلصت',W/2,70);ctx.shadowBlur=0;ctx.textAlign='left';
  }
}
function loop(t){
  requestAnimationFrame(loop);
  var dt=Math.min(0.1,(t-last)/1000);if(!(dt>0))dt=0.016;last=t;TT+=dt;
  acc+=dt;var n=0;
  while(acc>=1/60&&n<5){if(st!=='title'&&st!=='over'&&st!=='won')step();acc-=1/60;n++;}
  if(n>=5)acc=0;
  draw();
}
buildLevel(0);
P={x:40,y:GR*T-16,w:12,h:16,vx:0,vy:0,py:0,on:true,face:1,big:false,inv:0,an:0,coy:0};
requestAnimationFrame(loop);
})();
</script></body></html>`;
const handler = async (m,{conn})=>{
  try{
    await conn.relayMessage(m.chat,{
      messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},
      botForwardedMessage:{message:{richResponseMessage:{
        messageType:1,
        submessages:[{messageType:2,messageText:BRAND+' • Super Adventure'}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-mario',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • اللعبة غير متاحة حالياً');}
};
handler.command = ['ماريو', 'mario', 'سوبر', 'مغامر'];
handler.usage = ['ماريو'];
handler.category = "games";
handler.help = ['ماريو'];
handler.tags = ['games'];
export default handler;