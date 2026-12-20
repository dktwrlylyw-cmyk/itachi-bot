/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Aurora Breaker
 */
import { generateWAMessageFromContent, generateMessageIDV2 } from '@whiskeysockets/baileys';
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
html,body{background:#020a10;color:#e4fff6;font-family:"Trebuchet MS","Segoe UI",Tahoma,sans-serif}
body{padding:6px}
#app{max-width:380px;margin:0 auto;border-radius:18px;padding:8px;background:linear-gradient(165deg,#07282f,#030c14 62%);border:1px solid #14695f;box-shadow:0 0 30px #1de9b633}
.bar{display:flex;justify-content:space-between;align-items:center;padding:2px 6px 8px;font-weight:800}
.bar .t{font-size:16px;background:linear-gradient(90deg,#5dffd0,#8fa8ff 55%,#ff8bd5);-webkit-background-clip:text;background-clip:text;color:transparent}
.bar .s{font-size:12px;color:#8fd9c7;text-align:center;line-height:1.1}
.bar .s b{display:block;color:#fff;font-size:17px}
#hearts{font-size:14px;color:#ff6fb5;letter-spacing:2px;min-width:56px}
.wrap{position:relative;border-radius:12px;overflow:hidden;border:1px solid #1b7e72}
canvas{display:block;width:100%;aspect-ratio:36/50;touch-action:none;background:#02080f}
.ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:radial-gradient(circle at 50% 40%,#0c5a58cc,#02080fee 72%)}
.ov.hide{display:none}
.ov h1{font-size:34px;font-weight:900;background:linear-gradient(90deg,#5dffd0,#8fa8ff 55%,#ff8bd5);-webkit-background-clip:text;background-clip:text;color:transparent}
.ov p{font-size:13px;color:#c9fff0;line-height:1.7;padding:0 22px}
.btn{margin-top:6px;padding:13px 34px;border:0;border-radius:30px;font-size:16px;font-weight:900;color:#032420;background:linear-gradient(90deg,#5dffd0,#8fa8ff);box-shadow:0 0 22px #5dffd066}
.btn:active{transform:scale(.96)}
#msg{position:absolute;top:56%;left:0;right:0;text-align:center;font-size:24px;font-weight:900;color:#fff;text-shadow:0 0 16px #5dffd0;opacity:0;pointer-events:none;transition:opacity .3s}
.hint{text-align:center;font-size:11px;color:#6fb8a8;margin-top:7px}
</style></head><body>
<div id="app">
 <div class="bar"><div id="hearts"></div><div class="t">محطّم الشفق</div><div class="s">المرحلة<b id="lv">1</b></div><div class="s">النقاط<b id="sc">0</b></div></div>
 <div class="wrap">
  <canvas id="cv"></canvas><div id="msg"></div>
  <div class="ov" id="ovStart"><h1>محطّم الشفق</h1><p>حرّك المضرب بإصبعك واضغط لإطلاق الكرة.<br>حطّم كل البلورات والتقط الهدايا المتساقطة.</p><button class="btn" id="go">ابدأ</button></div>
  <div class="ov hide" id="ovEnd"><h1>انتهت المحاولات</h1><p id="endTxt"></p><button class="btn" id="again">العب من جديد</button></div>
 </div>
 <div class="ctl" style="display:flex;gap:8px;margin-top:8px;direction:ltr">
  <button class="btn" id="bl" style="flex:1;padding:12px;border-radius:14px">◀</button>
  <button class="btn" id="bf" style="flex:1.4;padding:12px;border-radius:14px">إطلاق</button>
  <button class="btn" id="br" style="flex:1;padding:12px;border-radius:14px">▶</button>
 </div>
 <div class="hint">الأزرار: يمين / يسار / إطلاق — أو حرّك على اللوحة</div>
</div>
<script>
(function(){
var W=360,H=500,dpr=Math.min(2,window.devicePixelRatio||1);
var cv=document.getElementById('cv');cv.width=W*dpr;cv.height=H*dpr;
var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
var $=function(i){return document.getElementById(i)};
function R(a,b){return a+Math.random()*(b-a)}
function clamp(v,a,b){return v<a?a:v>b?b:v}
var best=0;try{best=+localStorage.getItem('itachi_break_best')||0}catch(e){}

/* ---------- static layers ---------- */
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
var back=mk(W,H);
(function(){
  var g=back.getContext('2d'),gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#010612');gr.addColorStop(.55,'#04141f');gr.addColorStop(1,'#07262a');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(var i=0;i<110;i++){g.globalAlpha=R(.15,.85);g.fillStyle='#fff';var s=Math.random()<.15?1.7:.9;g.fillRect(R(0,W),R(0,H*.8),s,s)}
  g.globalAlpha=1;
  /* ice peaks */
  function peaks(y,amp,col,line){
    g.beginPath();g.moveTo(0,H);var x=0;g.lineTo(0,y);
    while(x<W){x+=R(18,44);g.lineTo(x,y-R(amp*.3,amp))}
    g.lineTo(W,y);g.lineTo(W,H);g.closePath();g.fillStyle=col;g.fill();
    if(line){g.strokeStyle=line;g.lineWidth=1.2;g.stroke()}
  }
  peaks(H-58,46,'#07202a','rgba(93,255,208,.35)');
  peaks(H-34,34,'#041219','rgba(143,168,255,.3)');
  var fg=g.createLinearGradient(0,H-40,0,H);fg.addColorStop(0,'rgba(2,10,16,0)');fg.addColorStop(1,'rgba(2,10,16,.9)');g.fillStyle=fg;g.fillRect(0,H-40,W,40);
})();
var BANDS=[{c:'93,255,208',y:120,a:26,f:.012,s:.5,h:130},{c:'143,168,255',y:190,a:22,f:.017,s:-.4,h:110},{c:'255,120,210',y:90,a:18,f:.02,s:.7,h:90}];
function aurora(t){
  ctx.save();ctx.globalCompositeOperation='lighter';
  BANDS.forEach(function(b,k){
    var top=[],bot=[];
    for(var x=0;x<=W;x+=10){
      var y=b.y+Math.sin(x*b.f+t*b.s+k)*b.a+Math.sin(x*b.f*2.3-t*b.s*1.3)*b.a*.4;
      top.push([x,y]);bot.push([x,y+b.h+Math.sin(x*.03+t*.6+k)*28]);
    }
    ctx.beginPath();ctx.moveTo(top[0][0],top[0][1]);top.forEach(function(p){ctx.lineTo(p[0],p[1])});
    for(var i=bot.length-1;i>=0;i--)ctx.lineTo(bot[i][0],bot[i][1]);ctx.closePath();
    var g=ctx.createLinearGradient(0,b.y-30,0,b.y+b.h+30);
    g.addColorStop(0,'rgba('+b.c+',0)');g.addColorStop(.28,'rgba('+b.c+',.30)');g.addColorStop(1,'rgba('+b.c+',0)');
    ctx.fillStyle=g;ctx.fill();
    /* vertical rays */
    ctx.strokeStyle='rgba('+b.c+',.07)';ctx.lineWidth=2;
    for(x=0;x<=W;x+=18){var y2=b.y+Math.sin(x*b.f+t*b.s+k)*b.a;ctx.beginPath();ctx.moveTo(x,y2);ctx.lineTo(x+Math.sin(t+x)*3,y2+b.h*.9);ctx.stroke()}
  });
  ctx.restore();
}
function glow(x,y,r,col,a){var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function hex2rgb(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
function mix(h,k){var c=hex2rgb(h);return'rgb('+c.map(function(v){return Math.round(k>0?v+(255-v)*k:v*(1+k))}).join(',')+')'}

/* ---------- game ---------- */
var ROWC=['#ff4fa3','#ff7a59','#ffc94d','#7dff9a','#2ee6c8','#4fb8ff','#a46bff'];
var COLS=8,BW=38,BH=18,GX=4,OX=(W-(COLS*BW+(COLS-1)*GX))/2,OY=44;
var playing=false,last=0,time=0,balls,bricks,parts,caps,pad,lives,level,score,combo,slowT,wideT,shake,lvClear,over,tgtX,msgT,hits;
function pattern(l){
  var rows=7,m=[],r,c;
  for(r=0;r<rows;r++){m.push([]);for(c=0;c<COLS;c++)m[r].push(0)}
  var k=(l-1)%5;
  for(r=0;r<rows;r++)for(c=0;c<COLS;c++){
    var v=0;
    if(k===0)v=r<5?1:0;
    else if(k===1)v=(r<6&&(r+c)%2===0)?1:0;
    else if(k===2)v=(c>=r*.7&&c<COLS-r*.7)?1:0;
    else if(k===3)v=(Math.abs(c-3.5)+Math.abs(r-3))<=4?1:0;
    else v=(r<6&&(c%3!==1||r%2===0))?1:0;
    if(v){var hp=1+Math.floor((l-1)/5);if(r===0)hp+=1;if(l>=3&&(r+c)%5===0)hp+=1;v=Math.min(3,hp)}
    m[r][c]=v;
  }
  return m;
}
function buildBricks(){
  bricks=[];var m=pattern(level);
  m.forEach(function(row,r){row.forEach(function(hp,c){if(hp)bricks.push({x:OX+c*(BW+GX),y:OY+r*(BH+GX),r:r,hp:hp,max:hp,fl:0,pop:0})})});
}
function newBall(stuck){return{x:pad.x,y:pad.y-pad.h/2-7,vx:0,vy:0,r:6.5,stuck:!!stuck,trail:[]}}
function ballSpeed(){return Math.min(470,300+level*16)*(slowT>0?.72:1)}
function reset(){
  pad={x:W/2,y:H-52,w:72,h:12,tw:72};tgtX=W/2;
  lives=3;level=1;score=0;combo=0;slowT=0;wideT=0;shake=0;parts=[];caps=[];over=false;hits=0;
  buildBricks();balls=[newBall(true)];hud();
}
function hud(){$('sc').textContent=score;$('lv').textContent=level;var h='';for(var i=0;i<lives;i++)h+='♥';$('hearts').textContent=h}
function say(t,ms){var e=$('msg');e.textContent=t;e.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(function(){e.style.opacity=0},ms||1000)}
function launch(){
  balls.forEach(function(b){if(b.stuck){b.stuck=false;var a=R(-.35,.35),s=ballSpeed();b.vx=Math.sin(a)*s;b.vy=-Math.cos(a)*s}});
}
function shatter(b,col){
  var cx=b.x+BW/2,cy=b.y+BH/2;
  for(var i=0;i<11;i++){var a=R(0,6.28),v=R(40,200);parts.push({x:cx+R(-BW/3,BW/3),y:cy+R(-BH/3,BH/3),vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,rot:R(0,6.28),vr:R(-9,9),l:R(.5,1.1),m:1.1,s:R(3,6.5),c:col})}
  parts.push({x:cx,y:cy,ring:true,r:6,l:.35,m:.35,c:col});
}
function dropCap(x,y){
  if(Math.random()>.2)return;
  var k=['W','M','S','L'][Math.random()*4|0];if(k==='L'&&lives>=5)k='M';
  caps.push({x:x,y:y,k:k,t:0});
}
function hitBrick(b){
  b.hp--;b.fl=.12;hits++;combo++;
  score+=10*Math.min(combo,8);
  if(combo>=4)say('×'+Math.min(combo,8),500);
  if(b.hp<=0){shatter(b,ROWC[b.r%7]);dropCap(b.x+BW/2,b.y+BH/2);bricks.splice(bricks.indexOf(b),1);score+=30;shake=Math.max(shake,.12)}
  hud();
}
function stepBall(b,h){
  b.x+=b.vx*h;b.y+=b.vy*h;
  if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)}
  if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)}
  /* paddle */
  if(b.vy>0&&b.y+b.r>=pad.y-pad.h/2&&b.y-b.r<=pad.y+pad.h/2&&b.x>pad.x-pad.w/2-b.r&&b.x<pad.x+pad.w/2+b.r){
    var off=clamp((b.x-pad.x)/(pad.w/2),-1,1),ang=off*1.0,s=Math.hypot(b.vx,b.vy);
    s=Math.max(s,ballSpeed());b.vx=Math.sin(ang)*s;b.vy=-Math.cos(ang)*s;b.y=pad.y-pad.h/2-b.r;
    combo=0;shake=Math.max(shake,.05);
    for(var i=0;i<6;i++)parts.push({x:b.x,y:pad.y-6,vx:R(-80,80),vy:R(-120,-20),rot:0,vr:0,l:.3,m:.3,s:2.4,c:'#5dffd0'});
  }
  /* bricks */
  for(var i2=0;i2<bricks.length;i2++){
    var k=bricks[i2],cx=clamp(b.x,k.x,k.x+BW),cy=clamp(b.y,k.y,k.y+BH),dx=b.x-cx,dy=b.y-cy;
    if(dx*dx+dy*dy<b.r*b.r){
      if(dx===0&&dy===0){b.vy=-b.vy}
      else if(Math.abs(dx)>Math.abs(dy)){b.vx=dx>0?Math.abs(b.vx):-Math.abs(b.vx);b.x=cx+(dx>0?1:-1)*b.r}
      else{b.vy=dy>0?Math.abs(b.vy):-Math.abs(b.vy);b.y=cy+(dy>0?1:-1)*b.r}
      hitBrick(k);break;
    }
  }
}
function update(dt){
  time+=dt;
  if(shake>0)shake-=dt;if(slowT>0)slowT-=dt;if(wideT>0)wideT-=dt;
  pad.tw=wideT>0?116:72;pad.w+=(pad.tw-pad.w)*Math.min(1,dt*10);
  pad.x+=(clamp(tgtX,pad.w/2+4,W-pad.w/2-4)-pad.x)*Math.min(1,dt*22);
  for(var i=balls.length-1;i>=0;i--){
    var b=balls[i];
    if(b.stuck){b.x=pad.x;b.y=pad.y-pad.h/2-b.r-1;b.trail.length=0;continue}
    var sp=Math.hypot(b.vx,b.vy),want=ballSpeed();
    if(sp>0){var k=1+(want/sp-1)*Math.min(1,dt*2);b.vx*=k;b.vy*=k}
    var n=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*dt/3.5)),h=dt/n;
    for(var s=0;s<n;s++)stepBall(b,h);
    b.trail.unshift([b.x,b.y]);if(b.trail.length>16)b.trail.pop();
    if(b.y>H+16){balls.splice(i,1)}
  }
  if(!balls.length&&!over){
    lives--;combo=0;hud();
    if(lives<=0)gameOver();else{balls=[newBall(true)];say('اضغط لإطلاق الكرة',1200)}
  }
  for(i=caps.length-1;i>=0;i--){
    var c=caps[i];c.t+=dt;c.y+=115*dt;
    if(c.y>pad.y-pad.h/2-8&&c.y<pad.y+pad.h&&Math.abs(c.x-pad.x)<pad.w/2+12){
      if(c.k==='W'){wideT=12;say('مضرب عريض',900)}
      if(c.k==='S'){slowT=9;say('كرة بطيئة',900)}
      if(c.k==='L'){lives=Math.min(5,lives+1);say('+ حياة',900);hud()}
      if(c.k==='M'){
        var src=balls.filter(function(q){return!q.stuck}),add=[];
        src.forEach(function(q){var sp2=Math.hypot(q.vx,q.vy)||ballSpeed(),a0=Math.atan2(q.vx,-q.vy);[-.5,.5].forEach(function(d){add.push({x:q.x,y:q.y,vx:Math.sin(a0+d)*sp2,vy:-Math.cos(a0+d)*sp2,r:6.5,stuck:false,trail:[]})})});
        balls=balls.concat(add).slice(0,9);say('كرات متعددة',900);
      }
      score+=50;hud();
      for(var j=0;j<12;j++)parts.push({x:c.x,y:c.y,vx:R(-110,110),vy:R(-150,20),rot:0,vr:0,l:.5,m:.5,s:3,c:'#fff'});
      caps.splice(i,1);continue;
    }
    if(c.y>H+20)caps.splice(i,1);
  }
  for(i=parts.length-1;i>=0;i--){
    var o=parts[i];o.l-=dt;if(o.l<=0){parts.splice(i,1);continue}
    if(o.ring){o.r+=dt*170;continue}
    o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=330*dt;o.rot+=o.vr*dt;
  }
  bricks.forEach(function(k){if(k.fl>0)k.fl-=dt});
  if(!bricks.length&&!lvClear){
    lvClear=true;level++;say('المرحلة '+level,1500);score+=200;
    setTimeout(function(){if(!playing)return;buildBricks();balls=[newBall(true)];caps=[];combo=0;lvClear=false;hud()},1400);
  }
}

/* ---------- draw ---------- */
function drawBrick(k){
  var col=ROWC[k.r%7],x=k.x,y=k.y,f=k.fl>0;
  glow(x+BW/2,y+BH/2,BW*.9,hex2rgb(col).join(','),.14);
  var g=ctx.createLinearGradient(x,y,x+BW,y+BH);g.addColorStop(0,mix(col,.45));g.addColorStop(.5,col);g.addColorStop(1,mix(col,-.5));
  ctx.fillStyle=f?'#fff':g;rr(x,y,BW,BH,5);ctx.fill();
  /* inner facet */
  ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.lineTo(x+BW-2,y+2);ctx.lineTo(x+BW*.6,y+BH*.52);ctx.lineTo(x+4,y+BH*.52);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.moveTo(x+4,y+BH-2);ctx.lineTo(x+BW-3,y+BH-2);ctx.lineTo(x+BW-3,y+BH*.45);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;rr(x+.5,y+.5,BW-1,BH-1,5);ctx.stroke();
  /* armor */
  if(k.hp>1){
    ctx.strokeStyle=k.hp>=3?'rgba(255,225,120,.95)':'rgba(190,240,255,.95)';ctx.lineWidth=2;rr(x+1.5,y+1.5,BW-3,BH-3,4);ctx.stroke();
    ctx.fillStyle=k.hp>=3?'#ffe178':'#c7f2ff';for(var i=0;i<k.hp-1;i++){ctx.beginPath();ctx.arc(x+BW/2-((k.hp-2)*4)+i*8,y+BH/2,1.8,0,6.28);ctx.fill()}
  }
}
function drawBall(b){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(var i=b.trail.length-1;i>=1;i--){var p=b.trail[i],a=(1-i/b.trail.length);glow(p[0],p[1],b.r*(1.1+a*1.8),'93,255,208',a*.45)}
  glow(b.x,b.y,b.r*4.2,'93,255,208',.7);
  ctx.restore();
  var g=ctx.createRadialGradient(b.x-2,b.y-2,.5,b.x,b.y,b.r);g.addColorStop(0,'#fff');g.addColorStop(.6,'#bff9ff');g.addColorStop(1,'#4fe3d6');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.28);ctx.fill();
}
function drawPad(){
  var x=pad.x-pad.w/2,y=pad.y-pad.h/2;
  ctx.save();ctx.globalCompositeOperation='lighter';glow(pad.x,pad.y+10,pad.w*.9,'93,255,208',.4);ctx.restore();
  var g=ctx.createLinearGradient(0,y,0,y+pad.h);g.addColorStop(0,'#eafffb');g.addColorStop(.35,'#5dffd0');g.addColorStop(1,'#1a7f9a');
  ctx.fillStyle=g;rr(x,y,pad.w,pad.h,pad.h/2);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.5)';rr(x+6,y+1.5,pad.w-12,3,1.5);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';glow(x+5,pad.y,10,'255,255,255',.9);glow(x+pad.w-5,pad.y,10,'255,255,255',.9);ctx.restore();
}
var CAPC={W:['93,200,255','⇔'],M:['255,120,210','●'],S:['93,255,208','◔'],L:['255,90,120','♥']};
function draw(){
  var sx=0,sy=0;if(shake>0){sx=R(-1,1)*shake*10;sy=R(-1,1)*shake*10}
  ctx.save();ctx.translate(sx,sy);
  ctx.drawImage(back,0,0);aurora(time);
  bricks.forEach(drawBrick);
  caps.forEach(function(c){
    var col=CAPC[c.k][0];
    ctx.save();ctx.globalCompositeOperation='lighter';glow(c.x,c.y,26,col,.7);ctx.restore();
    var g=ctx.createLinearGradient(0,c.y-9,0,c.y+9);g.addColorStop(0,'rgba('+col+',1)');g.addColorStop(1,'rgba('+col+',.55)');
    ctx.fillStyle=g;rr(c.x-16,c.y-9,32,18,9);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.2;rr(c.x-15.5,c.y-8.5,31,17,8.5);ctx.stroke();
    ctx.fillStyle='#07201f';ctx.font='900 12px Trebuchet MS';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(CAPC[c.k][1],c.x,c.y+1);
  });
  drawPad();
  balls.forEach(drawBall);
  /* particles */
  parts.forEach(function(o){
    var a=Math.max(0,o.l/o.m);
    if(o.ring){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba('+hex2rgb(o.c).join(',')+','+a*.8+')';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.28);ctx.stroke();ctx.restore();return}
    if(o.c==='#5dffd0'||o.c==='#fff'){ctx.save();ctx.globalCompositeOperation='lighter';glow(o.x,o.y,o.s*4,o.c==='#fff'?'255,255,255':'93,255,208',a);ctx.restore();return}
    ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rot);ctx.globalAlpha=a;
    ctx.fillStyle=o.c;ctx.beginPath();ctx.moveTo(-o.s,o.s*.7);ctx.lineTo(o.s,o.s*.4);ctx.lineTo(0,-o.s);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.5;glow(0,0,o.s*3,hex2rgb(o.c).join(','),1);ctx.restore();
  });
  /* status chips */
  var cx=10;ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='800 11px Trebuchet MS';
  [[wideT,'⇔ عريض','93,200,255'],[slowT,'◔ بطيء','93,255,208']].forEach(function(t){
    if(t[0]>0){ctx.fillStyle='rgba('+t[2]+',.22)';rr(cx,H-24,64,17,8);ctx.fill();ctx.fillStyle='#e8fffa';ctx.fillText(t[1]+' '+Math.ceil(t[0]),cx+6,H-15.5);cx+=70}
  });
  var vg=ctx.createRadialGradient(W/2,H*.5,H*.35,W/2,H*.5,H*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(1,5,10,.5)');
  ctx.fillStyle=vg;ctx.fillRect(-12,-12,W+24,H+24);
  ctx.restore();
}
function loop(ts){
  var dt=Math.min(.04,(ts-last)/1000||0);last=ts;
  if(playing)update(dt);else{time+=dt}
  draw();requestAnimationFrame(loop);
}
function gameOver(){
  over=true;playing=false;if(score>best){best=score;try{localStorage.setItem('itachi_break_best',best)}catch(e){}}
  $('endTxt').innerHTML='النقاط: <b>'+score+'</b><br>المرحلة: '+level+'<br>أفضل نتيجة: '+best;
  setTimeout(function(){$('ovEnd').classList.remove('hide')},600);
}
function start(){reset();lvClear=false;$('ovStart').classList.add('hide');$('ovEnd').classList.add('hide');playing=true;say('اضغط لإطلاق الكرة',1400)}
$('go').onclick=start;$('again').onclick=start;
/* input */
function px(e){var r=cv.getBoundingClientRect();return(e.clientX-r.left)/r.width*W}
cv.addEventListener('pointerdown',function(e){try{cv.setPointerCapture(e.pointerId)}catch(_){}tgtX=px(e);if(playing)launch();e.preventDefault()});
cv.addEventListener('pointermove',function(e){tgtX=px(e);e.preventDefault()});
var keys={};
window.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')keys.l=1;if(e.key==='ArrowRight')keys.r=1;if(e.key===' '){launch();e.preventDefault()}});
window.addEventListener('keyup',function(e){if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0});
setInterval(function(){if(keys.l)tgtX-=14;if(keys.r)tgtX+=14},16);
/* أزرار بدل الضغط المطول */
$('bl').onclick=function(){tgtX-=36};
$('br').onclick=function(){tgtX+=36};
$('bf').onclick=function(){if(playing)launch()};
reset();requestAnimationFrame(loop);
})();
</script></body></html>
`;
const handler = async (m, { conn }) => {
  try {
    await conn.relayMessage(m.chat, {
      messageContextInfo: {
        deviceListMetadata: {},
        deviceListMetadataVersion: 2,
        botMetadata: {}
      },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: [{
              messageType: 2,
              messageText: BRAND + ' • Aurora Breaker'
            }],
            unifiedResponse: {
              data: Buffer.from(JSON.stringify({
                response_id: 'itachi-breaker',
                sections: [{
                  view_model: {
                    primitive: {
                      __typename: 'GenAIaeacdsnwHtmlPrimitive',
                      payload: html,
                      trusted_sources: []
                    },
                    __typename: 'GenAISingleLayoutViewModel'
                  }
                }]
              })).toString('base64')
            },
            contextInfo: {
              forwardingScore: 1,
              isForwarded: true,
              forwardedAiBotMessageInfo: {
                botJid: conn.user?.jid || ''
              },
              forwardOrigin: 4
            }
          }
        }
      }
    }, {});
  } catch (e) {
    console.error(e);
    return m.reply(BRAND + ' • Aurora Breaker غير متاح حالياً');
  }
};
handler.command = ['شفق', 'breaker', 'محطم', 'aurora'];
handler.usage = ['شفق'];
handler.category = 'games';
handler.help = ['شفق'];
handler.tags = ['games'];
export default handler;