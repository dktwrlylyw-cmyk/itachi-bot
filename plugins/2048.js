/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • 2048
 */
import { Buffer } from 'buffer';
const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';
const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{background:#070d12;color:#eef2f7;padding:6px}
#app{max-width:380px;margin:0 auto;background:linear-gradient(180deg,#13232b,#0d171d);border:1px solid #233741;border-radius:16px;padding:10px;box-shadow:0 0 22px rgba(0,168,132,.18)}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 17px Arial;text-align:center;margin:4px 0 8px}
.info{display:flex;justify-content:space-between;font-size:13px;color:#8fa3ad;margin-bottom:6px}
canvas{width:100%;aspect-ratio:1;display:block;border-radius:12px;border:2px solid #1f3a45;background:#050a0f;touch-action:none}
.pad{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-top:10px;max-width:240px;margin-left:auto;margin-right:auto}
.pad .empty{visibility:hidden}
.k{padding:16px 0;background:linear-gradient(180deg,#2a3d48,#1a2830);border:1px solid #35505e;border-bottom:3px solid #0b1319;border-radius:12px;color:#fff;font-size:22px;font-weight:bold}
.k:active{transform:translateY(2px);border-bottom-width:1px;background:linear-gradient(180deg,#00c79c,#00a884);color:#04130f}
.btn{width:100%;margin-top:10px;padding:12px;background:linear-gradient(180deg,#14d3a6,#00a884);border:none;border-radius:12px;font-weight:bold;color:#06231b;font-size:15px}
.btn:active{transform:scale(.98)}
.status{text-align:center;font-size:12px;color:#8fa3ad;margin-top:8px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">2048 ✨ دمج الأرقام</div>
<div class="info"><span id="score">نقاط: 0</span><span id="best">أفضل: 0</span></div>
<canvas id="cv" width="320" height="320"></canvas>
<div class="pad">
<div class="empty"></div><button class="k" id="bu">▲</button><div class="empty"></div>
<button class="k" id="bl">◀</button><button class="k" id="bd">▼</button><button class="k" id="br">▶</button>
</div>
<div class="status" id="st">اضغط الأسهم لدمج الأرقام المتشابهة</div>
<button class="btn" id="start">لعبة جديدة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var N=4,S=320,P=12,G=9,CS=(S-2*P-G*(N-1))/N;
var PAL=[['#99f6e4','#14b8a6'],['#7dd3fc','#0284c7'],['#a5b4fc','#4f46e5'],['#d8b4fe','#9333ea'],['#f0abfc','#c026d3'],['#fda4af','#e11d48'],['#fdba74','#ea580c'],['#fde047','#ca8a04'],['#bef264','#65a30d'],['#ffffff','#f59e0b'],['#fef08a','#eab308']];
var tiles=[],grid=null,score=0,best=0,over=false,won=false,parts=[],last=0,shake=0;
try{best=parseInt(localStorage.getItem('itachi_2048_best')||'0',10)||0;}catch(e){}
function $(i){return document.getElementById(i);}
function info(){$('score').textContent='نقاط: '+score;$('best').textContent='أفضل: '+best;}
function mk(){var g=[];for(var i=0;i<N;i++){g[i]=[];for(var j=0;j<N;j++)g[i][j]=null;}return g;}
function pos(v){return P+v*(CS+G);}
function add(){
  var e=[];
  for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(!grid[r][c])e.push([r,c]);
  if(!e.length)return;
  var p=e[Math.floor(Math.random()*e.length)];
  var t={v:Math.random()<0.9?2:4,r:p[0],c:p[1],dr:p[0],dc:p[1],sc:0,pop:0,dead:false};
  tiles.push(t);grid[p[0]][p[1]]=t;
}
function reset(){
  tiles=[];grid=mk();score=0;over=false;won=false;parts=[];
  add();add();info();
  $('st').textContent='اضغط الأسهم لدمج الأرقام المتشابهة';
}
function cellOf(d,l,k){
  if(d===0)return[l,k];
  if(d===1)return[l,N-1-k];
  if(d===2)return[k,l];
  return[N-1-k,l];
}
function canMove(){
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){
    if(!grid[r][c])return true;
    if(c+1<N&&grid[r][c+1]&&grid[r][c+1].v===grid[r][c].v)return true;
    if(r+1<N&&grid[r+1][c]&&grid[r+1][c].v===grid[r][c].v)return true;
  }
  return false;
}
function burst(x,y,c){for(var i=0;i<12;i++){var a=Math.random()*6.283,s=1+Math.random()*3;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c:c});}}
function colorOf(v){var i=Math.round(Math.log(v)/Math.LN2)-1;if(i<0)i=0;if(i>=PAL.length)i=PAL.length-1;return PAL[i];}
function move(d){
  if(over||!grid)return;
  var moved=false,gain=0,ng=mk(),merges=[];
  for(var l=0;l<N;l++){
    var list=[];
    for(var k=0;k<N;k++){var p=cellOf(d,l,k);var t=grid[p[0]][p[1]];if(t)list.push(t);}
    var out=[],i=0;
    while(i<list.length){
      if(i+1<list.length&&list[i].v===list[i+1].v){
        var a=list[i],b=list[i+1];
        a.v*=2;a.pop=1;b.dead=true;gain+=a.v;
        out.push({t:a,b:b});i+=2;
      } else {out.push({t:list[i],b:null});i++;}
    }
    for(var idx=0;idx<out.length;idx++){
      var q=cellOf(d,l,idx),o=out[idx];
      if(o.t.r!==q[0]||o.t.c!==q[1]||o.b)moved=true;
      o.t.r=q[0];o.t.c=q[1];
      if(o.b){o.b.r=q[0];o.b.c=q[1];merges.push([q[0],q[1],o.t.v]);}
      ng[q[0]][q[1]]=o.t;
    }
  }
  if(!moved)return;
  grid=ng;score+=gain;
  for(var m=0;m<merges.length;m++){
    burst(pos(merges[m][1])+CS/2,pos(merges[m][0])+CS/2,colorOf(merges[m][2])[0]);
    shake=Math.max(shake,merges[m][2]>=128?5:2);
    if(merges[m][2]>=2048&&!won){won=true;$('st').textContent='🎉 وصلت 2048! كمّل للأعلى';}
  }
  if(score>best){best=score;try{localStorage.setItem('itachi_2048_best',String(best));}catch(e){}}
  add();info();
  if(!canMove()){over=true;$('st').textContent='ما في حركات متاحة — اضغط لعبة جديدة';}
}
function bind(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();f();});}
bind('bl',function(){move(0);});bind('br',function(){move(1);});
bind('bu',function(){move(2);});bind('bd',function(){move(3);});
bind('start',reset);
document.addEventListener('contextmenu',function(e){e.preventDefault();});
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function draw(){
  ctx.save();
  var bg=ctx.createRadialGradient(160,160,20,160,160,230);bg.addColorStop(0,'#13303a');bg.addColorStop(1,'#060d12');
  ctx.fillStyle=bg;ctx.fillRect(0,0,S,S);
  if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){
    ctx.fillStyle='rgba(255,255,255,.055)';rr(pos(c),pos(r),CS,CS,11);ctx.fill();
    ctx.strokeStyle='rgba(120,220,255,.08)';ctx.lineWidth=1;ctx.stroke();
  }
  var sorted=tiles.slice().sort(function(a,b){return (a.dead?0:1)-(b.dead?0:1);});
  for(var i=0;i<sorted.length;i++){
    var t=sorted[i];
    var cx=pos(t.dc)+CS/2,cy=pos(t.dr)+CS/2,sc=t.sc*(1+t.pop*0.16);
    var pal=colorOf(t.v);
    ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);
    if(t.v>=128){ctx.shadowColor=pal[1];ctx.shadowBlur=t.v>=1024?22:14;}
    var g=ctx.createLinearGradient(0,-CS/2,0,CS/2);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);
    ctx.fillStyle=g;rr(-CS/2,-CS/2,CS,CS,11);ctx.fill();
    ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,.22)';rr(-CS/2+4,-CS/2+4,CS-8,CS*0.34,8);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1.5;rr(-CS/2,-CS/2,CS,CS,11);ctx.stroke();
    ctx.fillStyle='#07222a';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+(t.v<100?32:t.v<1000?27:t.v<10000?22:18)+'px Arial';
    ctx.fillText(String(t.v),0,2);
    ctx.restore();
  }
  for(var p=0;p<parts.length;p++){var q=parts[p];ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,2.6*q.l+.6,0,6.283);ctx.fill();}
  ctx.globalAlpha=1;
  ctx.restore();
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
  if(over){
    ctx.fillStyle='rgba(4,9,13,.8)';ctx.fillRect(0,0,S,S);
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 28px Arial';ctx.fillText('انتهت اللعبة',160,150);
    ctx.font='16px Arial';ctx.fillStyle='#9fb4be';ctx.fillText('النقاط: '+score,160,182);
    ctx.textAlign='left';
  }
}
function loop(t){
  requestAnimationFrame(loop);
  var dt=Math.min(50,t-last)/16;last=t;
  var k=Math.min(0.6,0.34*dt);
  for(var i=tiles.length-1;i>=0;i--){
    var a=tiles[i];
    a.dr+=(a.r-a.dr)*k;a.dc+=(a.c-a.dc)*k;
    a.sc+=(1-a.sc)*Math.min(0.6,0.28*dt);
    a.pop*=Math.pow(0.86,dt);
    if(a.dead&&Math.abs(a.r-a.dr)<0.04&&Math.abs(a.c-a.dc)<0.04)tiles.splice(i,1);
  }
  for(var j=parts.length-1;j>=0;j--){var p=parts[j];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.96;p.vy*=0.96;p.l-=0.035*dt;if(p.l<=0)parts.splice(j,1);}
  if(shake>0)shake=Math.max(0,shake-0.5*dt);
  draw();
}
reset();
requestAnimationFrame(loop);
})();
</script></body></html>`;
const handler = async (m,{conn})=>{
  try{
    await conn.relayMessage(m.chat,{
      messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},
      botForwardedMessage:{message:{richResponseMessage:{
        messageType:1,
        submessages:[{messageType:2,messageText:BRAND+' • 2048'}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-2048',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • 2048 غير متاح حالياً');}
};
handler.command = ['2048', 'الفين', 'دمج'];
handler.usage = ['2048'];
handler.category = "games";
handler.help = ['2048'];
handler.tags = ['games'];
export default handler;