import axios from "axios";
import ffmpeg from "fluent-ffmpeg";
import { tmpdir } from "os";
import { writeFileSync, readFileSync, unlinkSync } from "fs";
import { join } from "path";

const handler = async (m, { conn, text, args }) => {
    try {
        if (!text) return m.reply("『 اكتب الكلام اللي عايز جوجو ساتورو ينطقه ♾️ 』");

        let textToSpeech = text;
        const isArabic = /[\u0600-\u06FF]/.test(text);

        // الترجمة التلقائية لأن الموديل أعجمي
        if (isArabic) {
            try {
                const transRes = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q=${encodeURIComponent(text)}`);
                textToSpeech = transRes.data[0][0][0];
            } catch (e) {
                console.error("Translation Error");
            }
        }

        const model = "animation.gojo"; 
        const apiUrl = `https://www.emam-api.web.id/home/sections/Ai/api/PremiumTts/generate-audio?text=${encodeURIComponent(textToSpeech)}&model=${model}`;

        await m.reply(`『 جاري استدعاء غوجو... 🤞✨ 』\n\n*الترجمة:* ${textToSpeech}`);

        const res = await axios.get(apiUrl, { 
            responseType: "arraybuffer",
            timeout: 30000 // مهلة 30 ثانية
        });

        const inputFile = join(tmpdir(), `gojo_${Date.now()}.mp3`);
        const outputFile = join(tmpdir(), `gojo_${Date.now()}.ogg`);
        
        writeFileSync(inputFile, Buffer.from(res.data));

        await new Promise((resolve, reject) => {
            ffmpeg(inputFile)
                .audioCodec("libopus")
                .format("ogg")
                .audioFilters(["loudnorm"])
                .on("end", resolve)
                .on("error", reject)
                .save(outputFile);
        });

        await conn.sendMessage(m.chat, { 
            audio: readFileSync(outputFile), 
            mimetype: "audio/ogg; codecs=opus", 
            ptt: true 
        }, { quoted: m });

        // تنظيف الملفات
        unlinkSync(inputFile);
        unlinkSync(outputFile);

    } catch (error) {
        console.error("Gojo API Error:", error);
        await m.reply("❌ عذراً، يبدو أن غوجو مشغول في معالجة 'المجال اللانهائي' حالياً (خطأ في. السيرفر).");
    }
};

handler.usage = ["صوت غوجو"];
handler.category = "ai";
handler.command = ["صوت غوجو", "غوجو", "gojo"];

export default handler;