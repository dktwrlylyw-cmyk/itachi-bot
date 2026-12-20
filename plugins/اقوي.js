const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ هذا الأمر للمجموعات فقط.");

  const metadata = await conn.groupMetadata(m.chat);
  const members = metadata.participants
    .map(p => p.id)
    .filter(id => id !== conn.user.id);

  if (!members.length) return m.reply("❌ لا يوجد أعضاء.");

  const user = members[Math.floor(Math.random() * members.length)];

  await conn.sendMessage(
    m.chat,
    {
      text: `🕸 *𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙* 🕸

╭━━━〔 💪 الأقـوى 〕━━━⬣

> *جاري قياس مستوى القوة...* ⚡

👑 *أقوى شخص في المجموعة هو:*
➥ @${user.split("@")[0]}

🔥 *يبدو أن لا أحد يجرؤ على منافستك!*

╰━━━〔 🏆 مبروك 🏆 〕━━━⬣`,
      mentions: [user]
    },
    { quoted: m }
  );
};

handler.help = ["اقوي"];
handler.tags = ["group"];
handler.command = ["اقوي"];

export default handler;