const handler = async (m, { conn, text, command }) => {
  if (!text) {
    return m.reply(
`*⚽ اكتب اسم الفريقين.*

📌 مثال:
*.${command} ليفربول مانشستر سيتي*`
    );
  }

  const words = text.trim().split(/\s+/);

  if (words.length < 2) {
    return m.reply("❌ اكتب اسم فريقين.");
  }

  const mid = Math.ceil(words.length / 2);
  const team1 = words.slice(0, mid).join(" ");
  const team2 = words.slice(mid).join(" ");

  const winner = Math.random() < 0.5 ? team1 : team2;

  const score1 = Math.floor(Math.random() * 6);
  const score2 = Math.floor(Math.random() * 6);

  const p1 = Math.floor(Math.random() * 31) + 35;
  const p2 = 100 - p1;

  const comments = [
    "✨ مباراة من العيار الثقيل!",
    "🔥 أتوقع مواجهة تاريخية.",
    "⚡ كل شيء وارد في كرة القدم.",
    "👑 الفوز سيكون للأكثر تركيزًا.",
    "💥 مباراة لن تُنسى.",
    "🎯 الحسم سيكون في الدقائق الأخيرة.",
    "⚽ الجماهير على موعد مع الإثارة.",
    "🌀 غوجو يرى أن المفاجآت واردة!"
  ];

  const comment = comments[Math.floor(Math.random() * comments.length)];

  const msg = `
╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━╮

⚽ *𝐌𝐀𝐓𝐂𝐇 𝐏𝐑𝐄𝐃𝐈𝐂𝐓𝐈𝐎𝐍*

🏟️ المباراة
➜ ${team1} 🆚 ${team2}

━━━━━━━━━━━━━━━━

🏆 الفائز المتوقع
➜ *${winner}* 👑

📊 النتيجة المتوقعة
➜ *${score1} - ${score2}*

📈 نسب الفوز

🔴 ${team1}: *${p1}%*
🔵 ${team2}: *${p2}%*

💬 تعليق غوجو
${comment}

━━━━━━━━━━━━━━━━
     🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸
╰━━━━━━━━━━━━━━━━━━╯`;

  await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
};

handler.help = ["توقع"];
handler.tags = ["games"];
handler.command = ["توقع", "predict"];

export default handler;