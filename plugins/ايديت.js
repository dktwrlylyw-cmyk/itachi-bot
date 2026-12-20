import axios from 'axios';

const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Accept': '*/*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://www.pinterest.com/',
    'Origin': 'https://www.pinterest.com'
};

/** روابط iht/720p محظورة (403). المسار الشغال: iht/expMp4 + _720w.mp4 */
function fixPinterestVideoUrl(url) {
    if (!url) return url;
    return url
        .replace(/\/videos\/(?:iht|mc)\/720p\/(.+?)\.mp4(?:\?.*)?$/i, '/videos/iht/expMp4/$1_720w.mp4')
        .replace(/\/videos\/iht\/(?!expMp4|hls)([^/]+)\/(.+?)\.mp4(?:\?.*)?$/i, '/videos/iht/expMp4/$2_720w.mp4');
}

async function getPlayableFromPidgets(pinId) {
    try {
        const res = await axios.get('https://widgets.pinterest.com/v3/pidgets/pins/info/', {
            params: { pin_ids: pinId },
            timeout: 15000,
            headers
        });
        const list = res.data?.data?.[0]?.videos?.video_list;
        if (!list) return null;
        return list.V_720P?.url || list.V_HLSV3_MOBILE?.url || list.V_HLSV4?.url || null;
    } catch {
        return null;
    }
}

async function searchPinterestVideos(query) {
    const queries = [
        `${query} edit`,
        `${query} anime edit`,
        `${query} uchiha edit`,
        `${query} amv`,
        `${query} edit short`,
        query
    ];

    const seen = new Set();
    const videos = [];

    for (const q of queries) {
        try {
            const res = await axios.get('https://api.siputzx.my.id/api/s/pinterest', {
                params: { query: q },
                timeout: 15000,
                headers: { 'User-Agent': headers['User-Agent'] }
            });

            if (!res.data?.status || !Array.isArray(res.data.data)) continue;

            for (const item of res.data.data) {
                if (item.type !== 'video' || !item.video_url) continue;

                const id = item.id || item.pin || item.video_url;
                if (!id || seen.has(id)) continue;
                seen.add(id);

                videos.push({
                    id,
                    title: item.grid_title || item.description || query,
                    url: fixPinterestVideoUrl(item.video_url),
                    pinId: String(item.id || '').replace(/\D/g, ''),
                    pin: item.pin,
                    image: item.image_url,
                    description: item.description || ''
                });

                if (videos.length >= 8) break;
            }
            if (videos.length >= 8) break;
        } catch (e) {
            // نكمل على الاستعلام التالي
        }
    }

    return videos;
}

async function downloadVideo(url) {
    const vidRes = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 90000,
        maxContentLength: 25 * 1024 * 1024,
        headers: {
            ...headers,
            Accept: 'video/mp4,video/*;q=0.9,*/*;q=0.8'
        },
        validateStatus: (s) => s >= 200 && s < 400
    });
    const buffer = Buffer.from(vidRes.data);
    if (buffer.length < 5000) throw new Error('small');
    const sig = buffer.slice(4, 8).toString();
    if (sig !== 'ftyp' && buffer[0] !== 0x00) throw new Error('not mp4');
    return buffer;
}

const handler = async (m, { conn, text }) => {
    if (!text) {
        return m.reply(
            '❌ *أدخل اسم الشخصية*\n\n' +
            '📌 مثال:\n`.ايديت ايتاتشي`\n`.ايديت ليفاي | 2`\n\n' +
            '> يجيب فيديوهات إيديت من **Pinterest**'
        );
    }

    const parts = text.trim().split('|');
    const query = parts[0].trim();
    let index = parts[1] ? parseInt(parts[1].trim(), 10) : 1;
    if (isNaN(index) || index < 1) index = 1;
    if (index > 5) return m.reply('⚠️ الحد الأقصى 5 نتائج.');

    await m.reply(`⚡ *جاري جلب الإيديت من Pinterest (${index}/5)...* 🕸`);

    try {
        const videos = await searchPinterestVideos(query);

        if (!videos.length) {
            throw new Error('ما لقيت أي إيديت فيديو على Pinterest. جرب اسم ثاني أو أضف كلمة "edit".');
        }
        if (!videos[index - 1]) {
            throw new Error(`ما في نتيجة رقم \( {index}. المتاح: 1- \){videos.length}`);
        }

        const video = videos[index - 1];

        await m.reply(`📥 *جاري تحميل الإيديت...*`);

        let buffer;
        const urls = [video.url];
        if (video.pinId) {
            const pidgetUrl = await getPlayableFromPidgets(video.pinId);
            if (pidgetUrl && pidgetUrl.endsWith('.mp4')) urls.unshift(pidgetUrl);
        }

        let lastErr;
        for (const u of [...new Set(urls)]) {
            try {
                buffer = await downloadVideo(u);
                break;
            } catch (e) {
                lastErr = e;
            }
        }
        if (!buffer) throw lastErr || new Error('فشل تحميل الفيديو');

        const caption =
            `✨ *تم جلب الإيديت من Pinterest!*\n\n` +
            `📌 ${video.title}\n` +
            `🔢 \( {index}/ \){Math.min(5, videos.length)}\n` +
            `🔗 المصدر: Pinterest`;

        await conn.sendMessage(m.chat, {
            video: buffer,
            caption: caption,
            mimetype: 'video/mp4'
        }, { quoted: m });

        if (index < Math.min(5, videos.length) && videos[index]) {
            await conn.sendButton(m.chat, {
                bodyText: `هل تريد الإيديت التالي؟`,
                footerText: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                buttons: [{
                    name: 'quick_reply',
                    params: {
                        display_text: 'التالي ⏭️',
                        id: `.ايديت ${query} | ${index + 1}`
                    }
                }],
                mentions: [m.sender]
            }, m);
        }

        await m.react('⚔️');
    } catch (e) {
        console.error('edit error:', e?.message || e);
        await m.react('❌');
        m.reply(`⚠️ *خطأ:* ${e.message || 'فشل جلب/إرسال الفيديو'}`);
    }
};

handler.command = ['ايديت', 'edit'];
handler.help = ['ايديت [اسم]'];
handler.tags = ['download', 'search'];
handler.usage = ['ايديت'];
handler.category = 'tools';

export default handler;