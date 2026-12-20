/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • Memory: Legends
 * لعبة ذاكرة البطاقات — نسخة أسطورية (لمس)
 */
import { Buffer } from 'buffer';

const BRAND = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';

const html = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{width:100%;min-height:100%;background:#07040f;color:#f3ecff;padding:6px;overflow-x:hidden}
#bgfx{position:fixed;inset:0;z-index:0;pointer-events:none}
#app{position:relative;z-index:1;max-width:400px;margin:0 auto;background:linear-gradient(180deg,rgba(32,16,56,.92),rgba(12,8,24,.96));border:1px solid #5a3c9c;border-radius:18px;padding:12px;box-shadow:0 0 36px rgba(251,191,36,.18),inset 0 0 40px rgba(120,60,220,.12)}
.brand{font:900 12px Arial;color:#00e0a8;margin-bottom:2px}
.title{font:900 19px Arial;text-align:center;margin:2px 0 8px;background:linear-gradient(90deg,#fbbf24,#f472b6,#a78bfa,#38bdf8);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 18px rgba(251,191,36,.35);letter-spacing:.5px}
.info{display:flex;justify-content:space-between;font-size:11.5px;color:#c9b8f0;margin-bottom:8px;padding:0 2px}
.info b{color:#fbbf24}
.combo{text-align:center;font:900 13px Arial;color:#fb923c;height:16px;margin-bottom:4px;opacity:0;transition:opacity .2s;text-shadow:0 0 10px rgba(251,146,60,.6)}
.combo.show{opacity:1}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;perspective:600px}
.cell{aspect-ratio:1}
.card{position:relative;width:100%;height:100%;cursor:pointer;transform-style:preserve-3d;transition:transform .42s cubic-bezier(.2,.9,.3,1.3)}
.card.open,.card.done{transform:rotateY(180deg)}
.face{position:absolute;inset:0;backface-visibility:hidden;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:26px}
.back{background:linear-gradient(145deg,#2a1a4a,#1a1030);border:1px solid #6d4bc9;box-shadow:inset 0 0 10px rgba(167,139,250,.35),0 2px 6px rgba(0,0,0,.4)}
.back::after{content:'✦';color:#a78bfa;font-size:18px;text-shadow:0 0 8px rgba(167,139,250,.8);animation:tw 2.4s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.5;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
.front{background:linear-gradient(145deg,#3a2a66,#241848);border:1px solid #fbbf24;transform:rotateY(180deg);box-shadow:0 0 14px rgba(251,191,36,.25)}
.card.done .front{background:linear-gradient(145deg,#153a2e,#0e2822);border-color:#00e0a8;box-shadow:0 0 16px rgba(0,224,168,.45)}
.card.wrong .front{animation:shake .4s}
@keyframes shake{20%{transform:rotateY(180deg) translateX(-4px)}40%{transform:rotateY(180deg) translateX(4px)}60%{transform:rotateY(180deg) translateX(-3px)}80%{transform:rotateY(180deg) translateX(3px)}}
.status{text-align:center;margin-top:9px;font-size:12.5px;color:#c9b8f0;background:rgba(255,255,255,.04);padding:7px;border-radius:8px;border:1px solid rgba(167,139,250,.25)}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}
.btn{padding:11px;background:linear-gradient(180deg,#fbbf24,#d97706);border:none;border-radius:10px;font-weight:bold;color:#2a1500;font-size:13.5px}
.btn.alt{background:linear-gradient(180deg,#3a2a66,#241848);color:#e8dcff;border:1px solid #6d4bc9}
.btn:active{transform:scale(.97)}
.overlay{position:fixed;inset:0;background:rgba(5,2,14,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9;text-align:center;padding:20px}
.overlay.hidden{display:none}
.overlay h2{font:900 26px Arial;background:linear-gradient(90deg,#fbbf24,#f472b6,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 20px rgba(251,191,36,.4);margin-bottom:10px}
.stars{font-size:34px;letter-spacing:6px;margin-bottom:10px}
.stars span{opacity:.25;text-shadow:none}
.stars span.on{opacity:1;text-shadow:0 0 14px rgba(251,191,36,.8)}
#winText{color:#d6cdf0;font-size:14px;margin-bottom:4px}
#bestText{color:#9fe0c8;font-size:12.5px;margin-bottom:14px}
</style></head><body>
<canvas id="bgfx"></canvas>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">ذاكرة الأساطير 🏆</div>
<div class="info"><span>⏱ <b id="time">00:00</b></span><span>🔁 حركات: <b id="moves">0</b></span><span>👑 أفضل: <b id="best">-</b></span></div>
<div class="combo" id="combo"></div>
<div class="grid" id="grid"></div>
<div class="status" id="status">افتح بطاقتين متطابقتين لتكشف الرمز الأسطوري ✦</div>
<div class="g2"><button class="btn alt" id="mute">🔊 الصوت</button><button class="btn" id="restart">لعبة جديدة</button></div>
</div>
<div id="win" class="overlay hidden">
<h2>أسطورة! 🏆</h2>
<div class="stars" id="stars"><span>⭐</span><span>⭐</span><span>⭐</span></div>
<p id="winText"></p>
<p id="bestText"></p>
<button class="btn" style="width:220px" id="again">العب مرة أخرى</button>
</div>
<script>
(function(){
var SYM=['👑','💎','⚔️','🔥','🐉','🦅','🌟','⚡'];
var cards=[],flipped=[],lock=false,moves=0,pairs=0,combo=0,bestCombo=0;
var started=false,tStart=0,tNow=0,timerId=null;
var muted=false,best=null;
try{var sv=localStorage.getItem('itachi_memory_best');if(sv)best=JSON.parse(sv);}catch(e){}
var grid=document.getElementById('grid');
var movesEl=document.getElementById('moves');
var timeEl=document.getElementById('time');
var bestEl=document.getElementById('best');
var comboEl=document.getElementById('combo');
var status=document.getElementById('status');
var win=document.getElementById('win');
function fmtT(s){var m=Math.floor(s/60),ss=s%60;return (m<10?'0':'')+m+':'+(ss<10?'0':'')+ss;}
function updBest(){bestEl.textContent=best?best.moves+' حركة':'-';}
updBest();
// ---------- audio ----------
var AC=null,master=null;
function initAudio(){ if(!AC){ try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.22;master.connect(AC.destination);}catch(e){} } if(AC&&AC.state==='suspended')try{AC.resume();}catch(e){} }
function tone(f,d,type,v,f2,when){ if(!AC||muted)return; try{ var t=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain(); o.type=type||'sine';o.frequency.setValueAtTime(f,t); if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02); }catch(e){} }
function arp(notes,dt,type,v){ if(!AC)return; var t=AC.currentTime; for(var i=0;i<notes.length;i++)tone(notes[i],dt*1.6,type||'sine',v||.28,null,t+i*dt); }
function sFlip(){tone(520,.08,'triangle',.18,680);}
function sMatch(){arp([660,880,1100],.07,'sine',.26);}
function sWrong(){tone(180,.22,'sawtooth',.2,90);}
function sWin(){arp([523,659,784,1047,1319],.11,'sine',.3);}
document.getElementById('mute').addEventListener('pointerdown',function(e){e.preventDefault();initAudio();muted=!muted;document.getElementById('mute').textContent=muted?'🔇 كاتم':'🔊 الصوت';});
// ---------- cosmic background ----------
var bc=document.getElementById('bgfx'),bctx=bc.getContext('2d'),stars=[];
function rsz(){bc.width=innerWidth;bc.height=innerHeight;}
rsz();addEventListener('resize',rsz);
for(var i=0;i<70;i++)stars.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.6+.4,p:Math.random()*6,s:.3+Math.random()*.6});
function bgLoop(){
  requestAnimationFrame(bgLoop);
  bctx.clearRect(0,0,bc.width,bc.height);
  var t=performance.now()/1000;
  for(var i=0;i<stars.length;i++){
    var s=stars[i];
    s.y+=s.s*0.15;
    if(s.y>bc.height)s.y=-4;
    var a=.3+.5*Math.abs(Math.sin(t*1.2+s.p));
    bctx.fillStyle='rgba(200,170,255,'+a+')';
    bctx.beginPath();bctx.arc(s.x,s.y,s.r,0,6.283);bctx.fill();
  }
}
bgLoop();
function confetti(){
  var parts=[];
  for(var i=0;i<70;i++)parts.push({x:bc.width/2,y:bc.height*0.35,vx:(Math.random()-.5)*7,vy:-Math.random()*6-2,g:.18,l:1,c:['#fbbf24','#f472b6','#a78bfa','#38bdf8','#34d399'][i%5],r:2+Math.random()*2.5});
  var id=setInterval(function(){
    bctx.save();
    for(var i=parts.length-1;i>=0;i--){
      var p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l-=.012;
      if(p.l<=0){parts.splice(i,1);continue;}
      bctx.globalAlpha=Math.max(0,p.l);bctx.fillStyle=p.c;bctx.fillRect(p.x,p.y,p.r*2,p.r*2);
    }
    bctx.restore();
    if(parts.length===0)clearInterval(id);
  },16);
}
// ---------- game ----------
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function startTimer(){
  stopTimer();tStart=Date.now();tNow=0;timeEl.textContent='00:00';
  timerId=setInterval(function(){tNow=Math.floor((Date.now()-tStart)/1000);timeEl.textContent=fmtT(tNow);},250);
}
function init(){
  cards=shuffle(SYM.concat(SYM).map(function(e,i){return {id:i,emoji:e,open:false,done:false};}));
  flipped=[];lock=false;moves=0;pairs=0;combo=0;bestCombo=0;started=false;
  stopTimer();timeEl.textContent='00:00';
  movesEl.textContent='0';
  comboEl.classList.remove('show');
  status.textContent='افتح بطاقتين متطابقتين لتكشف الرمز الأسطوري ✦';
  win.classList.add('hidden');
  grid.innerHTML='';
  cards.forEach(function(c,idx){
    var cell=document.createElement('div');cell.className='cell';
    var card=document.createElement('div');card.className='card';card.dataset.i=idx;
    var back=document.createElement('div');back.className='face back';
    var front=document.createElement('div');front.className='face front';front.textContent=c.emoji;
    card.appendChild(back);card.appendChild(front);cell.appendChild(card);grid.appendChild(cell);
    card.addEventListener('pointerdown',function(ev){ev.preventDefault();initAudio();tap(idx);});
  });
}
function cardEl(i){return grid.children[i].firstChild;}
function tap(i){
  if(lock)return;
  var c=cards[i];
  if(c.open||c.done)return;
  if(!started){started=true;startTimer();}
  c.open=true;cardEl(i).classList.add('open');sFlip();
  flipped.push(i);
  if(flipped.length<2)return;
  moves++;movesEl.textContent=moves;
  lock=true;
  var a=cards[flipped[0]],b=cards[flipped[1]];
  if(a.emoji===b.emoji){
    a.done=b.done=true;
    cardEl(flipped[0]).classList.add('done');cardEl(flipped[1]).classList.add('done');
    pairs++;combo++;if(combo>bestCombo)bestCombo=combo;
    sMatch();
    if(combo>=2){comboEl.textContent='🔥 كومبو x'+combo;comboEl.classList.add('show');}
    flipped=[];lock=false;
    if(pairs===SYM.length)finish();
  } else {
    combo=0;comboEl.classList.remove('show');
    cardEl(flipped[0]).classList.add('wrong');cardEl(flipped[1]).classList.add('wrong');
    sWrong();status.textContent='غير متطابقين، حاول تذكّر مكانهم ✦';
    setTimeout(function(){
      a.open=b.open=false;
      cardEl(flipped[0]).classList.remove('open','wrong');
      cardEl(flipped[1]).classList.remove('open','wrong');
      flipped=[];lock=false;
      status.textContent='افتح بطاقتين متطابقتين لتكشف الرمز الأسطوري ✦';
    },700);
  }
}
function finish(){
  stopTimer();sWin();
  var isNewBest=!best||moves<best.moves;
  if(isNewBest){best={moves:moves,time:tNow};try{localStorage.setItem('itachi_memory_best',JSON.stringify(best));}catch(e){}}
  updBest();
  var stars3 = moves<=11?3:(moves<=16?2:1);
  var starEls=document.querySelectorAll('#stars span');
  for(var i=0;i<starEls.length;i++)starEls[i].classList.toggle('on',i<stars3);
  document.getElementById('winText').textContent='أنهيت بـ '+moves+' حركة في '+fmtT(tNow)+(bestCombo>=2?' • أفضل كومبو x'+bestCombo:'');
  document.getElementById('bestText').textContent=isNewBest?'🏆 رقم قياسي جديد!':'👑 الأفضل: '+best.moves+' حركة';
  win.classList.remove('hidden');
  confetti();
}
document.getElementById('restart').addEventListener('pointerdown',function(e){e.preventDefault();init();});
document.getElementById('again').addEventListener('pointerdown',function(e){e.preventDefault();init();});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
init();
})();
</script></body></html>`;

const handler = async (m, { conn }) => {
  try {
    await conn.relayMessage(m.chat, {
      messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: {} },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: [{ messageType: 2, messageText: BRAND + ' • Memory: Legends' }],
            unifiedResponse: {
              data: Buffer.from(JSON.stringify({
                response_id: 'itachi-memory',
                sections: [{
                  view_model: {
                    primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: html, trusted_sources: [] },
                    __typename: 'GenAISingleLayoutViewModel'
                  }
                }]
              })).toString('base64')
            },
            contextInfo: {
              forwardingScore: 1, isForwarded: true,
              forwardedAiBotMessageInfo: { botJid: conn.user?.jid || '' },
              forwardOrigin: 4
            }
          }
        }
      }
    }, {});
  } catch (e) {
    console.error('[' + BRAND + ' MEMORY]', e);
    return m.reply(BRAND + ' • Memory غير متاح حالياً');
  }
};
handler.command = ['ذاكرة', 'memory', 'ميموري'];
handler.usage = ['ذاكرة'];
handler.category = "games";
handler.help = ['ذاكرة'];
handler.tags = ['games'];
export default handler;