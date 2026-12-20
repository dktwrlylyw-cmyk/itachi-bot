import axios from "axios";

let handler = async (m, { conn, text, command }) => {

  if (command === "العاب") {
    try {
      await m.reply("⏳ جاري جلب الألعاب المجانية...");

      const res = await axios.get(
        "https://www.gamerpower.com/api/giveaways?type=game"
      );

      const games = res.data;

      if (!games || games.length === 0)
        return m.reply("❌ لا توجد ألعاب مجانية حاليا.");

      const sections = [{
        title: "🎮 الألعاب المجانية",
        rows: games.slice(0, 10).map(game => ({
          title: game.title,
          description: `⭐ ${game.worth || "غير محدد"} | 🎯 ${game.type}`,
          id: `.تحميل_لعبة ${game.id}`
        }))
      }];


      return await conn.sendButtonNormal(m.chat, {
        media: {
          url: games[0].thumbnail
        },
        mediaType: "image",

        caption:
`🎮 *قائمة الألعاب المجانية*

اختر اللعبة التي تريد تحميلها 👇

${games.slice(0,10).map((g,i)=>
`${i+1}- *${g.title}*
⭐ ${g.worth || "غير محدد"}
🎯 ${g.type}
`).join("\n")}`,

        buttons: [
          {
            name: "single_select",
            params: {
              title: "🎮 اختر اللعبة",
              sections
            }
          }
        ],

        mentions: [m.sender],

        newsletter: {
          name: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
          jid: "120363429927228603@newsletter"
        }

      }, m);


    } catch (e) {
      console.log(e);
      m.reply("❌ حدث خطأ أثناء جلب الألعاب.");
    }
  }



  if (command === "تحميل_لعبة") {
    try {

      if (!text)
        return m.reply("❌ أرسل رقم اللعبة");

      const res = await axios.get(
        `https://www.gamerpower.com/api/giveaway?id=${text}`
      );

      const game = res.data;

      if (!game)
        return m.reply("❌ اللعبة غير موجودة");


      return await conn.sendButtonNormal(m.chat, {

        media: {
          url: game.image
        },

        mediaType: "image",

        caption:
`🎮 *${game.title}*

⭐ القيمة: ${game.worth || "غير محدد"}

🎯 النوع:
${game.type}

🖥️ المنصة:
${game.platforms}

📝 الوصف:
${game.description.slice(0,300)}

👇 اضغط للتحميل`,

        buttons: [
          {
            name: "cta_url",
            params: {
              display_text: "📥 تحميل اللعبة",
              url: game.open_giveaway_url
            }
          }
        ],

        mentions:[m.sender],

        newsletter:{
          name:"🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
          jid:"120363429927228603@newsletter"
        }

      }, m);


    } catch(e){
      console.log(e);
      m.reply("❌ حدث خطأ أثناء جلب اللعبة.");
    }
  }

};


handler.command = [
  "العاب",
  "تحميل_لعبة"
];

handler.category = "games";

export default handler;