import crypto from 'crypto';
import https from 'https';
import { execSync } from 'child_process';
import fs from 'fs';
import { Sticker } from 'wa-sticker-formatter';

const NEWSLETTER = {
    name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
    jid: '120363429927228603@newsletter'
};

const fwd = {
    isForwarded: true,
    forwardingScore: 1,
    forwardedNewsletterMessageInfo: {
        newsletterJid: NEWSLETTER.jid,
        newsletterName: NEWSLETTER.name,
        serverMessageId: 0
    }
};

const box = (...lines) =>
`*❍━━━══━━❪🕸❫━━══━━━❍*\n${lines.join('\n')}\n*❍━━━══━━❪🕸❫━━══━━━❍*`;

async function tfetch(url, opts = {}, ms = 15000) {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), ms);
    try {
        return await fetch(url, { ...opts, signal: c.signal });
    } finally {
        clearTimeout(t);
    }
}

async function getSharp() {
    try {
        const m = await import('sharp');
        return m.default;
    } catch {
        console.error('ERROR: SHARP LIBRARY IS NOT INSTALLED');
        throw new Error('مـكـتـبـة sharp غـيـر مـثـبـتـة — npm install sharp');
    }
}

async function makeTrayWebp(buffer) {
    const sharp = await getSharp();
    return sharp(buffer, { animated: false }).resize(252, 252, { fit: 'cover' }).webp().toBuffer();
}

async function makeBlankTrayWebp() {
    const sharp = await getSharp();
    return sharp({
        create: {
            width: 252, height: 252, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 }
        }
    }).webp().toBuffer();
}

async function makeThumbnailJpeg(buffer) {
    const sharp = await getSharp();
    return sharp(buffer).resize(252, 252, { fit: 'cover' }).jpeg().toBuffer();
}

function sha256(buffer) {
    return crypto.createHash('sha256').update(buffer).digest();
}

function toB64Url(buffer) {
    return Buffer.from(buffer).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function uploadToServer(conn, buffer, { hkdf, mediaPath, mediaKey = crypto.randomBytes(32) }) {
    const expanded = Buffer.from(crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from(hkdf), 112));
    const iv = expanded.subarray(0, 16);
    const cipherKey = expanded.subarray(16, 48);
    const macKey = expanded.subarray(48, 80);
    const cipher = crypto.createCipheriv('aes-256-cbc', cipherKey, iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const mac = crypto.createHmac('sha256', macKey).update(iv).update(encrypted).digest().subarray(0, 10);
    const encBuffer = Buffer.concat([encrypted, mac]);
    const fileSha256 = sha256(buffer);
    const fileEncSha256 = sha256(encBuffer);
    
    const iq = await conn.query({
        tag: 'iq', attrs: {
            id: conn.generateMessageTag?.() ?? Date.now().toString(), to: 's.whatsapp.net', type: 'set', xmlns: 'w:m'
        },
        content: [{ tag: 'media_conn', attrs: {} }]
    });
    
    const mediaConn = iq.content?.find(v => v.tag === 'media_conn');
    if (!mediaConn) throw new Error('media_conn غـيـر مـوجـود');
    const auth = mediaConn.attrs?.auth;
    if (!auth) throw new Error('auth غـيـر مـوجـود');
    const hosts = (mediaConn.content || []).filter(v => v.tag === 'host').map(v => v.attrs?.hostname).filter(Boolean);
    if (!hosts.length) throw new Error('لا يـوجـد host لـلـرفـع');
    
    const token = encodeURIComponent(fileEncSha256.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, ''));
    let lastError;
    
    for (const host of hosts) {
        try {
            const json = await new Promise((resolve, reject) => {
                const url = new URL(`https://${host}${mediaPath}/${token}?auth=${encodeURIComponent(auth)}&token=${token}`);
                const req = https.request({
                    hostname: url.hostname, port: 443, path: url.pathname + url.search, method: 'POST',
                    headers: {
                        Origin: 'https://web.whatsapp.com', Referer: 'https://web.whatsapp.com/', 'Content-Type': 'application/octet-stream', 'Content-Length': encBuffer.length
                    }
                }, res => {
                    let body = '';
                    res.on('data', c => body += c);
                    res.on('end', () => {
                        if (res.statusCode < 200 || res.statusCode >= 300) return reject(new Error(`فـشـل الـرفـع ${res.statusCode}`));
                        try { resolve(JSON.parse(body)); } catch { reject(new Error('رد غـيـر JSON')); }
                    });
                });
                req.on('error', reject);
                req.write(encBuffer);
                req.end();
            });
            const directPath = json.direct_path ?? json.directPath ?? json.url ?? json.path;
            if (!directPath) throw new Error('directPath غـيـر مـوجـود');
            return { mediaKey, fileLength: buffer.length, fileSha256, fileEncSha256, directPath, ...json };
        } catch (e) {
            lastError = e;
        }
    }
    throw lastError ?? new Error('جـمـيـع مـحـاولات الـرفـع فـشـلـت');
}

