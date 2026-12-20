import axios from "axios";

const teams = {
  "ارسنال": "Arsenal",
  "أرسنال": "Arsenal",
  "تشيلسي": "Chelsea",
  "ليفربول": "Liverpool",
  "مانشستر سيتي": "Manchester_City",
  "مانشستر يونايتد": "Manchester_United",
  "ريال مدريد": "Real_Madrid",
  "برشلونة": "Barcelona",
  "بايرن": "Bayern_Munich",
  "الاهلي": "Al_Ahly",
  "الأهلي": "Al_Ahly",
  "الزمالك": "Zamalek"
};

const handler = async (m, { conn, text }) => {
  try {
    if (!text) {
      return m.reply(
        "❌ اكتب اسم الفريقين\n\nمثال:\n.مباراة ارسنال تشيلسي"
      );
    }

    let names = text.split(" ");

    let team1 = teams[names[0]];
    let team2 = teams[names.slice(1).join(" ")];

    if (!team1 || !team2) {
      return m.reply(
        "❌ لم أتعرف على الفرق\n\nمثال:\n.مباراة ارسنال تشيلسي"
      );
    }

    await conn.sendMessage(m.chat, {
      text: "⏳ جاري البحث عن المباراة..."
    }, { quoted: m });

    const eventName = `${team1}_vs_${team2}`;

    const { data } = await axios.get(
      `https://www.thesportsdb.com/api/v1/json/3/searchevents.php?e=${eventName}`
    );

    if (!data.event || data.event.length === 0) {
      return m.reply("❌ لم أجد هذه المباراة.");
    }

    const match = data.event[0];

    let result = `
⚽ *معلومات المباراة*

🏟️ ${match.strHomeTeam}
🆚 ${match.strAwayTeam}

🏆 ${match.strLeague}

📅 التاريخ:
${match.dateEvent}

⏰ الوقت:
${match.strTime || "غير معروف"}

⚽ النتيجة:
${match.intHomeScore ?? "-"} - ${match.intAwayScore ?? "-"}

🌍 البلد:
${match.strCountry || "غير معروف"}
`;

    await conn.sendMessage(m.chat, {
      text: result
    }, { quoted: m });

  } catch (e) {
    console.log(e);
    m.reply("❌ حدث خطأ أثناء البحث.");
  }
};

handler.command = ["مباراة"];
handler.tags = ["sports"];
handler.help = ["مباراة <فريق> <فريق>"];

export default handler;