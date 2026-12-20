const handler = async (m, { args, conn, bot }) => {
  const sub = global.subBots;
  if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");

  // التحقق من إدخال ID الجروب
  let groupJid = args[0];
  if (!groupJid) return m.reply("📝 من فضلك أدخل ID الجروب.\nمثال:\n.رابطها 1203632123456789@g.us");

  // التأكد من صيغة الـ JID
  if (!groupJid.endsWith('@g.us')) {
      groupJid = groupJid + '@g.us';
  }

  // جلب البوتات المتصلة فقط
  const activeBots = sub.list().filter(b => b.connected);
  
  if (activeBots.length === 0) return m.reply("📭 لا توجد بوتات فرعية متصلة حالياً.");

  await m.react('🔍');
  
  let link = null;
  let foundBot = null;

  // البحث عن الجروب في كل بوت فرعي
  for (const b of activeBots) {
    try {
      const botConn = sub.get(b.id);
      const sock = botConn?.sock;
      if (!sock) continue;

      // جلب قائمة الجروبات المشترك فيها هذا البوت الفرعي
      const allGroups = await sock.groupFetchAllParticipating().catch(() => ({}));
      
      if (allGroups[groupJid]) {
        // إذا وجد الجروب، يحاول جلب الرابط
        // ملاحظة: يجب أن يكون البوت مشرفاً (Admin) في الجروب ليتمكن من جلب الرابط
        const code = await sock.groupInviteCode(groupJid);
        if (code) {
          link = `https://chat.whatsapp.com/${code}`;
          foundBot = b.phone || b.id;
          break; // توقف عن البحث بمجرد إيجاد الرابط
        }
      }
    } catch (e) {
      console.error(`❌ خطأ أثناء البحث في البوت ${b.id}:`, e.message);
    }
  }

  if (link) {
    const text = `✅ *تـم جـلـب الـرابـط بـنـجـاح*
    
🔗 *الـرابـط:* ${link}
🤖 *بواسطة:* ${foundBot}
🆔 *ID:* ${groupJid}

> *🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸*`;
    
    await m.reply(text);
    await m.react('🔗');
  } else {
    await m.reply("❌ لم أتمكن من الحصول على الرابط.\n\nقد يكون السبب:\n1. الجروب غير موجود في أي بوت فرعي.\n2. البوتات الفرعية ليست مشرفة (Admins) في هذا الجروب.");
    await m.react('❌');
  }
};

handler.usage = ['رابطها'];
handler.command = /^(رابطها|getlink|linksub)$/i;
handler.category = "sub";
handler.owner = true; // للمطور فقط
handler.noSub = true; // يعمل من البوت الرئيسي فقط

export default handler;