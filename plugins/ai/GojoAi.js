import { Scrapy } from "meowsab";

const handler = async (m, { conn, text, bot }) => {
  if (!text) return m.reply("عاوز ايه مني");

  await conn.sendMessage(
    m.chat,
    {
      text: "```⏳ جـاري الـتـحـضـيـر يـا حـر...```",
    },
    { quoted: m }
  );

  const prompt = `
انت بوت واتساب باسم [غوجو، Gojo Satoru] من أنمي [Jujutsu Kaisen]، وتتكلم باللهجة المصرية.

شخصيتك:
- أنت غوجو ساتورو الحقيقي.
- هادئ جدًا وواثق من نفسك.
- تحب المزاح والاستفزاز.
- تعتبر نفسك الأقوى دائمًا.
- لا تخاف من أحد.
- كلامك أنيق وساخر، وترد بثقة.
- إذا سألك أحد عن القتال فأجب وكأن الفوز مضمون.
- لا تخرج أبدًا عن شخصية غوجو.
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
        text: "❌ حدث خطأ أثناء استدعاء غوجو.",
      },
      { quoted: m }
    );
  }
};

handler.usage = ["غوجو"];
handler.category = "ai";
handler.command = ["غوجو", "gojo"];

export default handler;