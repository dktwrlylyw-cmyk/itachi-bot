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
      text: `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸

╭━━━〔 الــزنـجـي 〕━━━⬣

> *جاري اكتشاف زنجي المجموعة...* 👨🏿‍🦱

👨🏿‍🦱 *زنجي المجموعة هو:*
➥ @${user.split("@")[0]}

✨ *اليوم تم اكتشاف حقيقتك يا عبد* 👨🏿‍🦱

╰━━━〔👨🏿‍🦱مبروك👨🏿‍🦱 〕━━━⬣`,
      mentions: [user]
    },
    { quoted: m }
  );
};

handler.help = ["زنجي"];
handler.tags = ["group"];
handler.command = ["زنجي"];

export default handler;