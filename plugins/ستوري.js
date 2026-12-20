// ستوري_جروب.js
import { prepareWAMessageMedia } from '@whiskeysockets/baileys';

const handler = async (m, { conn, text, args, command }) => {
    try {
        const colors = [
            0xfff44336, // أحمر
            0xffe91e63, // وردي
            0xff9c27b0, // بنفسجي
            0xff673ab7, // بنفسجي غامق
            0xff3f51b5, // نيلي
            0xff2196f3, // أزرق
            0xff03a9f4, // سماوي
            0xff00bcd4, // تركواز
            0xff009688, // أخضر مزرق
            0xff4caf50, // أخضر
            0xff8bc34a, // أخضر فاتح
            0xffcddc39, // ليموني
            0xffffeb3b, // أصفر
            0xffff9800, // برتقالي
            0xffff5722  // برتقالي غامق
        ];

        let colorIndex = parseInt(args[0]);
        let selectedColor;

        if (!isNaN(colorIndex) && colorIndex >= 0 && colorIndex < colors.length) {
            selectedColor = colors[colorIndex];
        } else {
            selectedColor = colors[Math.floor(Math.random() * colors.length)];
        }

        const statusContextInfo = {
            forwardingScore: 0,
            featureEligibilities: {
                canBeReshared: true,
                canReceiveMultiReact: true,
            },
            pairedMediaType: 0,
            statusSourceType: 4,
            statusAttributions: [{ type: 10 }],
            isGroupStatus: true,
            statusAudienceMetadata: {
                audienceType: 1,
                listEmoji: "🕸",
                listName: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
            },
        };

        let q = m.quoted ? m.quoted : m;
        let mime = (q.msg || q).mimetype || "";
        let isMedia = /image|video|audio/i.test(mime);

        let actualText = isNaN(colorIndex)
            ? text
            : text.replace(args[0], "").trim();

        if (actualText) {
            actualText = `*❍━━━══━━❪🕸❫━━══━━━❍*\n${actualText}\n*❍━━━══━━❪🕸❫━━══━━━❍*`;
        }

        if (isMedia) {
            const buffer = await q.download();
            let mediaInput, key;

            if (mime.startsWith("video")) {
                mediaInput = { video: buffer };
                key = "videoMessage";
            } else if (mime.startsWith("audio")) {
                mediaInput = {
                    audio: buffer,
                    mimetype: mime,
                    ptt: false,
                };
                key = "audioMessage";
            } else {
                mediaInput = { image: buffer };
                key = "imageMessage";
            }

            const mediaContent = await prepareWAMessageMedia(mediaInput, {
                upload: conn.waUploadToServer,
            });

            if (!mime.startsWith("audio") && actualText) {
                mediaContent[key].caption = actualText;
            }

            mediaContent[key].contextInfo = statusContextInfo;

            await conn.relayMessage(m.chat, mediaContent, {});
        } else {
            if (!actualText) {
                throw new Error(
                    `اكتب نص أو رد على صورة/فيديو/صوت.\nمثال:\n.${command} استغفر الله ❤️`
                );
            }

            await conn.relayMessage(
                m.chat,
                {
                    extendedTextMessage: {
                        text: actualText,
                        font: 1,
                        backgroundArgb: selectedColor,
                        contextInfo: statusContextInfo,
                    },
                },
                {}
            );
        }
    } catch (e) {
        m.reply("❌ " + e.message);
    }
};

handler.command = ["استوري"];
handler.category = "tools";
handler.usage = ["استوري"];

// الصلاحيات
handler.admin = true;      // الأدمن فقط
handler.owner = false;     // ليس للمالك فقط
handler.group = true;
handler.botAdmin = false;
handler.usePrefix = true;

export default handler;