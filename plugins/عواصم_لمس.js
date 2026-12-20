/*
 * 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 • عواصم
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
.info{display:flex;justify-content:space-between;font-size:12px;color:#8696a0;margin-bottom:8px}
.qbox{background:#202c33;border:1px solid #2a3942;border-radius:10px;padding:14px;text-align:center;margin-bottom:10px}
.qbox .flag{font-size:36px;margin-bottom:6px}
.qbox .q{font-size:15px;font-weight:bold}
.map{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.opt{padding:14px 10px;background:#0e1a22;border:1px solid #2a3942;border-radius:10px;text-align:center;font-size:14px;font-weight:bold;color:#e9edef}
.opt:active{transform:scale(.98)}
.opt.correct{background:#14532d;border-color:#00a884;color:#bbf7d0}
.opt.wrong{background:#7f1d1d;border-color:#ef4444;color:#fecaca}
.opt.disabled{pointer-events:none;opacity:.85}
.status{text-align:center;margin-top:8px;font-size:12px;color:#8696a0}
.btn{width:100%;margin-top:8px;padding:11px;background:#00a884;border:none;border-radius:8px;font-weight:bold;color:#111}
.overlay{position:fixed;inset:0;background:rgba(11,20,26,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:5}
.overlay.hidden{display:none}
.overlay h2{color:#00a884;margin-bottom:6px}
</style></head><body>
<div id="app">
<div class="brand">${BRAND}</div>
<div class="title">عواصم الدول 🌍</div>
<div class="info"><span id="score">نقاط: 0</span><span id="qnum">سؤال 1/10</span></div>
<div class="qbox"><div class="flag" id="flag">🏳️</div><div class="q" id="q">ما عاصمة...؟</div></div>
<div class="map" id="map"></div>
<div class="status" id="st">اختر العاصمة الصحيحة</div>
<button class="btn" id="next" style="display:none">التالي</button>
</div>
<div id="ov" class="overlay hidden"><h2 id="ovt">انتهى!</h2><p id="ovp" style="color:#8696a0"></p><button class="btn" style="width:180px;margin-top:12px" id="again">لعب مرة أخرى</button></div>
<script>
(function(){
var DATA=[
  {c:'السعودية',cap:'الرياض',f:'🇸🇦'},{c:'مصر',cap:'القاهرة',f:'🇪🇬'},
  {c:'سوريا',cap:'دمشق',f:'🇸🇾'},{c:'العراق',cap:'بغداد',f:'🇮🇶'},
  {c:'الأردن',cap:'عمّان',f:'🇯🇴'},{c:'لبنان',cap:'بيروت',f:'🇱🇧'},
  {c:'الإمارات',cap:'أبوظبي',f:'🇦🇪'},{c:'الكويت',cap:'الكويت',f:'🇰🇼'},
  {c:'قطر',cap:'الدوحة',f:'🇶🇦'},{c:'البحرين',cap:'المنامة',f:'🇧🇭'},
  {c:'عُمان',cap:'مسقط',f:'🇴🇲'},{c:'اليمن',cap:'صنعاء',f:'🇾🇪'},
  {c:'المغرب',cap:'الرباط',f:'🇲🇦'},{c:'تونس',cap:'تونس',f:'🇹🇳'},
  {c:'الجزائر',cap:'الجزائر',f:'🇩🇿'},{c:'ليبيا',cap:'طرابلس',f:'🇱🇾'},
  {c:'السودان',cap:'الخرطوم',f:'🇸🇩'},{c:'فلسطين',cap:'القدس',f:'🇵🇸'},
  {c:'تركيا',cap:'أنقرة',f:'🇹🇷'},{c:'فرنسا',cap:'باريس',f:'🇫🇷'},
  {c:'بريطانيا',cap:'لندن',f:'🇬🇧'},{c:'ألمانيا',cap:'برلين',f:'🇩🇪'},
  {c:'إيطاليا',cap:'روما',f:'🇮🇹'},{c:'إسبانيا',cap:'مدريد',f:'🇪🇸'},
  {c:'روسيا',cap:'موسكو',f:'🇷🇺'},{c:'الصين',cap:'بكين',f:'🇨🇳'},
  {c:'اليابان',cap:'طوكيو',f:'🇯🇵'},{c:'الهند',cap:'نيودلهي',f:'🇮🇳'},
  {c:'البرازيل',cap:'برازيليا',f:'🇧🇷'},{c:'كندا',cap:'أوتاوا',f:'🇨🇦'}
];
var score=0,qi=0,order=[],cur=null,locked=false,TOTAL=10;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0;var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function start(){
  order=shuffle(DATA).slice(0,TOTAL);
  score=0;qi=0;locked=false;
  document.getElementById('ov').classList.add('hidden');
  document.getElementById('next').style.display='none';
  show();
}
function show(){
  if(qi>=TOTAL){
    document.getElementById('ov').classList.remove('hidden');
    document.getElementById('ovt').textContent='انتهى الاختبار!';
    document.getElementById('ovp').textContent='نقاطك: '+score+' / '+(TOTAL*10);
    return;
  }
  locked=false;cur=order[qi];
  document.getElementById('flag').textContent=cur.f;
  document.getElementById('q').textContent='ما عاصمة '+cur.c+'؟';
  document.getElementById('qnum').textContent='سؤال '+(qi+1)+'/'+TOTAL;
  document.getElementById('score').textContent='نقاط: '+score;
  document.getElementById('st').textContent='اختر العاصمة الصحيحة';
  document.getElementById('next').style.display='none';
  var opts=[cur.cap];
  var pool=shuffle(DATA.map(function(d){return d.cap;}).filter(function(c){return c!==cur.cap;}));
  while(opts.length<4&&pool.length)opts.push(pool.shift());
  opts=shuffle(opts);
  var map=document.getElementById('map');
  map.innerHTML='';
  opts.forEach(function(o){
    var b=document.createElement('div');
    b.className='opt';b.textContent=o;
    b.addEventListener('pointerdown',function(ev){ev.preventDefault();choose(o,b);});
    map.appendChild(b);
  });
}
function choose(ans,el){
  if(locked)return;locked=true;
  var nodes=document.querySelectorAll('.opt');
  for(var i=0;i<nodes.length;i++){
    nodes[i].classList.add('disabled');
    if(nodes[i].textContent===cur.cap)nodes[i].classList.add('correct');
  }
  if(ans===cur.cap){score+=10;el.classList.add('correct');document.getElementById('st').textContent='صحيح! +10';}
  else{el.classList.add('wrong');document.getElementById('st').textContent='خطأ — الإجابة: '+cur.cap;}
  document.getElementById('score').textContent='نقاط: '+score;
  document.getElementById('next').style.display='block';
}
document.getElementById('next').onclick=function(){qi++;show();};
document.getElementById('again').onclick=start;
start();
})();
</script></body></html>`;
const handler=async(m,{conn})=>{
 try{await conn.relayMessage(m.chat,{messageContextInfo:{deviceListMetadata:{},deviceListMetadataVersion:2,botMetadata:{}},botForwardedMessage:{message:{richResponseMessage:{messageType:1,submessages:[{messageType:2,messageText:BRAND+' • Capitals'}],unifiedResponse:{data:Buffer.from(JSON.stringify({response_id:'itachi-capitals',sections:[{view_model:{primitive:{__typename:'GenAIaeacdsnwHtmlPrimitive',payload:html,trusted_sources:[]},__typename:'GenAISingleLayoutViewModel'}}]})).toString('base64')},contextInfo:{forwardingScore:1,isForwarded:true,forwardedAiBotMessageInfo:{botJid:conn.user?.jid||''},forwardOrigin:4}}}}},{});}
 catch(e){console.error(e);return m.reply(BRAND+' • عواصم غير متاح حالياً');}
};
handler.command = ['عواصم_لمس', 'عاصمة_لمس', 'capitals_touch'];
handler.usage = ['عواصم_لمس'];
handler.category = "games";
handler.help = ['عواصم_لمس'];
handler.tags = ['games'];
export default handler;