import axios from "axios";

const sportMap = {
  Soccer: "كرة القدم",
  Swimming: "السباحة"
};

export default {
  name: "coach",
  command: ["مدرب", "coach"],
  tags: "رياضة",
  description: "عرض معلومات مدرب الفريق",

  async run(m, { conn, text }) {
    if (!text) {
      return m.reply(`⚽ مثال:
.مدرب برشلونة
.مدرب ريال مدريد
.مدرب ليفربول`);
    }

    try {
      await m.react("👔");

      const { data } = await axios.get(
        `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(text)}`
      );

      if (!data?.teams?.length) {
        await m.react("❌");
        return m.reply("❌ لم يتم العثور على الفريق.");
      }

      const team = data.teams[0];

      const coach =
        team.strManager ||
        team.strCoach ||
        "غير متوفر في قاعدة البيانات";

      const sport = sportMap[team.strSport] || team.strSport || "غير معروف";

      const msg = `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸

╭━━━〔 👔 مـعـلـومـات الـمـدرب 〕━━━⬣

│ 👤 ⇢ المدرب : *${coach}*
│ ⚽ ⇢ الفريق : *${team.strTeam}*
│ 🏆 ⇢ الرياضة : *${sport}*
│ 🌍 ⇢ الدولة : *${team.strCountry || "غير معروف"}*
│ 🏟️ ⇢ الدوري : *${team.strLeague || "غير معروف"}*

╰━━━━━━━━━━━━━━━━⬣`;

      await conn.sendMessage(
        m.chat,
        {
          image: {
            url: team.strBadge || team.strTeamBadge
          },
          caption: msg
        },
        { quoted: m }
      );

      await m.react("✅");

    } catch (err) {
      console.error(err);
      await m.react("❌");
      m.reply("❌ حدث خطأ أثناء البحث.");
    }
  }
};