const handler = async (m, { conn }) => {
  await conn.sendMessage(m.chat, {
    text: `╭━━━〔 📚 قـسـم الـثـقـافـة 〕━━━⬣

│ 🧩 ⇢ \`.لغز\`
│ 🌍 ⇢ \`.عواصم\`
│ ☪️ ⇢ \`.دين\`
│ 🏺 ⇢ \`.تاريخ\`
│ ⚛️ ⇢ \`.فيزياء\`
│ 🧪 ⇢ \`.كيمياء\`
│ 🧬 ⇢ \`.احياء\`
│ 🧠 ⇢ \`.معلومات\`

╰━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━⬣`
  }, { quoted: m });
};

handler.help = ["ثقافه"];
handler.tags = ["menu"];
handler.command = ["ثقافه"];

export default handler;