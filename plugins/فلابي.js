/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Flappy
 */
import { generateWAMessageFromContent, generateMessageIDV2 } from '@whiskeysockets/baileys';
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;touch-action:manipulation}
html,body{background:#0b141a;color:#eef2f7;padding:6px}
#app{max-width:380px;margin:0 auto;background:#111b21;border:1px solid #222d34;border-radius:14px;padding:10px}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 16px Arial;text-align:center;margin:4px 0 8px}
.info{text-align:center;font-size:13px;color:#8696a0;margin-bottom:6px}
canvas{width:100%;aspect-ratio:3/4;background:#87ceeb;border-radius:8px;display:block;touch-action:none;border:2px solid #1f2c34}
.btn{width:100%;margin-top:8px;padding:12px;background:#00a884;border:none;border-radius:8px;font-weight:bold;color:#111;font-size:15px}
.hint{text-align:center;font-size:12px;color:#8696a0;margin-top:6px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">فلابي بيرد 🐦</div>
<div class="info" id="info">نقاط: 0 | أفضل: 0</div>
<canvas id="cv" width="300" height="400"></canvas>
<button class="btn" id="btn">اضغط للطيران / ابدأ</button>
<div class="hint">اضغط على الشاشة أو الزر للقفز</div>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var bird,pipes,score,best=0,alive,started,grav=0.45,lift=-7.2,timer;
try{best=parseInt(localStorage.getItem('itachi_flappy_best')||'0',10)||0;}catch(e){}
function reset(){
  bird={x:70,y:180,vy:0,r:12};
  pipes=[];score=0;alive=true;started=false;
  if(timer)clearInterval(timer);
  draw();
  updateInfo();
}
function updateInfo(){document.getElementById('info').textContent='نقاط: '+score+' | أفضل: '+best;}
function flap(){
  if(!alive){reset();started=true;timer=setInterval(tick,1000/30);bird.vy=lift;return;}
  if(!started){started=true;timer=setInterval(tick,1000/30);}
  bird.vy=lift;
}
function addPipe(){
  var gap=95,top=40+Math.random()*180;
  pipes.push({x:300,top:top,gap:gap,passed:false});
}
function tick(){
  if(!alive||!started)return;
  bird.vy+=grav;bird.y+=bird.vy;
  if(pipes.length===0||pipes[pipes.length-1].x<180)addPipe();
  for(var i=pipes.length-1;i>=0;i--){
    pipes[i].x-=2.6;
    if(!pipes[i].passed&&pipes[i].x+40<bird.x){pipes[i].passed=true;score++;updateInfo();}
    if(pipes[i].x<-50)pipes.splice(i,1);
  }
  // collide
  if(bird.y+bird.r>400||bird.y-bird.r<0)return die();
  for(var j=0;j<pipes.length;j++){
    var p=pipes[j];
    if(bird.x+bird.r>p.x&&bird.x-bird.r<p.x+40){
      if(bird.y-bird.r<p.top||bird.y+bird.r>p.top+p.gap)return die();
    }
  }
  draw();
}
function die(){
  alive=false;clearInterval(timer);
  if(score>best){best=score;try{localStorage.setItem('itachi_flappy_best',String(best));}catch(e){}}
  updateInfo();
  draw();
  ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillRect(0,0,300,400);
  ctx.fillStyle='#fff';ctx.font='bold 22px Arial';ctx.textAlign='center';
  ctx.fillText('انتهت!',150,180);
  ctx.font='14px Arial';ctx.fillText('نقاطك: '+score,150,210);
  ctx.fillText('اضغط للإعادة',150,235);
}
function draw(){
  // sky
  var g=ctx.createLinearGradient(0,0,0,400);
  g.addColorStop(0,'#4ec0ee');g.addColorStop(1,'#87ceeb');
  ctx.fillStyle=g;ctx.fillRect(0,0,300,400);
  // ground
  ctx.fillStyle='#ded895';ctx.fillRect(0,380,300,20);
  ctx.fillStyle='#73bf2e';ctx.fillRect(0,370,300,12);
  // pipes
  for(var i=0;i<pipes.length;i++){
    var p=pipes[i];
    ctx.fillStyle='#2ecc71';
    ctx.fillRect(p.x,0,40,p.top);
    ctx.fillRect(p.x,p.top+p.gap,40,400-(p.top+p.gap));
    ctx.fillStyle='#27ae60';
    ctx.fillRect(p.x-3,p.top-18,46,18);
    ctx.fillRect(p.x-3,p.top+p.gap,46,18);
  }
  // bird
  ctx.fillStyle='#f1c40f';
  ctx.beginPath();ctx.arc(bird.x,bird.y,bird.r,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#2c3e50';
  ctx.beginPath();ctx.arc(bird.x+5,bird.y-3,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e67e22';
  ctx.beginPath();ctx.moveTo(bird.x+10,bird.y);ctx.lineTo(bird.x+18,bird.y+3);ctx.lineTo(bird.x+10,bird.y+6);ctx.fill();
}
cv.addEventListener('pointerdown',function(e){e.preventDefault();flap();});
document.getElementById('btn').onclick=function(){flap();};
reset();
})();
</script></body></html>`;
const handler=async(m,{conn})=>{
 try{await conn.relayMessage(m.chat,{messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},botForwardedMessage:{message:{richResponseMessage:{messageType:1,submessages:[{messageType:2,messageText:BRAND+' • Flappy'}],unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-flappy',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}}}}},{});}
 catch(e){console.error(e);return m.reply(BRAND+' • Flappy غير متاح حالياً');}
};
handler.command = ['فلابي', 'flappy', 'مم'];
handler.usage = ['فلابي'];
handler.category = "games";
handler.help = ['فلابي'];
handler.tags = ['games'];
export default handler;