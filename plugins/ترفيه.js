const handler = async (m, { conn }) => {
  const txt = `
🕸 *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿* 🕸

╭━━━〔 🎭 أوامــر الـتـرفـيـه 〕━━━⬣

│ 🎭 ⇢ \`.تاج\`
│ ⚖️ ⇢ \`.محكمه\`
│ 🧠 ⇢ \`.ذكي\`
│ 🤪 ⇢ \`.غبي\`
│ 💪 ⇢ \`.اقوي\`
│ ⚡ ⇢ \`.زنجي\`
│ 🪑 ⇢ \`.كرسي_الاعتراف\`
│ 👑 ⇢ \`.ملك\`
│ 💍 ⇢ \`.زوجني\`
│ 💒 ⇢ \`.زواج\`
│ 💔 ⇢ \`.طلاق\`
│ 👶 ⇢ \`.مولود\`

╰━━━〔 🎉 اسـتـمـتـع بـأوامـر الـتـرفـيـه 🎉 〕━━━⬣

🕸 *𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙* 🕸`;

  await conn.sendMessage(
    m.chat,
    {
      image: {
        url: "https://files.catbox.moe/d1yrgl.jpg"
      },
      caption: txt
    },
    { quoted: m }
  );
};

handler.help = ["الترفيه", "اوامر_الترفيه"];
handler.tags = ["main"];
handler.category = "menu";
handler.command = ["الترفيه", "اوامر_الترفيه"];

export default handler;