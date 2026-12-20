const handler = async (m, { conn, participants }) => {
  if (!m.isGroup) {
    return m.reply('❌ هذا الأمر يعمل في المجموعات فقط.');
  }

  const admins = participants.filter(p => p.admin);

  if (!admins.length) {
    return m.reply('❌ لا يوجد أدمن في هذه المجموعة.');
  }

  let text = '📢 *نداء إلى جميع الإدمنية:*\n\n';
  const mentions = [];

  for (const admin of admins) {
    mentions.push(admin.id);
    text += `⦿ @${admin.id.split('@')[0]}\n`;
  }

  await conn.sendMessage(
    m.chat,
    {
      text,
      mentions
    },
    { quoted: m }
  );
};

handler.help = ['الادمن'];
handler.tags = ['group'];
handler.command = ['الادمن', 'admins', 'tagadmins'];

export default handler;