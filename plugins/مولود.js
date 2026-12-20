const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ هذا الأمر يعمل داخل المجموعات فقط.");

  const metadata = await conn.groupMetadata(m.chat);
  const members = metadata.participants
    .map(v => v.id)
    .filter(id => id !== conn.user.jid);

  if (members.length < 2) {
    return m.reply("❌ المجموعة صغيرة جدًا.");
  }

  // احتمال 25% إنه مش هيخلف 😂
  if (Math.random() < 0.25) {
    return conn.sendMessage(
      m.chat,
      {
        text: `
╭━━〔 👶 𝑩𝑨𝑩𝒀 👶 〕━━⬣

> 😭 @${m.sender.split("@")[0]}
> 💔 للأسف... مش هتخلف.
> 😂 السبب؟ لأنك مش بتعرف!

╰━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━⬣`,
        mentions: [m.sender]
      },
      { quoted: m }
    );
  }

  const children = members.filter(id => id !== m.sender);

  const child = children[Math.floor(Math.random() * children.length)];

  const caption = `
*╭━━〔 👶 𝑩𝑨𝑩𝒀 👶 〕━━⬣*

> 👶 ابنك المستقبلي هو:

👑 @${child.split("@")[0]}

*😂 جهز نفسك للمصاريف من دلوقتي.*

╰━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━⬣`;

  await conn.sendMessage(
    m.chat,
    {
      image: {
        url: "https://i.postimg.cc/d0D44y0k/b50f8d9b572130cc52da2de9dad22601.jpg"
      },
      caption,
      mentions: [child]
    },
    { quoted: m }
  );
};

handler.help = ["مولود"];
handler.tags = ["fun"];
handler.category = "group";
handler.command = ["مولود"];

export default handler;