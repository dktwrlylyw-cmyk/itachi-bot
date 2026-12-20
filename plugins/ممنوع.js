import axios from 'axios';
import { fileTypeFromBuffer } from 'file-type';

const API_BASE = 'https://engez.a7a.online/api/v1';

async function uploadToUguu(buffer, ext) {
    const FormData = (await import('form-data')).default;
    const form = new FormData();
    form.append('files[]', buffer, `file.${ext}`);

    try {
        const response = await axios.post('https://uguu.se/upload.php', form, {
            headers: {
                ...form.getHeaders()
            },
            timeout: 30000
        });

        if (!response.data?.files?.[0]?.url) {
            throw new Error('فشل في رفع الملف');
        }

        return response.data.files[0].url;
    } catch (error) {
        throw new Error(`فشل رفع الملف: ${error.message}`);
    }
}

async function checkNSFW(imageUrl) {
    try {
        const params = new URLSearchParams();
        params.append('imageUrl', imageUrl);

        const response = await axios.get(`${API_BASE}/tools/nsfw-checker?${params.toString()}`, {
            timeout: 30000
        });

        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل فحص الصورة');
        }

        return response.data.response;
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال');
    }
}

export default async function before(m, { conn, bot }) {
    if (!m.message) return false;

    if (m.mtype === 'imageMessage' || m.mtype === 'stickerMessage') {
        try {
            const buffer = await m.download();
            if (!buffer) return false;

            const fileInfo = await fileTypeFromBuffer(buffer);
            const ext = fileInfo?.ext || (m.mtype === 'stickerMessage' ? 'webp' : 'jpg');

            const imageUrl = await uploadToUguu(buffer, ext);
            if (!imageUrl) return false;

            const result = await checkNSFW(imageUrl);
            if (!result || !result.label) return false;

            const label = result.label.toLowerCase();
            const confidence = parseFloat(result.confidence);

            if ((label === 'porn' || label === 'hentai' || label === 'sexy') && confidence >= 50) {
                try {
                    await conn.sendMessage(m.chat, { delete: m.key });

                    let admins = [];
                    if (m.isGroup) {
                        const groupMetadata = await conn.groupMetadata(m.chat);
                        admins = groupMetadata.participants
                            .filter(p => p.admin)
                            .map(p => p.id);
                    }

                    await conn.sendMessage(m.chat, {
                        text: `🚫 *تم حذف المحتوى غير اللائق*\n\n@${m.sender.split('@')[0]} ممنوع نشر المحتوى الإباحي!\n\n📌 *السبب:* تم اكتشاف محتوى إباحي بنسبة ${confidence}%\n\n*قَالَ رسُولُ اللَّه ﷺ: إِنَّ اللَّهَ لَا يُحِبُّ الْفَاحِشَ الْمُتَفَحِّشَ*`,
                        mentions: [m.sender, ...admins],
                        contextInfo: {
                            forwardingScore: 999,
                            isForwarded: true,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: "120363429927228603@newsletter",
                                newsletterName: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸"
                            }
                        }
                    }, { quoted: m });

                    return true;
                } catch (err) {
                    console.error('Error:', err.message);
                }
            }
        } catch (e) {
            console.error('Error:', e.message);
        }
    }

    return false;
}