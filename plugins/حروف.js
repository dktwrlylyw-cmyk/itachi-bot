/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • ترتيب الحروف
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
#app{max-width:380px;margin:0 auto;background:#111b21;border:1px solid #222d34;border-radius:14px;padding:12px}
.brand{font:900 13px Arial;color:#00a884}
.title{font:900 16px Arial;text-align:center;margin:4px 0 8px}
.hint{text-align:center;font-size:13px;color:#8696a0;background:#202c33;padding:8px;border-radius:8px;margin-bottom:10px}
.answer{min-height:52px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;background:#0e1a22;border:1px dashed #2a3942;border-radius:8px;padding:8px;margin-bottom:10px}
.pool{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:10px}
.letter{width:42px;height:42px;border-radius:8px;background:#202c33;border:1px solid #2a3942;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;color:#e9edef}
.letter.filled{background:#00a884;color:#111;border-color:#00a884}
.letter.used{opacity:.35}
.info{display:flex;justify-content:space-between;font-size:12px;color:#8696a0;margin-bottom:8px}
.btn{width:100%;padding:11px;background:#00a884;border:none;border-radius:8px;font-weight:bold;color:#111;margin-top:4px}
.btn.sec{background:#202c33;color:#e9edef;border:1px solid #2a3942}
.row{display:flex;gap:6px}
.overlay{position:fixed;inset:0;background:rgba(11,20,26,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:5}
.overlay.hidden{display:none}
.overlay h2{color:#00a884;margin-bottom:8px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">ترتيب الحروف 🔤</div>
<div class="info"><span id="score">نقاط: 0</span><span id="round">جولة: 1</span></div>
<div class="hint" id="cat">الفئة</div>
<div class="answer" id="answer"></div>
<div class="pool" id="pool"></div>
<div class="row">
<button class="btn sec" id="del">حذف</button>
<button class="btn sec" id="skip">تخطّي</button>
</div>
<button class="btn" id="check">تحقق</button>
</div>
<div id="ov" class="overlay hidden"><h2 id="ovt"></h2><p id="ovp" style="color:#8696a0"></p><button class="btn" style="width:180px;margin-top:12px" id="ova">التالي</button></div>
<script>
(function(){
var WORDS=[
  {w:'مدرسة',c:'تعليم'},{w:'حديقة',c:'مكان'},{w:'سيارة',c:'مواصلات'},
  {w:'مكتبة',c:'مكان'},{w:'برتقال',c:'فاكهة'},{w:'حاسوب',c:'تقنية'},
  {w:'مطار',c:'سفر'},{w:'طبيب',c:'مهنة'},{w:'نجمة',c:'سماء'},
  {w:'قلم',c:'أدوات'},{w:'كتاب',c:'تعليم'},{w:'شمس',c:'طبيعة'},
  {w:'قمر',c:'سماء'},{w:'بحر',c:'طبيعة'},{w:'جبل',c:'طبيعة'},
  {w:'زهرة',c:'طبيعة'},{w:'صديق',c:'علاقات'},{w:'عائلة',c:'اجتماعي'},
  {w:'مطبخ',c:'منزل'},{w:'نافذة',c:'منزل'}
];
var score=0,round=1,cur=null,slots=[],picked=[];
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0;var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function next(){
  cur=WORDS[(Math.random()*WORDS.length)|0];
  var letters=cur.w.split('');
  // ensure scramble is different when possible
  var scrambled=shuffle(letters);
  var guard=0;
  while(scrambled.join('')===cur.w && letters.length>1 && guard++<10)scrambled=shuffle(letters);
  slots=scrambled.map(function(ch){return {ch:ch,used:false};});
  picked=[];
  document.getElementById('cat').textContent='الفئة: '+cur.c+' — رتّب '+cur.w.length+' حروف';
  document.getElementById('round').textContent='جولة: '+round;
  document.getElementById('score').textContent='نقاط: '+score;
  document.getElementById('ov').classList.add('hidden');
  render();
}
function render(){
  var ans=document.getElementById('answer');
  ans.innerHTML='';
  for(var i=0;i<cur.w.length;i++){
    var d=document.createElement('div');
    d.className='letter'+(picked[i]?' filled':'');
    d.textContent=picked[i]?picked[i].ch:'';
    d.dataset.pi=i;
    d.addEventListener('pointerdown',function(ev){
      ev.preventDefault();
      var pi=+this.dataset.pi;
      if(!picked[pi])return;
      slots[picked[pi].si].used=false;
      picked.splice(pi,1);
      render();
    });
    ans.appendChild(d);
  }
  var pool=document.getElementById('pool');
  pool.innerHTML='';
  slots.forEach(function(s,si){
    var d=document.createElement('div');
    d.className='letter'+(s.used?' used':'');
    d.textContent=s.ch;
    d.addEventListener('pointerdown',function(ev){
      ev.preventDefault();
      if(s.used||picked.length>=cur.w.length)return;
      s.used=true;picked.push({ch:s.ch,si:si});render();
    });
    pool.appendChild(d);
  });
}
function check(){
  var guess=picked.map(function(p){return p.ch;}).join('');
  if(guess.length<cur.w.length){return;}
  var ov=document.getElementById('ov');
  ov.classList.remove('hidden');
  if(guess===cur.w){
    score+=10;round++;
    document.getElementById('ovt').textContent='صحيح! ✅';
    document.getElementById('ovp').textContent=cur.w+' — +10 نقاط';
  } else {
    document.getElementById('ovt').textContent='خطأ ❌';
    document.getElementById('ovp').textContent='الإجابة: '+cur.w;
    round++;
  }
  document.getElementById('score').textContent='نقاط: '+score;
}
document.getElementById('check').onclick=check;
document.getElementById('del').onclick=function(){
  if(!picked.length)return;
  var last=picked.pop();slots[last.si].used=false;render();
};
document.getElementById('skip').onclick=function(){
  document.getElementById('ov').classList.remove('hidden');
  document.getElementById('ovt').textContent='تخطّي';
  document.getElementById('ovp').textContent='الإجابة: '+cur.w;
  round++;
};
document.getElementById('ova').onclick=next;
next();
})();
</script></body></html>`;
const handler=async(m,{conn})=>{
 try{await conn.relayMessage(m.chat,{messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},botForwardedMessage:{message:{richResponseMessage:{messageType:1,submessages:[{messageType:2,messageText:BRAND+' • Letters'}],unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-letters',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}}}}},{});}
 catch(e){console.error(e);return m.reply(BRAND+' • ترتيب الحروف غير متاح حالياً');}
};
handler.command = ['حروف', 'ترتيب', 'letters', 'unscramble'];
handler.usage = ['حروف'];
handler.category = "games";
handler.help = ['حروف'];
handler.tags = ['games'];
export default handler;