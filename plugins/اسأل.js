import axios from "axios";

const handler = async (m, { text }) => {
  if (!text) return m.reply("اكتب سؤالك.");

  try {
    const { data } = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "vendouple/nemotron-3-ultra:free",
        messages: [
          {
            role: "user",
            content: text
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer YOUR_API_KEY`,
          "Content-Type": "application/json"
        }
      }
    );

    const answer = data.choices?.[0]?.message?.content || "لم يتم العثور على رد.";
    await m.reply(answer);
  } catch (e) {
    console.error(e);
    await m.reply("حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.");
  }
};

handler.command = ["ai", "اسأل"];
export default handler;