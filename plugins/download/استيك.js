// استيك.js
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import cheerio from 'cheerio';
import ffmpeg from 'fluent-ffmpeg';
import { execSync } from 'child_process';

const tmpDir = path.resolve('./tmp');
if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

const handler = async (m, { conn, text, args, command }) => {
    try {
        const query = text ? text.trim() : '';
        if (!query) return m.reply('❗ يرجى كتابة اسم أو وصف للبحث عن ملصق متحرك.\nمثال: .استيك غوكو');

        await m.reply(`⏳ جاري البحث عن أفضل النتائج لـ *"${query}"* ومعالجتها كملصق عالي الجودة...`);

        // --- وظائف البحث والاسكرابنج ---
        const searchSources = [
            // Pinterest Scraping
            async (q) => {
                const html = await axios.get(`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}+gif`, { 
                    headers: { 'User-Agent': 'Mozilla/5.0' } 
                }).then(res => res.data);
                const $ = cheerio.load(html);
                const results = [];
                $('img').each((i, el) => {
                    const src = $(el).attr('src')?.replace('/236x/', '/originals/');
                    if (src && src.includes('.gif')) results.push(src);
                });
                return results;
            },
            // Tenor Search
            async (q) => {
                const html = await axios.get(`https://tenor.com/search/${encodeURIComponent(q)}-gifs`).then(res => res.data);
                const $ = cheerio.load(html);
                const results = [];
                $('.Gif img').each((i, el) => {
                    const src = $(el).attr('src');
                    if (src) results.push(src);
                });
                return results;
            },
            // Giphy Search (Public/Web)
            async (q) => {
                const html = await axios.get(`https://giphy.com/search/${encodeURIComponent(q)}`).then(res => res.data);
                const $ = cheerio.load(html);
                const results = [];
                $('picture img').each((i, el) => {
                    const src = $(el).attr('src');
                    if (src && src.includes('.gif')) results.push(src);
                });
                return results;
            }
        ];

        let gifUrls = [];
        for (let search of searchSources) {
            try {
                const res = await search(query);
                if (res && res.length > 0) gifUrls.push(...res);
            } catch (e) { console.error("Search source error:", e.message); }
        }

        // إزالة التكرار وتصفية الروابط
        gifUrls = [...new Set(gifUrls)].filter(u => u.startsWith('http'));

        if (gifUrls.length === 0) throw new Error("لم يتم العثور على نتائج عالية الدقة لهذه الكلمة.");

        // محاولة معالجة أفضل 5 نتائج بالترتيب حتى تنجح واحدة
        let success = false;
        const topResults = gifUrls.slice(0, 8); 

        for (let gifUrl of topResults) {
            try {
                const inPath = path.join(tmpDir, `input_${Date.now()}.gif`);
                const outWebp = path.join(tmpDir, `sticker_${Date.now()}.webp`);

                // تحميل الملف
                const response = await axios.get(gifUrl, { responseType: 'arraybuffer', timeout: 10000 });
                fs.writeFileSync(inPath, Buffer.from(response.data));

                // المعالجة باستخدام FFMPEG لضمان مقاس 1:1 وجودة عالية
                await new Promise((resolve, reject) => {
                    ffmpeg(inPath)
                        .inputOptions(['-t 5']) // أقصى مدة 5 ثواني للملصق
                        .videoFilters([
                            `fps=15`, // عدد الفريمات لضمان سلاسة الحركة
                            `scale='if(gt(iw,ih),512,-1)':'if(gt(iw,ih),-1,512)'`, // تغيير الحجم مع الحفاظ على التناسب
                            `pad=512:512:(512-iw)/2:(512-ih)/2:color=0x00000000`  // إضافة حواف شفافة لجعلها 1:1
                        ])
                        .outputOptions([
                            '-c:v libwebp',
                            '-lossless 0',
                            '-q:v 40',      // الجودة (كلما قل الرقم زاد الضغط، 40-60 ممتاز للواتساب)
                            '-preset default',
                            '-loop 0',      // تكرار لانهائي
                            '-an',          // إزالة الصوت
                            '-vsync 0'
                        ])
                        .toFormat('webp')
                        .save(outWebp)
                        .on('end', resolve)
                        .on('error', reject);
                });

                // إرسال الملصق
                await conn.sendMessage(m.chat, { 
                    sticker: fs.readFileSync(outWebp),
                    mimetype: 'image/webp'
                }, { quoted: m });

                // تنظيف الملفات المؤقتة
                if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
                if (fs.existsSync(outWebp)) fs.unlinkSync(outWebp);

                success = true;
                break; // إنهاء الحلقة عند النجاح
            } catch (err) {
                console.error("Conversion failed for one link, trying next...");
                continue;
            }
        }

        if (!success) throw new Error("فشلت معالجة جميع الروابط المتاحة. جرب كلمة بحث أخرى.");

    } catch (error) {
        await m.reply("❌ " + error.message);
    }
};

// الخصائص الأساسية
handler.usage = ["استيك"];
handler.category = "sticker";
handler.command = ["استيك", "sticker", "متحرك"];

export default handler;