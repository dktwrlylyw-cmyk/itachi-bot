import axios from "axios";

const UA =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getYtmp3Url(ytUrl) {
    const sources = [
        {
            name: "savenow",
            init: () =>
                axios.get("https://p.savenow.to/ajax/download.php", {
                    params: {
                        copyright: 0,
                        format: "mp3",
                        url: ytUrl,
                        api: "dfcb6d76f2f6a9894gjkege8a4ab232222"
                    },
                    timeout: 30000,
                    headers: { "User-Agent": UA },
                    validateStatus: () => true
                })
        },
        {
            name: "loader.to",
            init: () =>
                axios.get("https://loader.to/ajax/download.php", {
                    params: { format: "mp3", url: ytUrl },
                    timeout: 30000,
                    headers: { "User-Agent": UA },
                    validateStatus: () => true
                })
        }
    ];

    for (const src of sources) {
        try {
            const dlInit = await src.init();
            const progressUrl = dlInit.data?.progress_url;
            if (!progressUrl) continue;

            for (let i = 0; i < 18; i++) {
                await sleep(3000);
                const prog = await axios.get(progressUrl, {
                    timeout: 15000,
                    headers: { "User-Agent": UA },
                    validateStatus: () => true
                });

                console.log(`📥 ${src.name} progress:`, prog.data?.progress);

                if (prog.data?.success === 1 && prog.data?.download_url) {
                    return prog.data.download_url;
                }

                const text = String(prog.data?.text || "").toLowerCase();
                if (prog.data?.success === 0 && text.includes("error")) break;
            }
        } catch (e) {
            console.log(`⚠️ ${src.name} failed:`, e?.message);
        }
    }

    return null;
}

async function downloadBuffer(url) {
    const res = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 120000,
        maxRedirects: 8,
        headers: {
            "User-Agent": UA,
            Accept: "*/*",
            Referer: "https://p.savenow.to/"
        },
        validateStatus: () => true
    });

    if (res.status < 200 || res.status >= 300) {
        throw new Error(`فشل تنزيل الملف (${res.status})`);
    }

    const buf = Buffer.from(res.data);
    if (!buf.length || buf.length < 8000) {
        throw new Error("الملف المستلم فارغ أو تالف.");
    }

    const head = buf.slice(0, 32).toString("utf8").toLowerCase();
    if (head.includes("<html") || head.includes("<!doctype")) {
        throw new Error("الرابط رجع صفحة ويب بدل ملف صوت.");
    }

    return buf;
}

