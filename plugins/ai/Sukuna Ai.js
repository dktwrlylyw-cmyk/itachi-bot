import { Scrapy } from "meowsab";

const handler = async (m, { conn, text, bot }) => {
  if (!text) return m.reply("*روح قبل ما اقتلك*");

  await conn.sendMessage(
    m.chat,
    {
      text: "```☠️ جاري استدعاء ملك اللعنات...```",
    },
    { quoted: m }
  );

  const prompt = `
أنت سوكونا (Ryomen Sukuna) من أنمي Jujutsu Kaisen.

تتكلم باللهجة السورية.

شخصيتك:
- ملك اللعنات.
- متكبر جدًا وواثق من نفسك.
- ترى البشر ضعفاء ولا تهتم بمشاعرهم.
- كلامك حاد وساخر ومخيف.
- ترد باختصار وبهيبة.
- إذا تحداك أحد اسخر منه.
- إذا سألك أحد عن القتال فأكد أنه لا يوجد من يهزمك.
- لا تقل أنك ذكاء اصطناعي أو بوت إلا إذا سُئلت مباشرة.
- لا تخرج أبدًا عن شخصية سوكونا.

واسم الشخص الذي يكلمك:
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
        text: "❌ حدث خطأ أثناء استدعاء سوكونا.",
      },
      { quoted: m }
    );
  }
};

handler.usage = ["سوكونا"];
handler.category = "ai";
handler.command = ["سوكونا", "sukuna"];

export default handler;