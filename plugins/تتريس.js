/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Tetris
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
.info{display:flex;justify-content:space-between;font-size:12px;color:#8fa3ad;margin-bottom:6px}
canvas{width:100%;aspect-ratio:300/440;display:block;border-radius:10px;border:2px solid #1f3a45;background:#050a0f;touch-action:none}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-top:9px}
.k{padding:15px 0;background:linear-gradient(180deg,#2a3d48,#1a2830);border:1px solid #35505e;border-bottom:3px solid #0b1319;border-radius:12px;color:#fff;font-size:20px;font-weight:bold}
.k:active{transform:translateY(2px);border-bottom-width:1px;background:linear-gradient(180deg,#00c79c,#00a884);color:#04130f}
.btn{width:100%;margin-top:9px;padding:12px;background:linear-gradient(180deg,#14d3a6,#00a884);border:none;border-radius:12px;font-weight:bold;color:#06231b;font-size:15px}
.btn:active{transform:scale(.98)}
.status{text-align:center;font-size:12px;color:#8fa3ad;margin-top:7px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">تتريس نيون 🧱</div>
<div class="info"><span id="score">نقاط: 0</span><span id="lv">مستوى: 1</span><span id="best">أفضل: 0</span></div>
<canvas id="cv" width="300" height="440"></canvas>
<div class="g3">
<button class="k" id="bl">◀</button><button class="k" id="bro">⟳</button><button class="k" id="brt">▶</button>
<button class="k" id="bd">▼</button><button class="k" id="bh">⏬</button><button class="k" id="bp">⏸</button>
</div>
<div class="status">⟳ تدوير • ▼ نزول خطوة • ⏬ إسقاط فوري • ⏸ إيقاف</div>
<button class="btn" id="start">ابدأ / إعادة</button>
</div>
<script>
(function(){
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var W=10,H=20,C=22;
var COL={I:['#a5f3fc','#0891b2'],O:['#fef08a','#ca8a04'],T:['#f0abfc','#a21caf'],S:['#bbf7d0','#15803d'],Z:['#fecaca','#b91c1c'],J:['#bfdbfe','#1d4ed8'],L:['#fed7aa','#c2410c']};
var SH={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1],[0,0,0]],S:[[0,1,1],[1,1,0],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]]};
var grid=[],cur=null,nextT=null,bag=[],score=0,lines=0,level=1,over=false,paused=false,started=false,acc=0,last=0,best=0,parts=[],flashes=[],shake=0;
try{best=parseInt(localStorage.getItem('itachi_tetris_best')||'0',10)||0;}catch(e){}
function $(i){return document.getElementById(i);}
function info(){$('score').textContent='نقاط: '+score;$('lv').textContent='مستوى: '+level;$('best').textContent='أفضل: '+best;}
function emptyRow(){var r=[];for(var c=0;c<W;c++)r.push(null);return r;}
function nb(){
  if(!bag.length){
    bag=['I','O','T','S','Z','J','L'];
    for(var i=bag.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=bag[i];bag[i]=bag[j];bag[j]=t;}
  }
  return bag.pop();
}
function rot(m){var n=m.length,r=[];for(var i=0;i<n;i++){r[i]=[];for(var j=0;j<n;j++)r[i][j]=m[n-1-j][i];}return r;}
function hit(m,x,y){
  for(var i=0;i<m.length;i++)for(var j=0;j<m.length;j++){
    if(!m[i][j])continue;
    var gx=x+j,gy=y+i;
    if(gx<0||gx>=W||gy>=H)return true;
    if(gy>=0&&grid[gy][gx])return true;
  }
  return false;
}
function spawn(){
  var t=nextT||nb();nextT=nb();
  var m=SH[t];
  cur={t:t,m:m,x:Math.floor((W-m.length)/2),y:t==='I'?-1:0};
  if(hit(cur.m,cur.x,cur.y))end();
}
function end(){
  over=true;
  if(score>best){best=score;try{localStorage.setItem('itachi_tetris_best',String(best));}catch(e){}}
  info();
}
function reset(){
  grid=[];for(var r=0;r<H;r++)grid.push(emptyRow());
  score=0;lines=0;level=1;over=false;paused=false;started=true;acc=0;parts=[];flashes=[];bag=[];nextT=null;
  spawn();info();
}
function burst(x,y,c){for(var i=0;i<5;i++)parts.push({x:x,y:y,vx:(Math.random()-.5)*5,vy:(Math.random()-.8)*4,l:1,c:c});}
function lock(){
  var m=cur.m;
  for(var i=0;i<m.length;i++)for(var j=0;j<m.length;j++){
    if(!m[i][j])continue;
    var gy=cur.y+i,gx=cur.x+j;
    if(gy<0){end();return;}
    grid[gy][gx]=cur.t;
  }
  var full=[];
  for(var r=0;r<H;r++){var ok=true;for(var c=0;c<W;c++)if(!grid[r][c]){ok=false;break;}if(ok)full.push(r);}
  if(full.length){
    for(var q=0;q<full.length;q++){
      var rr_=full[q];flashes.push({y:rr_,t:1});
      for(var c2=0;c2<W;c2++)burst(c2*C+C/2,rr_*C+C/2,COL[grid[rr_][c2]][0]);
    }
    grid=grid.filter(function(row,idx){return full.indexOf(idx)<0;});
    while(grid.length<H)grid.unshift(emptyRow());
    lines+=full.length;
    score+=[0,100,300,500,800][full.length]*level;
    level=1+Math.floor(lines/10);
    shake=full.length>=4?12:4;
  } else shake=2;
  info();spawn();
}
function step(){if(!hit(cur.m,cur.x,cur.y+1))cur.y++;else lock();}
function act(f){if(!started||over||paused||!cur)return;f();}
function mv(dx){act(function(){if(!hit(cur.m,cur.x+dx,cur.y))cur.x+=dx;});}
function rotate(){act(function(){
  var r=rot(cur.m),ks=[0,-1,1,-2,2];
  for(var i=0;i<ks.length;i++){if(!hit(r,cur.x+ks[i],cur.y)){cur.m=r;cur.x+=ks[i];return;}}
});}
function soft(){act(function(){if(!hit(cur.m,cur.x,cur.y+1)){cur.y++;score+=1;info();}else lock();acc=0;});}
function hard(){act(function(){
  var d=0;while(!hit(cur.m,cur.x,cur.y+1)){cur.y++;d++;}
  score+=d*2;lock();acc=0;
});}
function pause(){if(!started||over)return;paused=!paused;}
function bind(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();f();});}
bind('bl',function(){mv(-1);});bind('brt',function(){mv(1);});bind('bro',rotate);
bind('bd',soft);bind('bh',hard);bind('bp',pause);bind('start',reset);
document.addEventListener('contextmenu',function(e){e.preventDefault();});
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function blk(x,y,t,a,s){
  var c=COL[t],g=ctx.createLinearGradient(x,y,x,y+s);
  g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);
  ctx.globalAlpha=a;ctx.fillStyle=g;rr(x+1,y+1,s-2,s-2,s*0.2);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x+s*0.16,y+s*0.14,s*0.58,s*0.12);
  ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x+s*0.14,y+s*0.14,s*0.12,s*0.58);
  ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1;rr(x+1.5,y+1.5,s-3,s-3,s*0.2);ctx.stroke();
  ctx.globalAlpha=1;
}
function draw(){
  var g=ctx.createLinearGradient(0,0,0,440);g.addColorStop(0,'#0e1e29');g.addColorStop(1,'#05090e');
  ctx.fillStyle=g;ctx.fillRect(0,0,300,440);
  ctx.save();
  if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  var bg=ctx.createLinearGradient(0,0,0,440);bg.addColorStop(0,'#0a1620');bg.addColorStop(1,'#070e15');
  ctx.fillStyle=bg;ctx.fillRect(0,0,220,440);
  ctx.strokeStyle='rgba(120,200,255,.07)';ctx.lineWidth=1;
  for(var i=1;i<W;i++){ctx.beginPath();ctx.moveTo(i*C+.5,0);ctx.lineTo(i*C+.5,440);ctx.stroke();}
  for(var j=1;j<H;j++){ctx.beginPath();ctx.moveTo(0,j*C+.5);ctx.lineTo(220,j*C+.5);ctx.stroke();}
  for(var r=0;r<H;r++)for(var c=0;c<W;c++)if(grid[r]&&grid[r][c])blk(c*C,r*C,grid[r][c],1,C);
  if(cur&&!over){
    var gy=cur.y;while(!hit(cur.m,cur.x,gy+1))gy++;
    for(var a=0;a<cur.m.length;a++)for(var b=0;b<cur.m.length;b++)if(cur.m[a][b]){
      var px=(cur.x+b)*C,py=(gy+a)*C;
      ctx.strokeStyle=COL[cur.t][0];ctx.globalAlpha=.45;ctx.lineWidth=1.5;rr(px+2,py+2,C-4,C-4,4);ctx.stroke();ctx.globalAlpha=1;
    }
    for(var a2=0;a2<cur.m.length;a2++)for(var b2=0;b2<cur.m.length;b2++)if(cur.m[a2][b2]){
      if(cur.y+a2>=0)blk((cur.x+b2)*C,(cur.y+a2)*C,cur.t,1,C);
    }
  }
  for(var f=0;f<flashes.length;f++){ctx.fillStyle='rgba(255,255,255,'+(flashes[f].t*0.8)+')';ctx.fillRect(0,flashes[f].y*C,220,C);}
  for(var p=0;p<parts.length;p++){var q=parts[p];ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,3,3);}
  ctx.globalAlpha=1;
  ctx.shadowColor='#00a884';ctx.shadowBlur=10;ctx.strokeStyle='#00a884';ctx.lineWidth=2;ctx.strokeRect(1,1,218,438);ctx.shadowBlur=0;
  ctx.restore();
  // side panel
  ctx.fillStyle='#0c1a23';rr(226,6,70,86,10);ctx.fill();ctx.strokeStyle='#1f3a45';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#8fa3ad';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('التالي',261,24);
  if(nextT){
    var m=SH[nextT],mnx=9,mxx=-1,mny=9,mxy=-1;
    for(var y=0;y<m.length;y++)for(var x=0;x<m.length;x++)if(m[y][x]){if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(y<mny)mny=y;if(y>mxy)mxy=y;}
    var s=15,w=(mxx-mnx+1)*s,h=(mxy-mny+1)*s,ox=261-w/2,oy=58-h/2+4;
    for(var y2=mny;y2<=mxy;y2++)for(var x2=mnx;x2<=mxx;x2++)if(m[y2][x2])blk(ox+(x2-mnx)*s,oy+(y2-mny)*s,nextT,1,s);
  }
  ctx.fillStyle='#0c1a23';rr(226,102,70,76,10);ctx.fill();ctx.strokeStyle='#1f3a45';ctx.stroke();
  ctx.fillStyle='#8fa3ad';ctx.font='bold 11px Arial';ctx.fillText('خطوط',261,120);
  ctx.fillStyle='#fff';ctx.font='bold 22px Arial';ctx.fillText(String(lines),261,146);
  ctx.fillStyle='#8fa3ad';ctx.font='bold 11px Arial';ctx.fillText('مستوى',261,164);
  ctx.fillStyle='#00d9a8';ctx.font='bold 13px Arial';ctx.fillText(String(level),261,176);
  ctx.textAlign='left';
  if(!started||paused||over){
    ctx.fillStyle='rgba(4,9,13,.78)';ctx.fillRect(0,0,220,440);
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 24px Arial';
    ctx.fillText(over?'انتهت اللعبة':paused?'متوقف مؤقتاً':'تتريس نيون',110,205);
    ctx.font='14px Arial';ctx.fillStyle='#9fb4be';
    ctx.fillText(over?('النقاط: '+score):paused?'اضغط ⏸ للمتابعة':'اضغط ابدأ',110,235);
    ctx.textAlign='left';
  }
}
function loop(t){
  requestAnimationFrame(loop);
  var dt=Math.min(50,t-last);last=t;
  if(started&&!over&&!paused&&cur){
    acc+=dt;var iv=Math.max(90,820-(level-1)*65);
    if(acc>=iv){acc=0;step();}
  }
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;p.vy+=0.18*dt/16;p.l-=0.03*dt/16;if(p.l<=0)parts.splice(i,1);}
  for(var j=flashes.length-1;j>=0;j--){flashes[j].t-=0.06*dt/16;if(flashes[j].t<=0)flashes.splice(j,1);}
  if(shake>0)shake=Math.max(0,shake-0.6*dt/16);
  draw();
}
grid=[];for(var r0=0;r0<H;r0++)grid.push(emptyRow());
nextT=nb();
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
        submessages:[{messageType:2,messageText:BRAND+' • Tetris'}],
        unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-tetris',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},
        contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}
      }}}
    },{});
  }catch(e){console.error(e);return m.reply(BRAND+' • Tetris غير متاح حالياً');}
};
handler.command = ['تتريس', 'tetris', 'تتريز'];
handler.usage = ['تتريس'];
handler.category = "games";
handler.help = ['تتريس'];
handler.tags = ['games'];
export default handler;