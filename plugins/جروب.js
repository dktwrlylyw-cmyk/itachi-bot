const handler = async (m, { conn }) => {
  const txt = `
╭━━━〔 🕸 *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿* 🕸 〕━━━⬣

> ✨ أهلاً بك في مجموعات البوت الرسمية!

╭─❖ 『 🏯 الجروب الأساسي 』
│ 💠 انضم للحصول على
│ التنصييب.
│
│ 🔗
│ https://chat.whatsapp.com/BzRhPCAuluhKi7KexbOfnY?s=cl&p=a&ilr=0
╰────────────⬣

╭─❖ 『 💬 جروب الدردشة 』
│ 🎭 للدردشة والترفيه
│ والتفاعل مع الأعضاء.
│
│ 🔗
│ https://chat.whatsapp.com/CZMRH6I0VMp67Ekck8VHY8?s=cl&p=a&ilr=0
╰────────────⬣

╭─❖ 『 🛡️ الجروب الاحتياطي 』
│ ⚡ في حال امتلاء
│ الجروب الأساسي أو حدوث أي مشكلة.
│
│ 🔗
│ https://chat.whatsapp.com/HGLpAyOM0CW1bLZO2jlykZ?s=cl&p=a&ilr=0
╰────────────⬣

╭━━━〔 🌟 〕━━━⬣
│ 🤍 نتشرف بانضمامكم جميعًا.
│ 🚫 يُرجى الالتزام بقوانين المجموعات.
│ 🕸 استمتعوا بأفضل تجربة مع
│ *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿*
╰━━━━━━━━━━━━⬣`;

  await conn.sendMessage(m.chat, { text: txt }, { quoted: m });
};

handler.help = ["جروب"];
handler.tags = ["info"];
handler.command = /^(جروب|groups|group)$/i;

export default handler;