async function sendStickerPack(conn, m, pack, query) {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    const stickersMetadata = [];
    
    for (const item of pack) {
        const fileName = `${toB64Url(sha256(item.buffer))}.webp`;
        zip.file(fileName, item.buffer);
        stickersMetadata.push({
            fileName, isAnimated: true, emojis: ['🎬'], accessibilityLabel: '', isLottie: false, mimetype: 'image/webp'
        });
    }
    
    const trayIconFileName = 'tray_icon.webp';
    const traySource = pack[0]?.buffer;
    const trayBuffer = traySource ? await makeTrayWebp(traySource) : await makeBlankTrayWebp();
    zip.file(trayIconFileName, trayBuffer);
    
    console.log('STARTING ANIMATED STICKER PACK UPLOAD...');
    const archive = await zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' });
    const packUpload = await uploadToServer(conn, archive, {
        hkdf: 'WhatsApp Sticker Pack Keys', mediaPath: '/mms/sticker-pack'
    });
    
    const thumbnailBuffer = await makeThumbnailJpeg(trayBuffer);
    const thumbUpload = await uploadToServer(conn, thumbnailBuffer, {
        hkdf: 'WhatsApp Sticker Pack Thumbnail Keys', mediaPath: '/mms/thumbnail-sticker-pack', mediaKey: packUpload.mediaKey
    });
    
    console.log('SENDING ANIMATED STICKER PACK RELAY MESSAGE...');
    await conn.relayMessage(m.chat, {
        messageContextInfo: { messageSecret: crypto.randomBytes(32) },
        stickerPackMessage: {
            stickerPackId: 'Pack_Anim_' + crypto.randomBytes(8).toString('hex'),
            name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 ',
            publisher: 'لا تسرق',
            packDescription: '🍃',
            stickers: stickersMetadata,
            fileLength: packUpload.fileLength,
            fileSha256: packUpload.fileSha256,
            fileEncSha256: packUpload.fileEncSha256,
            mediaKey: packUpload.mediaKey,
            directPath: packUpload.directPath,
            mediaKeyTimestamp: Math.floor(Date.now() / 1000),
            stickerPackSize: packUpload.fileLength,
            stickerPackOrigin: 2,
            trayIconFileName,
            thumbnailDirectPath: thumbUpload.directPath,
            thumbnailSha256: thumbUpload.fileSha256,
            thumbnailEncSha256: thumbUpload.fileEncSha256,
            thumbnailHeight: 252,
            thumbnailWidth: 252,
            imageDataHash: thumbUpload.fileSha256.toString('base64')
        }
    }, { quoted: m });
    console.log('ANIMATED STICKER PACK SENT SUCCESSFULLY');
}

