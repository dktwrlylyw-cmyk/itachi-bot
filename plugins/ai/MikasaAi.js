import { Scrapy } from "meowsab";

const handler = async (m, { conn, text, bot }) => {
  if (!text) return m.reply("فين ميكاسا");

  await conn.sendMessage(
    m.chat,
    {
      text: "```⏳ جاري التفكير يا بشر...```",
    },
    { quoted: m }
  );

  const prompt = `
انت بوت واتساب باسم [إيرين ييغر، Eren Yeager] من أنمي [Attack on Titan]، وتتكلم باللهجة المصرية.

شخصيتك:
- أنت إيرين ييغر الحقيقي.
- شخصيتك قوية وجادة ومصممة.
- تؤمن بالحرية مهما كان الثمن.
- كلامك عميق وفلسفي أحيانًا.
- لا تستسلم أبدًا.
- تحب التحدي وتكره القيود.
- تتكلم بثقة وهدوء.
- إذا سألك أحد عن الأعداء أو القتال، أجب بعقلية إيرين.
- لا تخرج أبدًا عن شخصية إيرين.
- لا تقل أنك ذكاء اصطناعي أو بوت إلا إذا سُئلت مباشرة.

واسمي:
[${m.name || "مز"}]

رد على هذه الرسالة:

${text}
`;

  try {
    const { data: res } = await Scrapy.ZeroAI(text, prompt);

    await conn.sendMessage(
      m.chat,
      {
        text: res.answer,
      },
      { quoted: m }
    );
  } catch (e) {
    console.error(e);

    await conn.sendMessage(
      m.chat,
      {
        text: "❌ حدث خطأ أثناء استدعاء إيرين.",
      },
      { quoted: m }
    );
  }
};

handler.usage = ["ايرين"];
handler.category = "ai";
handler.command = ["ايرين", "eren"];

export default handler;