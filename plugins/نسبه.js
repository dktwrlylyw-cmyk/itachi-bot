const handler = async (m, { conn, text, command }) => {
  if (!m.mentionedJid.length || !text) {
    return m.reply(
`❄️ *مثال الاستخدام:*

*.${command} @الشخص انه ذكي*`
    );
  }

  const user = m.mentionedJid[0];
  const desc = text.replace(/@\d+/g, "").trim();
  const percent = Math.floor(Math.random() * 101);

  await conn.sendMessage(
    m.chat,
    {
      text: `◤━━━━━━━━━❄️━━━━━━━━━◥
✦ نسبة أن @${user.split("@")[0]} ${desc} هي *『${percent}% 』*👑
◣━━━━━━━━━🌀━━━━━━━━━◢`,
      mentions: [user]
    },
    { quoted: m }
  );
};

handler.help = ["نسبه"];
handler.tags = ["group"];
handler.command = ["نسبه", "نسبة"];

export default handler;