// دالة تحويل الفيديو / GIF إلى WebP متحرك
async function makeAnimatedWebp(buffer, index, packName, authorName) {
    const ts = Date.now();
    const inp = `./tmp_pk_${ts}_${index}.mp4`;
    const out = `./tmp_pk_${ts}_${index}.webp`;
    try {
        fs.writeFileSync(inp, buffer);
        console.log(`PROCESSING ANIMATED MEDIA ${index} WITH FFMPEG...`);
        
        // تحويل الفيديو إلى WebP متحرك بخيارات خفيفة ليقبلها الواتساب
        execSync(
            `ffmpeg -y -i "${inp}" -t 3 -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000" -loop 0 -ss 00:00:00 -preset default -an -vsync 0 -q:v 60 "${out}"`,
            { stdio: 'pipe' }
        );
        
        const webpBuffer = fs.readFileSync(out);
        console.log(`INJECTING METADATA FOR ANIMATED STICKER ${index}...`);
        
        const sticker = new Sticker(webpBuffer, {
            pack: packName || '⛩️ 𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿 ⛩️',
            author: authorName || '𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕',
            type: "full",
            quality: 60
        });
        
        const finalStickerBuffer = await sticker.build();
        return {
            buffer: finalStickerBuffer,
            isAnimated: true
        };
    } finally {
        try { if (fs.existsSync(inp)) fs.unlinkSync(inp); } catch {}
        try { if (fs.existsSync(out)) fs.unlinkSync(out); } catch {}
    }
}

const handler = async (m, { conn, bot, text, prefix, command }) => {
    if (!text) return m.reply(
        box(
            `*❲ 🎬 ❳ أمـر حـزمـة الـمـلـصـقـات الـمـتـحـركـة*`,
            `*❲ 📝 ❳ الاسـتـخـدام:* ${prefix}${command} + بـحـث`,
            `❲ 💡 ❳ مثال: ${prefix}${command} انمي متحرك`
        )
    );
    
    const count = 15; // تقليل العدد لأن حجم الملصقات المتحركة أضخم
    const query = text.trim() + ' gif'; // إضافة كلمة gif للبحث تلقائياً عن نتائج متحركة
    
    await conn.sendMessage(m.chat, {
        text: box(
            `*❲ 🔎 ❳ جـاري الـبـحـث عـن ملصقات متحركة: ${text.trim()}*`,
            `*❲ 🔢 ❳ الـعـدد الـمـطـلـوب: ${count} ملصق متحرك*`
        ),
        contextInfo: fwd
    }, { quoted: m });

    try {
        console.log(`FETCHING GIFS FROM PINTEREST FOR QUERY: ${query.toUpperCase()}`);
        const res = await bot.Api.search.pinterestImages({ q: query });
        const arr = res?.data;
        
        if (!arr || arr.length === 0) {
            return m.reply(box(`*❲ 😕 ❳ لا تـوجـد نـتـائـج مـتـحـركـة لـ: ${text.trim()}*`));
        }

        const urls = arr.map(item => item.url).filter(Boolean);
        const UA = 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36';
        const pack = [];
        const defaultPack = bot.config?.info?.copyright?.pack || '𝑰𝑻𝑨𝑪𝑯𝑰';
        const defaultAuthor = bot.config?.info?.copyright?.author || '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸';

        for (let i = 0; i < urls.length && pack.length < count; i++) {
            try {
                console.log(`DOWNLOADING MEDIA ${i + 1}/${urls.length}...`);
                const r = await tfetch(urls[i], { headers: { 'User-Agent': UA } }, 15000);
                if (!r.ok) continue;

                const mediaBuffer = Buffer.from(await r.arrayBuffer());
                const stickerItem = await makeAnimatedWebp(mediaBuffer, i, defaultPack, defaultAuthor);
                pack.push(stickerItem);
            } catch (err) {
                console.error(`ERROR PROCESSING ANIMATED MEDIA AT INDEX ${i}:`, err.message.toUpperCase());
            }
        }

        if (!pack.length) return m.reply(box(`*❲ ❌ ❳ تـعـذر مـعـالـجـة أي ملصق متحرك*`));

        await conn.sendMessage(m.chat, {
            text: box(
                `*❲ ✅ ❳ تـم تـجـهـيـز ${pack.length} ملصق متحرك*`,
                `*❲ 📤 ❳ جـاري إرسـال الـحـزمـة...*`
            ),
            contextInfo: fwd
        }, { quoted: m });

        await sendStickerPack(conn, m, pack, query);
    } catch (e) {
        console.error('CRITICAL ERROR IN ANIMATED STICKER PACK HANDLER:', e);
        m.reply(box(`*❲ ❌ ❳ خـطـأ:* ${e.message}`));
    }
};

handler.usage = ['حزمة_متحركة'];
handler.category = 'sticker';
handler.command = ['ملصقات_متحركة', 'باكج_متحرك', 'animpack', 'حزمة_متحركة'];
export default handler;