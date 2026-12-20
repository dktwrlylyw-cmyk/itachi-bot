import axios from "axios";
import FormData from "form-data";

const handler = async (m, { conn }) => {
  try {
    let q = m.quoted ? m.quoted : m;

    const mime = q.msg?.mimetype || q.mediaType || "";
    if (!mime) {
      return m.reply(
        "📂 رد على صورة أو فيديو أو صوت أو ملف ثم استخدم:\n.catbox"
      );
    }

    await conn.sendMessage(
      m.chat,
      { text: "⏳ جاري رفع الملف إلى Catbox..." },
      { quoted: m }
    );

    const buffer = await q.download();

    const ext =
      mime.split("/")[1]?.split(";")[0]?.replace("mpeg", "mp3") || "bin";

    const form = new FormData();
    form.append("reqtype", "fileupload");
    form.append("fileToUpload", buffer, `file.${ext}`);

    const { data } = await axios.post(
      "https://catbox.moe/user/api.php",
      form,
      {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    if (typeof data !== "string" || !data.startsWith("https://")) {
      throw new Error(data);
    }

    await conn.sendMessage(
      m.chat,
      {
        text: `✅ تم رفع الملف بنجاح\n\n🔗 ${data}`,
      },
      { quoted: m }
    );
  } catch (e) {
    console.error(e);
    m.reply(`❌ فشل الرفع.\n${e.message || e}`);
  }
};

handler.command = ["catbox"];
handler.help = ["catbox"];
handler.tags = ["tools"];

export default handler;