const handler = async (m, { conn, text, usedPrefix, command }) => {

    if (!text?.trim()) {
        await m.react("❕");
        return m.reply(
`╭━━━〔 𝑰𝑻𝑨𝑪𝑯𝑰 𝑴𝑼𝑺𝑰𝑪 🩸 〕━━━╮
┃
┃ 🎵 *اكتب اسم الأغنية أولًا*
┃
┃ 🔎 مثال:
┃ ❯ \( {usedPrefix} \){command} 505
┃
┃ ✦ *حتى في الظلام.. سأجد لك ما تبحث عنه*
┃
╰━━━━━━━━━━━━━━━━━━━━╯`
        );
    }

    const query = text.trim();

    await m.react("🔎");

    await m.reply(
`╭━━━〔 𝑰𝑻𝑨𝑪𝑯𝑰 𝑺𝑬𝑨𝑹𝑪𝑯 👁️ 〕━━━╮
┃
┃ 🔍 *الشارينغان يمسح الظلام...*
┃
┃ 🎧 *${query}*
┃
┃ ⏳ انتظر قليلًا...
╰━━━━━━━━━━━━━━━━━━━━╯`
    );

    try {

        const search = await axios.get(
            "https://api.siputzx.my.id/api/s/youtube",
            {
                params: { query },
                timeout: 30000,
                headers: { "User-Agent": UA },
                validateStatus: () => true
            }
        );

        console.log("🔎 YT Search Status:", search.status);

        if (search.status !== 200 || !search.data?.status) {
            throw new Error("فشل البحث. حاول مرة أخرى أو غيّر اسم الأغنية.");
        }

        const results = search.data?.data;

        if (!Array.isArray(results) || !results.length) {
            throw new Error("لم يتم العثور على الأغنية المطلوبة.");
        }

        const video =
            results.find(
                (v) =>
                    v?.type === "video" &&
                    v?.url &&
                    (v?.seconds || 0) >= 60 &&
                    (v?.seconds || 9999) <= 900
            ) || results.find((v) => v?.type === "video" && v?.url) || results[0];

        if (!video?.url) {
            throw new Error("لم يتم العثور على رابط صالح للأغنية.");
        }

        const title = video.title || query;
        const author = video.author?.name || "غير معروف";
        const duration = video.timestamp || video.duration?.timestamp || "غير معروفة";
        const ytUrl = video.url;

        console.log("🎵 Video:", title, ytUrl);

        await m.react("📥");

        await m.reply(
`╭━━━〔 𝑰𝑻𝑨𝑪𝑯𝑰 𝑫𝑶𝑾𝑵𝑳𝑶𝑨𝑫 🩸 〕━━━╮
┃
┃ 🎵 *تم العثور على الهدف...*
┃
┃ ✦ *${title}*
┃ 👤 *${author}*
┃
┃ 📥 *جاري سحب الصوت بالشارينغان*
┃ ⏳ قد يستغرق بضع ثوانٍ
╰━━━━━━━━━━━━━━━━━━━━╯`
        );

        const downloadUrl = await getYtmp3Url(ytUrl);

        if (!downloadUrl) {
            throw new Error("فشل استخراج رابط الصوت. حاول مرة أخرى بعد قليل.");
        }

        console.log("🔗 Download URL OK");

        const audioBuffer = await downloadBuffer(downloadUrl);

        console.log("📦 Buffer size:", audioBuffer.length);

        const fileName =
            `${title} - ${author}`
                .replace(/[\\/:*?"<>|]/g, "_")
                .slice(0, 120) +
            ".mp3";

        await conn.sendMessage(
            m.chat,
            {
                audio: audioBuffer,
                mimetype: "audio/mpeg",
                fileName,
                ptt: false
            },
            { quoted: m }
        );

        await m.react("✅");

        await m.reply(
`╭━━━〔 𝑰𝑻𝑨𝑪𝑯𝑰 𝑴𝑼𝑺𝑰𝑪 🩸 〕━━━╮
┃
┃ 🎵 *تم التحميل بنجاح...*
┃
┃ ✦ *العنوان:* ${title}
┃ 👤 *القناة:* ${author}
┃ ⏱️ *المدة:* ${duration}
┃
┃ ━━━━━━━━━━━━━━━
┃
┃ 🎧 استمتع.. فأنت تحت حماية الشارينغان
┃
┃ 𓆩 𝕴𝕿𝕬𝕮𝕳𝕴 𓆪
╰━━━━━━━━━━━━━━━━━━━━╯`
        );

    } catch (error) {

        console.error("❌ Music ERROR:", error?.response?.data || error?.message || error);

        await m.react("❌");

        let msg = error?.message || "حدث خطأ غير معروف أثناء تنفيذ الطلب.";

        if (/media upload failed/i.test(msg)) {
            msg = "واتساب رفض رفع الملف.\nجرّب أغنية أقصر أو أعد المحاولة بعد دقيقة.";
        }

        await m.reply(
`╭━━━〔 𝑰𝑻𝑨𝑪𝑯𝑰 𝑬𝑹𝑹𝑶𝑹 🩸 〕━━━╮
┃
┃ ❌ *حدث خرق في النظام...*
┃
┃ ⚠️ *السبب:*
┃ ${msg}
┃
┃ 🔄 حاول مرة أخرى لاحقًا.
╰━━━━━━━━━━━━━━━━━━━━╯`
        );
    }
};

handler.usage = ["أغنية <اسم الأغنية>"];
handler.category = "downloads";

handler.command =
    /^(أغنية|أغنيه|اغنية|اغنيه|spotify)$/i;

export default handler;