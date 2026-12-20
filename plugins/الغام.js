/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Minesweeper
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
#grid{display:grid;grid-template-columns:repeat(8,1fr);gap:3px}
.cell{aspect-ratio:1;background:#202c33;border:1px solid #2a3942;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;color:#e9edef}
.cell.open{background:#0e1a22}
.cell.mine{background:#7f1d1d}
.cell.flag{background:#3b2f1a;color:#f59e0b}
.btnrow{display:flex;gap:6px;margin-top:8px}
.btn{flex:1;padding:10px;background:#00a884;border:none;border-radius:8px;font-weight:bold;color:#111}
.btn.sec{background:#202c33;color:#e9edef;border:1px solid #2a3942}
.status{text-align:center;margin-top:6px;font-size:12px;color:#8696a0}
.overlay{position:fixed;inset:0;background:rgba(11,20,26,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:5}
.overlay.hidden{display:none}
.overlay h2{color:#00a884;margin-bottom:8px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">الألغام 💣</div>
<div class="info"><span id="flags">أعلام: 0/10</span><span id="mode">وضع: فتح</span></div>
<div id="grid"></div>
<div class="btnrow">
<button class="btn" id="new">جديد</button>
<button class="btn sec" id="flagBtn">وضع العلم 🚩</button>
</div>
<div class="status" id="st">اضغط لفتح الخلية — أو فعّل وضع العلم</div>
</div>
<div id="ov" class="overlay hidden"><h2 id="ovt"></h2><p id="ovp"></p><button class="btn" style="width:180px;margin-top:12px" id="ova">مرة أخرى</button></div>
<script>
(function(){
var W=8,H=8,MINES=10;
var board=[],open=[],flag=[],alive,flagMode=false,started=false;
var grid=document.getElementById('grid');
var colors=['','#3b82f6','#22c55e','#ef4444','#a855f7','#f59e0b','#06b6d4','#e11d48','#94a3b8'];
function idx(x,y){return y*W+x;}
function inb(x,y){return x>=0&&y>=0&&x<W&&y<H;}
function neighbors(x,y){
  var r=[];
  for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
    if(dx===0&&dy===0)continue;
    var nx=x+dx,ny=y+dy;
    if(inb(nx,ny))r.push([nx,ny]);
  }
  return r;
}
function init(){
  board=new Array(W*H).fill(0);
  open=new Array(W*H).fill(false);
  flag=new Array(W*H).fill(false);
  alive=true;started=false;flagMode=false;
  document.getElementById('mode').textContent='وضع: فتح';
  document.getElementById('ov').classList.add('hidden');
  document.getElementById('st').textContent='اضغط لفتح الخلية — أو فعّل وضع العلم';
  render(true);
  updateFlags();
}
function placeMines(sx,sy){
  var placed=0;
  while(placed<MINES){
    var x=Math.floor(Math.random()*W),y=Math.floor(Math.random()*H);
    if(x===sx&&y===sy)continue;
    var i=idx(x,y);
    if(board[i]===-1)continue;
    board[i]=-1;placed++;
  }
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){
    var i=idx(x,y);if(board[i]===-1)continue;
    var c=0;neighbors(x,y).forEach(function(p){if(board[idx(p[0],p[1])]===-1)c++;});
    board[i]=c;
  }
}
function flood(x,y){
  var stack=[[x,y]];
  while(stack.length){
    var p=stack.pop(),i=idx(p[0],p[1]);
    if(!inb(p[0],p[1])||open[i]||flag[i])continue;
    open[i]=true;
    if(board[i]===0)neighbors(p[0],p[1]).forEach(function(n){stack.push(n);});
  }
}
function checkWin(){
  var need=W*H-MINES,got=0;
  for(var i=0;i<open.length;i++)if(open[i])got++;
  if(got>=need)end(true);
}
function end(win){
  alive=false;
  for(var i=0;i<board.length;i++)if(board[i]===-1)open[i]=true;
  render(false);
  document.getElementById('ov').classList.remove('hidden');
  document.getElementById('ovt').textContent=win?'فوز! 🎉':'انفجار 💥';
  document.getElementById('ovp').textContent=win?'نظفت الحقل من الألغام':'وقعت على لغم';
}
function updateFlags(){
  var c=0;for(var i=0;i<flag.length;i++)if(flag[i])c++;
  document.getElementById('flags').textContent='أعلام: '+c+'/'+MINES;
}
function render(rebuild){
  if(rebuild){
    grid.innerHTML='';
    for(var y=0;y<H;y++)for(var x=0;x<W;x++){
      var d=document.createElement('div');
      d.className='cell';
      d.dataset.x=x;d.dataset.y=y;
      d.addEventListener('pointerdown',function(ev){
        ev.preventDefault();
        click(+this.dataset.x,+this.dataset.y);
      });
      grid.appendChild(d);
    }
  }
  var nodes=grid.children;
  for(var i=0;i<nodes.length;i++){
    var x=i%W,y=(i/W)|0,n=nodes[i];
    n.className='cell';
    if(flag[i]&&!open[i]){n.className='cell flag';n.textContent='🚩';continue;}
    if(!open[i]){n.textContent='';continue;}
    n.classList.add('open');
    if(board[i]===-1){n.classList.add('mine');n.textContent='💣';}
    else if(board[i]===0){n.textContent='';}
    else{n.textContent=String(board[i]);n.style.color=colors[board[i]];}
  }
}
function click(x,y){
  if(!alive)return;
  var i=idx(x,y);
  if(flagMode){
    if(open[i])return;
    flag[i]=!flag[i];updateFlags();render(false);return;
  }
  if(flag[i]||open[i])return;
  if(!started){placeMines(x,y);started=true;}
  if(board[i]===-1){open[i]=true;end(false);return;}
  flood(x,y);render(false);checkWin();
}
document.getElementById('new').onclick=init;
document.getElementById('ova').onclick=init;
document.getElementById('flagBtn').onclick=function(){
  flagMode=!flagMode;
  document.getElementById('mode').textContent=flagMode?'وضع: علم 🚩':'وضع: فتح';
  document.getElementById('st').textContent=flagMode?'اضغط لوضع/إزالة علم':'اضغط لفتح الخلية';
};
init();
})();
</script></body></html>`;
const handler=async(m,{conn})=>{
 try{await conn.relayMessage(m.chat,{messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},botForwardedMessage:{message:{richResponseMessage:{messageType:1,submessages:[{messageType:2,messageText:BRAND+' • Mines'}],unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-mines',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}}}}},{});}
 catch(e){console.error(e);return m.reply(BRAND+' • Mines غير متاح حالياً');}
};
handler.command = ['الغام', 'ألغام', 'mines', 'minesweeper'];
handler.usage = ['الغام'];
handler.category = "games";
handler.help = ['الغام'];
handler.tags = ['games'];
export default handler;