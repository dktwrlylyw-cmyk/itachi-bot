const questions = [
  "مين أكتر شخص تثق فيه؟",
  "إيه أكتر سر محدش يعرفه عنك؟",
  "مين نفسك تعتذرله؟",
  "إيه أكتر موقف محرج حصلك؟",
  "مين أكتر عضو بتحبه في الجروب؟",
  "مين أكتر عضو بيضحكك؟",
  "مين أكتر عضو مشاغب؟",
  "لو كسبت مليون، أول حاجة هتعملها إيه؟",
  "إيه أكتر قرار ندمت عليه؟",
  "لو تقدر ترجع بالزمن، هتغير إيه؟",
  "مين نفسك تقابله؟",
  "إيه أكتر حلم نفسك تحققه؟",
  "لو هتغير اسمك، هتسمي نفسك إيه؟",
  "إيه أكتر حاجة بتخاف منها؟",
  "مين أكتر شخص بيدعمك؟",
  "لو هتسافر أي دولة، هتختار فين؟",
  "إيه أكتر عادة نفسك تبطلها؟",
  "مين أكتر عضو هتختاره يطلع معاك رحلة؟",
  "لو عندك أمنية واحدة، هتتمنى إيه؟",
  "إيه أكتر إنجاز فخور بيه؟"
];

const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ الأمر للمجموعات فقط.");

  const metadata = await conn.groupMetadata(m.chat);
  const members = metadata.participants
    .map(p => p.id)
    .filter(id => id !== conn.user.id);

  if (!members.length) return m.reply("❌ لا يوجد أعضاء.");

  const user = members[Math.floor(Math.random() * members.length)];
  const q = questions[Math.floor(Math.random() * questions.length)];

  await conn.sendMessage(
    m.chat,
    {
      text: `╭━━━〔 👁️‍🗨️ كرسي الاعتراف • GOJO 〕━━━⬣

🪑 الـمـخـتـار:
✦ @${user.split("@")[0]}

❓ الـسـؤال:
『 ${q} 』

⏳ لديك دقيقتان للإجابة...

╰━━━━━━━━━━━━━━━━━━━━⬣`,
      mentions: [user]
    },
    { quoted: m }
  );
};

handler.help = ["كرسي_الاعتراف"];
handler.tags = ["fun"];
handler.command = ["كرسي_الاعتراف"];

export default handler;