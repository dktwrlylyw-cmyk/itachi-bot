const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ هذا الأمر يعمل داخل المجموعات فقط.");

  const metadata = await conn.groupMetadata(m.chat);
  const participants = metadata.participants.map(p => p.id);

  if (participants.length < 2) {
    return m.reply("❌ المجموعة صغيرة جدًا.");
  }

  // احتمال 25% إن العريس محدش يوافق عليه 😂
  if (Math.random() < 0.25) {
    const groom = participants[Math.floor(Math.random() * participants.length)];

    return conn.sendMessage(
      m.chat,
      {
        image: {
          url: "https://files.catbox.moe/d1yrgl.jpg"
        },
        caption: `
╭━━〔 💍 𝑴𝑨𝑹𝑹𝑰𝑨𝑮𝑬 💍 〕━━⬣

> 😭 الـعـريـس الـيـوم:
> 👑 @${groom.split("@")[0]}

💔 للأسف... لم يوافق أي شخص على الزواج منه. 😂

╰━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━⬣
`,
        mentions: [groom]
      },
      { quoted: m }
    );
  }

  let index1 = Math.floor(Math.random() * participants.length);
  let index2;

  do {
    index2 = Math.floor(Math.random() * participants.length);
  } while (index2 === index1);

  const groom = participants[index1];
  const bride = participants[index2];

  // اختيار من 1 إلى 2 أولاد عشوائيًا
  const others = participants.filter(
    id => id !== groom && id !== bride
  );

  const children = [];
  const count = Math.min(
    others.length,
    Math.random() < 0.5 ? 1 : 2
  );

  while (children.length < count) {
    const child = others[Math.floor(Math.random() * others.length)];
    if (!children.includes(child)) {
      children.push(child);
    }
  }

  const childText = children.length
    ? children.map(c => `│ 👶 ⇢ @${c.split("@")[0]}`).join("\n")
    : "│ 👶 ⇢ لا يوجد";

  const caption = `
╭━━〔 💍 𝑴𝑨𝑹𝑹𝑰𝑨𝑮𝑬 💍 〕━━⬣

│ 🤵🏻 ⇢ الـعـريـس:
│ 👑 ⇢ @${groom.split("@")[0]}

│ 👰🏻 ⇢ الـعـروسـة:
│ 👑 ⇢ @${bride.split("@")[0]}

├────────────⬣
│ 👶 الـأولاد:
${childText}
├────────────⬣

✨ مبروك للعروسين، نتمنى لكم حياة سعيدة. 😂❤️

╰━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━⬣`;

  await conn.sendMessage(
    m.chat,
    {
      image: {
        url: "https://i.postimg.cc/d3R785PL/IMG-20260728-WA0103.jpg"
      },
      caption,
      mentions: [groom, bride, ...children]
    },
    { quoted: m }
  );
};

handler.help = ["زواج"];
handler.tags = ["fun"];
handler.category = "group";
handler.command = ["زواج"];

export default handler;