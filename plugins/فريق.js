import axios from "axios";

export default {
  name: "team",
  command: ["فريق", "team"],
  tags: "رياضة",
  description: "البحث عن فريق رياضي",

  async run(m, { conn, text }) {
    if (!text) {
      return m.reply(`⚽ مثال:\n.فريق Arsenal`);
    }

    try {
      await m.react("⚽");

      const { data } = await axios.get(
        `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(text)}`
      );

      if (!data?.teams?.length) {
        await m.react("❌");
        return m.reply("❌ لم يتم العثور على الفريق.");
      }

      const team = data.teams[0];

      let msg = `🏆 *${team.strTeam}*\n\n`;
      msg += `🌍 الدولة: ${team.strCountry}\n`;
      msg += `🏟️ الدوري: ${team.strLeague}\n`;
      msg += `⚽ الرياضة: ${team.strSport}\n`;
      msg += `📅 سنة التأسيس: ${team.intFormedYear || "غير معروف"}\n`;
      msg += `🏟️ الملعب: ${team.strStadium || "غير معروف"}\n`;
      msg += `👥 السعة: ${team.intStadiumCapacity || "غير معروف"}\n`;

      await conn.sendMessage(
        m.chat,
        {
          image: { url: team.strBadge || team.strTeamBadge },
          caption: msg,
        },
        { quoted: m }
      );

      await m.react("✅");
    } catch (e) {
      console.error(e);
      await m.react("❌");
      m.reply("حدث خطأ أثناء البحث.");
    }
  },
};