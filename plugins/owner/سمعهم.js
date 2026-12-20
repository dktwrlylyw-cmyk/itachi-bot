const handler = async (m, { conn, text }) => {
  const sub = global.subBots;
  if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");

  // الكود بيفحص لو إنت عامل رد على رسالة بياخد نصها، لو مش عامل بياخد النص اللي جنب الأمر
  let targetText = m.quoted ? (m.quoted.text || m.quoted.caption || m.quoted.description) : text;

  if (!targetText) return m.reply("⚠️ من فضلك قم بالرد على الرسالة المزخرفة أو اكتب النص بعد الأمر.");

  const activeBots = sub.list().filter(b => b.connected);
  if (activeBots.length === 0) return m.reply("📭 مفيش كتائب نشطة حالياً.");

  await m.react('⏳');
  
  let successCount = 0;

  for (const b of activeBots) {
    try {
      const sock = sub.get(b.id)?.sock;
      if (sock) {
        // تحديد الـ JID الخاص بالبوت (شات المراسلة مع النفس)
        const selfJid = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        
        // إرسال النص الخام كما هو للحفاظ على الزخرفة 100%
        await sock.sendMessage(selfJid, { text: targetText.trim() });
        
        successCount++;
      }
    } catch (e) {
      console.error(`❌ فشل في بوت ${b.phone}:`, e);
    }
  }

  await m.reply(`✅ تم "تسميع" الرسالة لـ *${successCount}* بوت بنجاح.\n\n✨ تم الحفاظ على الزخرفة والتنسيق بالكامل.`);
  await m.react('✅');
};

handler.usage = ['سمعهم'];
handler.category = "sub";
handler.command = /^(سمعهم|بلغهم)$/i;
handler.owner = true; 
handler.noSub = true; 

export default handler;