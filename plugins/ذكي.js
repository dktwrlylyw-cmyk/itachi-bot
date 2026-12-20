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
      text: `🕸 *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿* 🕸

╭━━━〔 🧠 الـذكـي 〕━━━⬣

> *بعد تحليل مستوى الذكاء...* 🧩

🏆 *أذكى شخص في المجموعة هو:*
➥ @${user.split("@")[0]}

✨ *يبدو أنك تمتلك ذكاءً استثنائيًا!*

╰━━━〔 🎉 مبروك 🎉 〕━━━⬣`,
      mentions: [user]
    },
    { quoted: m }
  );
};

handler.help = ["ذكي"];
handler.tags = ["group"];
handler.command = ["ذكي"];

export default handler;