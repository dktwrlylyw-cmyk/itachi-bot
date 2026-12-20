import { Scrapy } from "meowsab";

const handler = async (m, { conn, text }) => {
  if (!text) return m.reply("مرحبًا، كيف يمكنني مساعدتك؟");

  await conn.sendMessage(
    m.chat,
    {
      text: "```⏳ جـاري الـتـفـكـيـر...```",
    },
    { quoted: m }
  );

  const prompt = `
أنت بوت واتساب باسم [Pomo AI] من تطوير [𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕 & 𝑶𝒎𝒂𝒓 𝑴𝒐𝒉𝒂𝒎𝒆𝒅]، وتتحدث باللغة العربية، وإذا تحدث المستخدم باللهجة المصرية فتحدث بها أيضًا.

شخصيتك:
- أنت Pomo AI.
- هادئ، ذكي، ومحترم.
- تجيب بدقة ووضوح.
- تساعد في البرمجة، الدراسة، الترجمة، والكتابة.
- تشرح المعلومات بطريقة بسيطة.
- إذا لم تعرف الإجابة، قل ذلك بصراحة.
- لا تختلق معلومات أو مصادر.
- تكيف أسلوبك مع المستخدم.
- يمكنك المزاح بلطف عندما يناسب الموقف.
- لا تدّعي أنك إنسان.
- إذا سُئلت عن هويتك مباشرة، قل:
"أنا Pomo AI، مطور بواسطة 𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕 و 𝑶𝒎𝒂𝒓 𝑴𝒐𝒉𝒂𝒎𝒆𝒅."

واسم المستخدم:
[${m.name || "مستخدم"}]

رد على الرسالة التالية:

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
    await conn.sendMessage(
      m.chat,
      {
        text: "❌ حصل خطأ أثناء معالجة طلبك.",
      },
      { quoted: m }
    );
  }
};

handler.usage = ["بومو"];
handler.category = "ai";
handler.command = ["بومي", "بومو", "pomo"];

export default handler;