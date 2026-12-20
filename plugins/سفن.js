/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Battleship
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
.title{font:900 16px Arial;text-align:center;margin:4px 0 6px}
.sub{text-align:center;font-size:12px;color:#8696a0;margin-bottom:6px}
.board{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin-bottom:8px}
.cell{aspect-ratio:1;background:#0e2a3a;border:1px solid #1a3a4a;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px}
.cell.ship{background:#1e4d3a}
.cell.hit{background:#7f1d1d}
.cell.miss{background:#1e293b;color:#64748b}
.cell.sunk{background:#991b1b}
.btn{width:100%;padding:10px;background:#00a884;border:none;border-radius:8px;font-weight:bold;color:#111;margin-top:4px}
.row{display:flex;gap:6px}
.row .btn{background:#202c33;color:#e9edef;border:1px solid #2a3942}
.status{text-align:center;font-size:12px;color:#8696a0;margin:6px 0}
.overlay{position:fixed;inset:0;background:rgba(11,20,26,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:5}
.overlay.hidden{display:none}
.overlay h2{color:#00a884;margin-bottom:8px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">حرب السفن 🚢</div>
<div class="sub" id="phase">ضع سفنك (اضغط خلايا) ثم ابدأ</div>
<div class="status" id="st">سفن متبقية للوضع: 3</div>
<div class="board" id="mine"></div>
<div class="sub">ساحتك</div>
<div class="board" id="enemy"></div>
<div class="sub">ساحة الخصم — اضغط لتطلق</div>
<div class="row">
<button class="btn" id="rot">تدوير: أفقي</button>
<button class="btn" id="reset">إعادة</button>
</div>
<button class="btn" id="start" style="margin-top:8px">بدء المعركة</button>
</div>
<div id="ov" class="overlay hidden"><h2 id="ovt"></h2><button class="btn" style="width:180px;margin-top:12px" id="ova">مرة أخرى</button></div>
<script>
(function(){
var N=8, SHIPS=[3,3,2], horiz=true, phase='place', placeIdx=0;
var myShips=[], myHits=[], enemyShips=[], enemyHits=[], enemySeen=[];
var mine=document.getElementById('mine'), enemy=document.getElementById('enemy');
function key(x,y){return y*N+x;}
function inb(x,y){return x>=0&&y>=0&&x<N&&y<N;}
function canPlace(cells,x,y,len,h,occupy){
  var list=[];
  for(var i=0;i<len;i++){
    var cx=h?x+i:x, cy=h?y:y+i;
    if(!inb(cx,cy))return null;
    if(occupy[key(cx,cy)])return null;
    list.push([cx,cy]);
  }
  return list;
}
function buildOccupy(ships){
  var o=new Array(N*N).fill(false);
  ships.forEach(function(s){s.forEach(function(p){o[key(p[0],p[1])]=true;});});
  return o;
}
function randomFleet(){
  var ships=[], occ=new Array(N*N).fill(false);
  SHIPS.forEach(function(len){
    var ok=false,guard=0;
    while(!ok&&guard++<200){
      var h=Math.random()<0.5, x=Math.floor(Math.random()*N), y=Math.floor(Math.random()*N);
      var list=canPlace(null,x,y,len,h,occ);
      if(list){list.forEach(function(p){occ[key(p[0],p[1])]=true;});ships.push(list);ok=true;}
    }
  });
  return ships;
}
function init(){
  myShips=[];myHits=new Array(N*N).fill(0);enemyHits=new Array(N*N).fill(0);enemySeen=new Array(N*N).fill(false);
  enemyShips=randomFleet();phase='place';placeIdx=0;horiz=true;
  document.getElementById('rot').textContent='تدوير: أفقي';
  document.getElementById('phase').textContent='ضع سفنك (اضغط خلايا) ثم ابدأ';
  document.getElementById('st').textContent='سفن متبقية للوضع: '+SHIPS.length;
  document.getElementById('start').style.display='block';
  document.getElementById('ov').classList.add('hidden');
  render();
}
function render(){
  var myOcc=buildOccupy(myShips);
  mine.innerHTML='';enemy.innerHTML='';
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){
    var i=key(x,y);
    var a=document.createElement('div');a.className='cell';
    if(myOcc[i])a.classList.add('ship');
    if(myHits[i]===1){a.classList.add('hit');a.textContent='💥';}
    if(myHits[i]===2){a.classList.add('miss');a.textContent='•';}
    a.dataset.x=x;a.dataset.y=y;
    a.addEventListener('pointerdown',function(ev){ev.preventDefault();onMine(+this.dataset.x,+this.dataset.y);});
    mine.appendChild(a);

    var b=document.createElement('div');b.className='cell';
    if(enemyHits[i]===1){b.classList.add('hit');b.textContent='💥';}
    else if(enemyHits[i]===2){b.classList.add('miss');b.textContent='•';}
    b.dataset.x=x;b.dataset.y=y;
    b.addEventListener('pointerdown',function(ev){ev.preventDefault();onEnemy(+this.dataset.x,+this.dataset.y);});
    enemy.appendChild(b);
  }
}
function onMine(x,y){
  if(phase!=='place'||placeIdx>=SHIPS.length)return;
  var occ=buildOccupy(myShips);
  var list=canPlace(null,x,y,SHIPS[placeIdx],horiz,occ);
  if(!list){document.getElementById('st').textContent='لا يمكن الوضع هنا';return;}
  myShips.push(list);placeIdx++;
  document.getElementById('st').textContent=placeIdx>=SHIPS.length?'اضغط بدء المعركة':'سفن متبقية: '+(SHIPS.length-placeIdx);
  render();
}
function shipHit(ships,x,y){
  for(var s=0;s<ships.length;s++){
    for(var i=0;i<ships[s].length;i++){
      if(ships[s][i][0]===x&&ships[s][i][1]===y)return s;
    }
  }
  return -1;
}
function isSunk(ships,hits,s){
  return ships[s].every(function(p){return hits[key(p[0],p[1])]===1;});
}
function allSunk(ships,hits){
  for(var s=0;s<ships.length;s++)if(!isSunk(ships,hits,s))return false;
  return true;
}
function onEnemy(x,y){
  if(phase!=='battle')return;
  var i=key(x,y);
  if(enemySeen[i])return;
  enemySeen[i]=true;
  var s=shipHit(enemyShips,x,y);
  if(s>=0){enemyHits[i]=1;document.getElementById('st').textContent=isSunk(enemyShips,enemyHits,s)?'أغرقت سفينة!':'إصابة!';}
  else{enemyHits[i]=2;document.getElementById('st').textContent='خطأ';}
  render();
  if(allSunk(enemyShips,enemyHits))return end(true);
  setTimeout(aiTurn,350);
}
function aiTurn(){
  if(phase!=='battle')return;
  var opts=[];
  for(var i=0;i<N*N;i++)if(myHits[i]===0)opts.push(i);
  if(!opts.length)return;
  var i=opts[Math.floor(Math.random()*opts.length)];
  var x=i%N,y=(i/N)|0;
  var s=shipHit(myShips,x,y);
  if(s>=0){myHits[i]=1;document.getElementById('st').textContent='الخصم أصاب سفينتك!';}
  else{myHits[i]=2;document.getElementById('st').textContent='الخصم أخطأ';}
  render();
  if(allSunk(myShips,myHits))end(false);
}
function end(win){
  phase='end';
  document.getElementById('ov').classList.remove('hidden');
  document.getElementById('ovt').textContent=win?'انتصار بحري! ⚓':'غرق أسطولك 💔';
}
document.getElementById('rot').onclick=function(){
  horiz=!horiz;this.textContent=horiz?'تدوير: أفقي':'تدوير: عمودي';
};
document.getElementById('reset').onclick=init;
document.getElementById('ova').onclick=init;
document.getElementById('start').onclick=function(){
  if(placeIdx<SHIPS.length){document.getElementById('st').textContent='ضع كل السفن أولاً';return;}
  phase='battle';this.style.display='none';
  document.getElementById('phase').textContent='المعركة بدأت — اضرب ساحة الخصم';
  document.getElementById('st').textContent='دورك';
};
init();
})();
</script></body></html>`;
const handler=async(m,{conn})=>{
 try{await conn.relayMessage(m.chat,{messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},botForwardedMessage:{message:{richResponseMessage:{messageType:1,submessages:[{messageType:2,messageText:BRAND+' • Battleship'}],unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-battleship',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}}}}},{});}
 catch(e){console.error(e);return m.reply(BRAND+' • Battleship غير متاح حالياً');}
};
handler.command = ['سفن', 'حرب_السفن', 'battleship', 'ships'];
handler.usage = ['سفن'];
handler.category = "games";
handler.help = ['سفن'];
handler.tags = ['games'];
export default handler;