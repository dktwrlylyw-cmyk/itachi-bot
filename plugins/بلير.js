import axios from "axios";

const positionMap = {
  "Goalkeeper": "حارس مرمى",
  "Defender": "مدافع",
  "Centre-Back": "قلب دفاع",
  "Center Back": "قلب دفاع",
  "Left-Back": "ظهير أيسر",
  "Right-Back": "ظهير أيمن",
  "Midfielder": "لاعب وسط",
  "Defensive Midfield": "وسط دفاعي",
  "Central Midfield": "وسط",
  "Attacking Midfield": "وسط هجومي",
  "Left Winger": "جناح أيسر",
  "Right Winger": "جناح أيمن",
  "Forward": "مهاجم",
  "Striker": "رأس حربة",
  "Centre-Forward": "مهاجم صريح",
  "Second Striker": "مهاجم ثانٍ"
};

const sportMap = {
  "Soccer": "كرة القدم",
  "Swimming": "السباحة"
};

export default {
  name: "player",
  command: ["بلير", "player"],
  tags: "رياضة",
  description: "البحث عن لاعب",

  async run(m, { conn, text }) {
    if (!text) {
      return m.reply(`⚽ مثال:
.بلير Mohamed Salah`);
    }

    try {
      await m.react("⚽");

      const { data } = await axios.get(
        `https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=${encodeURIComponent(text)}`
      );

      if (!data?.player?.length) {
        await m.react("❌");
        return m.reply("❌ لم يتم العثور على اللاعب.");
      }

      const p = data.player[0];

      const position = positionMap[p.strPosition] || p.strPosition || "غير معروف";
      const sport = sportMap[p.strSport] || p.strSport || "غير معروف";

      let msg = `🕸 *𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙* 🕸

╭━━━〔 👤 مـعـلـومـات الـلاعـب 〕━━━⬣

│ 🪪 ⇢ الاسم : *${p.strPlayer}*
│ 🌍 ⇢ الجنسية : *${p.strNationality || "غير معروف"}*
│ 🎂 ⇢ الميلاد : *${p.dateBorn || "غير معروف"}*
│ 📍 ⇢ مكان الميلاد : *${p.strBirthLocation || "غير معروف"}*
│ 📏 ⇢ الطول : *${p.strHeight || "غير معروف"}*
│ ⚖️ ⇢ الوزن : *${p.strWeight || "غير معروف"}*
│ ⚽ ⇢ الفريق : *${p.strTeam || "بدون فريق"}*
│ 🎽 ⇢ المركز : *${position}*
│ 🏆 ⇢ الرياضة : *${sport}*
╰━━━━━━━━━━━━━━━━⬣`;

      if (p.strDescriptionEN) {
        msg += `

╭━━━〔 📖 نبذة 〕━━━⬣
${p.strDescriptionEN.substring(0, 350)}...
╰━━━━━━━━━━━━━━━━⬣`;
      }

      await conn.sendMessage(
        m.chat,
        {
          image: {
            url: p.strCutout || p.strThumb || p.strRender
          },
          caption: msg
        },
        { quoted: m }
      );

      await m.react("✅");

    } catch (err) {
      console.error(err);
      await m.react("❌");
      m.reply("❌ حدث خطأ أثناء البحث عن اللاعب.");
    }
  }
};