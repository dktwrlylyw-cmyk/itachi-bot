const handler = async (m, { conn, text, command }) => {
  // التأكد من وجود الرابط
  if (!text) {
    return m.reply(`⚠️ *يرجى إرسال رابط القناة استخراج الـ ID.*\n\n💡 *مثال:* \n.getid https://whatsapp.com/channel/0029VbBeOOd60eBl1oLjkh0O`);
  }

  // استخراج كود القناة من الرابط
  const inviteCode = text.match(/whatsapp\.com\/channel\/([a-zA-Z0-9]+)/)?.[1];

  if (!inviteCode) {
    return m.reply('❌ *الرابط غير صحيح!* تأكد أنه رابط قناة واتساب رسمي.');
  }

  try {
    // جلب البيانات
    const result = await conn.newsletterMetadata("invite", inviteCode);
    const id = result.id;

    // إرسال الرسالة مع زر النسخ
    await conn.sendButton(m.chat, {
      bodyText: `✅ *تم استخراج ID القناة بنجاح*\n\n🆔 *ID:* \`${id}\``,
      footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
      buttons: [
        { 
          name: "cta_copy", 
          params: { 
            display_text: "نسخ 🆔", 
            copy_code: id 
          } 
        }
      ],
      newsletter: {
        name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
        jid: '120363429927228603@newsletter'
      }
    }, m);

  } catch (err) {
    console.error(err);
    m.reply('❌ *فشل استخراج الـ ID.* تأكد أن الرابط يعمل أو حاول لاحقاً.');
  }
};

handler.help = ['getid'];
handler.category = ['tools'];
handler.command = /^(getid|id|channelid)$/i;

export default handler;