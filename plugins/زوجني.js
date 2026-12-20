const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ هذا الأمر يعمل داخل المجموعات فقط.");

  const metadata = await conn.groupMetadata(m.chat);
  const members = metadata.participants
    .map(v => v.id)
    .filter(id => id !== m.sender && id !== conn.user.jid);

  if (!members.length) {
    return m.reply("❌ لا يوجد أعضاء كافون.");
  }

  // احتمال 5% إن محدش يوافق عليه
  if (Math.random() < 0.025) {
    const caption = `
╭━━〔 💍 𝑴𝑨𝑹𝑹𝑰𝑨𝑮𝑬 💍 〕━━⬣

> 😔 آسف يا @${m.sender.split("@")[0]}
> 💔 لم يوافق أي شخص على الزواج منك.
> 😂 يمكن حظك يكون أحسن المرة الجاية.

╰━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━⬣`;

    return conn.sendMessage(
      m.chat,
      {
        image: {
          url: "https://files.catbox.moe/d1yrgl.jpg"
        },
        caption,
        mentions: [m.sender]
      },
      { quoted: m }
    );
  }

  const partner = members[Math.floor(Math.random() * members.length)];

  const caption = `
╭━━〔 💍 𝑴𝑨𝑹𝑹𝑰𝑨𝑮𝑬 💍 〕━━⬣

> 💞 زوجك في المستقبل:
> 👑 @${partner.split("@")[0]}

✨ مبروك يا @${m.sender.split("@")[0]} 😂❤️

╰━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━⬣`;

  await conn.sendMessage(
    m.chat,
    {
      image: {
        url: "https://files.catbox.moe/d1yrgl.jpg"
      },
      caption,
      mentions: [m.sender, partner]
    },
    { quoted: m }
  );
};

handler.help = ["زوجني"];
handler.tags = ["fun"];
handler.category = "group";
handler.command = ["زوجني"];

export default handler;