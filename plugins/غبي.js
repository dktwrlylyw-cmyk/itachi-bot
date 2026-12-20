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

╭━━━〔 🤪 الـغـبـي 〕━━━⬣

> *جاري تحليل مستوى التركيز...* 🤖

😂 *أكثر شخص ينسى بسرعة في المجموعة هو:*
➥ @${user.split("@")[0]}

💀 *يبدو أنك تحتاج إلى كوب قهوة قبل التفكير!*

╰━━━〔 غبيي 〕━━━⬣`,
      mentions: [user]
    },
    { quoted: m }
  );
};

handler.help = ["غبي"];
handler.tags = ["group"];
handler.command = ["غبي"];

export default handler;