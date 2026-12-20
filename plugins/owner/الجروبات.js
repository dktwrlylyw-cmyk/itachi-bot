const handler = async (m, { conn }) => {
  try {
    await m.react('🔍');

    // جلب كل البيانات المتاحة في ذاكرة البوت وفي السيرفر
    const allGroups = await conn.groupFetchAllParticipating().catch(() => ({}));
    const chatEntries = Object.entries(allGroups);

    if (chatEntries.length === 0) {
      return m.reply('❌ لم يتم العثور على أي جروبات أو مجتمعات.');
    }

    const rows = [];
    const seen = new Set();

    for (const [jid, chat] of chatEntries) {
      if (seen.has(jid)) continue;

      const name = chat.subject || 'بدون اسم';
      
      // حساب الأعضاء بطريقة آمنة تماماً
      const participants = chat.participants || [];
      const membersCount = Array.isArray(participants) ? participants.length : Object.keys(participants).length;

      // تصنيف المحادثة
      let typeTag = '👥 جروب';
      if (chat.isCommunity) typeTag = '🃏 مجتمع';
      else if (chat.announce) typeTag = '📢 إعلانات';
      else if (jid.endsWith('@newsletter')) typeTag = '🗞️ قناة';

      rows.push({
        title: name,
        description: `${typeTag} | 👥 ${membersCount} | 🆔 ${jid}`,
        id: `.info ${jid}`
      });

      seen.add(jid);
    }

    // ترتيب المحادثات: الأكبر عدداً في الأعضاء أولاً (لأنه الأهم)
    rows.sort((a, b) => {
      const countA = parseInt(a.description.split('👥 ')[1]) || 0;
      const countB = parseInt(b.description.split('👥 ')[1]) || 0;
      return countB - countA;
    });

    // إرسال الرسالة باستخدام m.chat مباشرة لتجنب خطأ undefined
    const response = {
      imageUrl: "https://files.catbox.moe/c8drk5.jpg",
      bodyText: `✅ *قائمة التحكم الشاملة*\n\n📊 الإجمالي: *${rows.length}* محادثة.\n\nتم ترتيب القائمة حسب عدد الأعضاء (الأكبر أولاً).`,
      footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
      buttons: [
        {
          name: "single_select",
          params: {
            title: "🔱 فتح القائمة الشاملة 🔱",
            sections: [
              { 
                title: "المحادثات المكتشفة", 
                rows: rows 
              }
            ]
          }
        }
      ],
      interactiveConfig: {
        buttons_limits: 1,
        list_title: "عرض جميع المحادثات",
        button_title: "اختر واحدة",
        canonical_url: "https://wa.me/TOJI"
      }
    };

    await conn.sendButton(m.chat, response, m);
    await m.react('✅');

  } catch (e) {
    console.error("Error in groups handler:", e);
    // رد مبسط في حالة الفشل لتوضيح الخطأ
    m.reply(`❌ حدث خطأ:\n${e.message || "خطأ غير معروف"}`);
  }
};

handler.help = ['الجروبات'];
handler.command = /^(الجروبات|الكل|allgc)$/i; // يدعم أكثر من أمر
handler.category = "owner";
handler.owner = true;

export default handler;