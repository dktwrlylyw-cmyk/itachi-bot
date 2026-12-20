/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Snake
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
.info{display:flex;justify-content:space-between;font-size:12px;color:#8696a0;margin-bottom:6px}
canvas{width:100%;aspect-ratio:1;background:#0b141a;border:2px solid #1f2c34;border-radius:8px;display:block;touch-action:none}
.pad{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px;max-width:220px;margin-left:auto;margin-right:auto}
.pad .empty{visibility:hidden}
.pad button{padding:14px;background:#202c33;border:1px solid #2a3942;border-radius:8px;color:#fff;font-size:18px;font-weight:bold}
.pad button:active{background:#00a884;color:#111}
.btn{width:100%;margin-top:8px;padding:10px;background:#00a884;border:none;border-radius:8px;font-weight:bold;color:#111}
.status{text-align:center;font-size:12px;color:#8696a0;margin-top:6px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">الثعبان 🐍</div>
<div class="info"><span id="score">نقاط: 0</span><span id="best">أفضل: 0</span></div>
<canvas id="cv" width="320" height="320"></canvas>
<div class="pad">
<div class="empty"></div><button id="up">▲</button><div class="empty"></div>
<button id="left">◀</button><button id="down">▼</button><button id="right">▶</button>
</div>
<div class="status" id="st">تحرك بالأسهم — لا تصطدم</div>
<button class="btn" id="start">ابدأ / إعادة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var GS=16,CELL=20,snake,dir,nextDir,food,score,alive,timer,best=0;
try{best=parseInt(localStorage.getItem('itachi_snake_best')||'0',10)||0;}catch(e){}
document.getElementById('best').textContent='أفضل: '+best;
function rndFood(){
  while(true){
    var f={x:Math.floor(Math.random()*GS),y:Math.floor(Math.random()*GS)};
    if(!snake.some(function(s){return s.x===f.x&&s.y===f.y;}))return f;
  }
}
function reset(){
  snake=[{x:8,y:8},{x:7,y:8},{x:6,y:8}];
  dir=nextDir={x:1,y:0};score=0;alive=true;
  food=rndFood();
  document.getElementById('score').textContent='نقاط: 0';
  document.getElementById('st').textContent='تحرك بالأسهم — لا تصطدم';
  if(timer)clearInterval(timer);
  timer=setInterval(tick,140);
  draw();
}
function setDir(x,y){
  if(!alive)return;
  if(dir.x+x===0&&dir.y+y===0)return;
  nextDir={x:x,y:y};
}
document.getElementById('up').onclick=function(){setDir(0,-1);};
document.getElementById('down').onclick=function(){setDir(0,1);};
document.getElementById('left').onclick=function(){setDir(-1,0);};
document.getElementById('right').onclick=function(){setDir(1,0);};
var sx=0,sy=0;
cv.addEventListener('pointerdown',function(e){sx=e.clientX;sy=e.clientY;});
cv.addEventListener('pointerup',function(e){
  var dx=e.clientX-sx,dy=e.clientY-sy;
  if(Math.abs(dx)<20&&Math.abs(dy)<20)return;
  if(Math.abs(dx)>Math.abs(dy))setDir(dx>0?1:-1,0);else setDir(0,dy>0?1:-1);
});
function tick(){
  if(!alive)return;
  dir=nextDir;
  var h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
  if(h.x<0||h.y<0||h.x>=GS||h.y>=GS||snake.some(function(s){return s.x===h.x&&s.y===h.y;})){
    alive=false;clearInterval(timer);
    document.getElementById('st').textContent='انتهت! النقاط: '+score;
    if(score>best){best=score;try{localStorage.setItem('itachi_snake_best',String(best));}catch(e){}
      document.getElementById('best').textContent='أفضل: '+best;}
    draw();return;
  }
  snake.unshift(h);
  if(h.x===food.x&&h.y===food.y){
    score++;document.getElementById('score').textContent='نقاط: '+score;food=rndFood();
  } else snake.pop();
  draw();
}
function draw(){
  ctx.fillStyle='#0b141a';ctx.fillRect(0,0,320,320);
  for(var y=0;y<GS;y++)for(var x=0;x<GS;x++){
    ctx.fillStyle=(x+y)%2? '#12202a':'#0e1a22';
    ctx.fillRect(x*CELL,y*CELL,CELL,CELL);
  }
  ctx.fillStyle='#ef4444';
  ctx.beginPath();ctx.arc(food.x*CELL+CELL/2,food.y*CELL+CELL/2,7,0,Math.PI*2);ctx.fill();
  for(var i=0;i<snake.length;i++){
    ctx.fillStyle=i===0?'#00a884':'#128c7e';
    ctx.fillRect(snake[i].x*CELL+1,snake[i].y*CELL+1,CELL-2,CELL-2);
  }
}
document.getElementById('start').onclick=reset;
reset();
})();
</script></body></html>`;
const handler = async (m,{conn})=>{
  try{
    await conn.relayMessage(m.chat,{
      messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},
      botForwardedMessage:{message:{richResponseMessage:{
        messageType:1,
        submessages:[{messageType:2,messageText:BRAND+' • Snake'}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-snake',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • Snake غير متاح حالياً');}
};
handler.command = ['ثعبان', 'snake', 'سنيك'];
handler.usage = ['ثعبان'];
handler.category = "games";
handler.help = ['ثعبان'];
handler.tags = ['games'];
export default handler;