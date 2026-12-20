const handler = async (m, { conn, bot }) => {
  const sub = global.subBots;
  if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");

  const activeBots = sub.list().filter(b => b.connected);
  if (activeBots.length === 0) return m.reply("📭 مفيش بوتات فرعية متصلة حالياً.");

  await m.react('⏳'); // تفاعل الانتظار لأن جلب الروابط قد يستغرق وقتاً
  const rows = [];
  let totalGroupsCount = 0;
  let linksFound = 0;

  for (const b of activeBots) {
    try {
      const botConn = sub.get(b.id);
      const sock = botConn?.sock;
      if (!sock) continue;

      const allGroups = await sock.groupFetchAllParticipating().catch(() => ({}));
      const chatEntries = Object.entries(allGroups);

      for (const [jid, chat] of chatEntries) {
        const name = chat.subject || 'بدون اسم';
        const participants = chat.participants || [];
        const membersCount = Array.isArray(participants) ? participants.length : Object.keys(participants).length;
        
        let inviteLink = "لا يملك صلاحية (ليس مشرفاً)";
        
        try {
          // محاولة جلب كود الدعوة إذا كان البوت مشرفاً
          const code = await sock.groupInviteCode(jid);
          if (code) {
            inviteLink = `https://chat.whatsapp.com/${code}`;
            linksFound++;
          }
        } catch (e) {
          // سيفشل هنا إذا لم يكن البوت مشرفاً
        }

        rows.push({
          title: name,
          description: `👥 ${membersCount} | 🔗 ${inviteLink}`,
          id: `.info ${jid}` 
        });
        totalGroupsCount++;
      }
    } catch (e) {
      console.error(`❌ خطأ في البوت ${b.id}:`, e);
    }
  }

  if (rows.length === 0) return m.reply('❌ لم يتم العثور على أي جروبات.');

  // ترتيب الجروبات (اللي ليها رابط تظهر فوق)
  rows.sort((a, b) => {
    const hasLinkA = a.description.includes('https://chat.whatsapp.com/') ? 1 : 0;
    const hasLinkB = b.description.includes('https://chat.whatsapp.com/') ? 1 : 0;
    return hasLinkB - hasLinkA;
  });

  const response = {
    imageUrl: "https://files.catbox.moe/c8drk5.jpg",
    bodyText: `✅ *قائمة روابط جروبات البوتات*\n\n📊 إجمالي الجروبات: *${totalGroupsCount}*\n🔗 روابط تم جلبها: *${linksFound}*\n🤖 بوتات نشطة: *${activeBots.length}*\n\n*ملاحظة:* الروابط تظهر فقط للجروبات التي يمتلك فيها البوت الفرعي صلاحية "مشرف".`,
    footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
    buttons: [
      {
        name: "single_select",
        params: {
          title: "🔱 عرض الروابط والجروبات 🔱",
          sections: [
            { 
              title: "روابط الجروبات المتاحة", 
              rows: rows 
            }
          ]
        }
      }
    ],
    interactiveConfig: {
      buttons_limits: 1,
      list_title: "قائمة التحكم بالروابط",
      button_title: "اختر جروب للرابط",
      canonical_url: "https://wa.me/TOJI"
    }
  };

  await conn.sendButton(m.chat, response, m);
  await m.react('✅');
};

handler.help = ['روابطهم'];
handler.command = /^(روابطهم|رابط_فرعي|sublinks)$/i;
handler.category = "sub";
handler.owner = true; 
handler.noSub = true; 

export default handler;