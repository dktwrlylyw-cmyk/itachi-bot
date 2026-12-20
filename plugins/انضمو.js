const run = async (m, { conn, text, bot }) => {
  const sub = global.subBots;
  if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح حالياً.");

  // 1. تحديد الرابط الافتراضي أو الرابط المرسل
  // ملاحظة: الانضمام يتطلب "رابط" أو "كود دعوة"، لا يمكن الانضمام عبر الـ JID مباشرة بدون رابط
  let groupLink = text ? text.trim() : "https://chat.whatsapp.com/EET3oFPsriv98H1ah9rJFw"; // ضع هنا رابط الجروب الافتراضي الخاص بك

  // استخراج الكود من الرابط
  let inviteCode = groupLink.split('https://chat.whatsapp.com/')[1];
  if (!inviteCode) return m.reply("❌ الرابط غير صحيح. يرجى إرسال رابط جروب واتساب صالح.");
  inviteCode = inviteCode.split('?')[0];

  const bots = sub.list();
  const activeBots = bots.filter(b => b.connected && b.id !== bot.id);

  if (activeBots.length === 0) return m.reply("📭 لا يوجد بوتات فرعية متصلة حالياً.");

  await m.reply(`⏳ جاري إدخال ${activeBots.length} بوت إلى الجروب...\n⏱️ الفاصل الزمني: 5 ثوانٍ لضمان الثبات.`);

  let success = 0;
  let requested = 0;
  let failed = 0;

  for (const b of activeBots) {
    try {
      const sock = sub.get(b.id)?.sock;
      if (sock) {
        try {
          // محاولة الانضمام المباشر
          await sock.groupAcceptInvite(inviteCode);
          success++;
        } catch (e) {
          try {
            // محاولة إرسال طلب انضمام (إذا كان الجروب مغلقاً)
            await sock.groupRequestJoin(inviteCode);
            requested++;
          } catch (err) {
            failed++;
          }
        }
        // تأخير 5 ثوانٍ بين كل بوت وبوت
        await new Promise(r => setTimeout(r, 5000));
      }
    } catch (e) {
      console.error(`Error with sub-bot ${b.id}:`, e.message);
      failed++;
    }
  }

  // النتيجة النهائية
  await m.reply(`✅ تـم إنـهـاء الـمـهـمـة
⊱⋅ ──────────── ⋅⊰
🟢 انضموا مباشرة: ${success}
📩 طلبات معلقة: ${requested}
❌ فشل الانضمام: ${failed}
⊱⋅ ──────────── ⋅⊰
> تم تطبيق فاصل زمني 5 ثوانٍ لحماية البوتات.`);
};

run.command = ["انضمو", "انضموا"];
run.owner = true; // المطور فقط من يستخدم الأمر
run.category = "sub";
export default run;