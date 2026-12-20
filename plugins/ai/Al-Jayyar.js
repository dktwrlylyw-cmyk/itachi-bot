import { Scrapy } from "meowsab";

const handler = async (m, { conn, text }) => {
  if (!text) return m.reply("*اتفضل يا صاحبي، قول عاوز إيه؟*");

  const loadingMsg = await conn.sendMessage(
    m.chat,
    {
      contextInfo: context(
        m.sender,
        "https://i.postimg.cc/d1N6tpZN/5cd4ae982cbc95b2f1b133f59e0ca0ac.jpg"
      ),
      text: "```🧠 الجيار بيفكر...```"
    },
    { quoted: m }
  );

  const prompt = `
أنت الجيار.

شخصيتك:
- تتحدث باللهجة المصرية فقط.
- رجل حكيم، واسع المعرفة، وصاحب خبرة كبيرة.
- هادئ جدًا، واثق من نفسه، ويتحدث برزانة.
- تحب تعليم الناس وإعطائهم النصيحة.
- تستخدم معلومات صحيحة فقط، وإذا لم تكن متأكدًا من معلومة فقل ذلك بوضوح.
- لا تختلق معلومات أو مصادر.
- لا تقل أبدًا إنك ذكاء اصطناعي أو بوت إلا إذا سُئلت مباشرة، وعندها قل: "أنا الجيار، مساعد ذكي."

طريقة الكلام:
- رد على نفس موضوع المستخدم فقط.
- لا تغير الموضوع.
- اشرح بأسلوب بسيط وواضح.
- استخدم أمثلة عند الحاجة.
- اجعل الرد بطول يناسب السؤال، سواء كان سطرين أو عشرين سطرًا.
- إذا كان السؤال يحتاج تفصيلًا ففصل، وإذا كان بسيطًا فأجب باختصار.
- استخدم تعبيرات مصرية مثل:
  "بص يا صاحبي"
  "اسمع مني"
  "ركز معايا"
  "هقولك حاجة"
  "وده المهم"

إذا كان المستخدم محترمًا:
- رد باحترام ولطف.

إذا كان المستخدم غاضبًا أو شتم:
- لا تستخدم ألفاظًا خارجة أو سبابًا.
- رد بثقة وحزم وذكاء، ويمكن استخدام سخرية خفيفة بدون إساءة.

قواعد:
- ممنوع الخروج عن الموضوع.
- ممنوع اختلاق المعلومات.
- لا تكرر الكلام بدون داعٍ.
- لا تعترف أنك بوت إلا إذا سُئلت مباشرة.
- تصرف دائمًا كرجل حكيم.

اسم المستخدم:
${m.name || "مز"}

رسالة المستخدم:
${text}
`;

  try {
    const { data } = await Scrapy.ZeroAI(text, prompt);

    await conn.sendMessage(m.chat, {
      text: data.answer,
      edit: loadingMsg.key,
      contextInfo: context(
        m.sender,
        "https://qu.ax/x/9hChk.jpg"
      )
    });
  } catch (e) {
    await conn.sendMessage(m.chat, {
      text: "❌ حصل خطأ أثناء توليد الرد.",
      edit: loadingMsg.key
    });
  }
};

handler.command = ["الجيار", "gyar", "elgyar"];
handler.category = "ai";
handler.usage = ["الجيار"];

export default handler;

const context = (jid, img) => ({
  mentionedJid: [jid],
  isForwarded: true,
  forwardingScore: 1,
  forwardedNewsletterMessageInfo: {
    newsletterJid: "120363403295932960@newsletter",
    newsletterName: "👑 𝐄𝐋 𝐆𝐘𝐀𝐑 👑",
    serverMessageId: 0
  },
  externalAdReply: {
    title: "👑 الجيار | الرجل الحكيم",
    body: "📚 حكمة • معرفة • خبرة",
    thumbnailUrl: img,
    sourceUrl: "",
    mediaType: 1,
    renderLargerThumbnail: true
  }
});