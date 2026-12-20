import axios from "axios";
import ffmpeg from "fluent-ffmpeg";
import { tmpdir } from "os";
import { writeFileSync, readFileSync, unlinkSync } from "fs";
import { join } from "path";

const handler = async (m, { conn, args }) => {
  try {
    if (!args[0])
      return m.reply("『 اكتب الكلام اللي عايزني اقوله بلصوت مع الأمر 🍬 』");

    const text = args.join(" ");
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      text
    )}&tl=ar&client=tw-ob`;

    const res = await axios.get(url, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent": "Mozilla/5.0",
        Referer: "https://translate.google.com/",
      },
    });

    const inputFile = join(tmpdir(), `${Date.now()}.mp3`);
    const outputFile = join(tmpdir(), `${Date.now()}.ogg`);
    writeFileSync(inputFile, Buffer.from(res.data));

    // إعدادات الصوت للتعديل
    const pitch = 0.7;    // أقل من 1 = أعمق
    const speed = 0.95;   // قريب من 1 = طبيعي
    const volume = 1.3;   // أعلى شوي لتوضيح الصوت

    // تحويل mp3 → ogg/opus + تحسين الصوت
    await new Promise((resolve, reject) => {
      ffmpeg(inputFile)
        .audioFilters([
          `asetrate=44100*${pitch}`,  // تعديل العمق
          "aresample=44100",
          `atempo=${speed}`,          // سرعة الكلام
          `volume=${volume}`,          // تضخيم الصوت
          "bass=g=6",                  // رفع الجهير
          "treble=g=2",                // رفع النبرة العالية
          "loudnorm"                   // توازن الصوت
        ])
        .audioCodec("libopus")
        .format("ogg")
        .save(outputFile)
        .on("end", resolve)
        .on("error", reject);
    });

    const ptt = readFileSync(outputFile);
    unlinkSync(inputFile);
    unlinkSync(outputFile);

    await conn.sendMessage(
      m.chat,
      { audio: ptt, mimetype: "audio/ogg; codecs=opus", ptt: true },
      { quoted: m }
    );
  } catch (error) {
    console.error("TTS Error:", error);
    await m.reply(`❌ حدث خطأ أثناء تحويل النص لصوت.\n📌 تفاصيل الخطأ:\n${error.message}`);
  }
};

// الخصائص الأساسية
handler.usage = ["انطق"];
handler.category = "ai";
handler.command = ["انطق", "tts"];

// صلاحيات
handler.admin = false;
handler.botAdmin = false;
handler.owner = false;
handler.group = false;
handler.usePrefix = true;

export default handler;