// حقوق 𝐓𝐎𝐉𝐈 𝐁𝐎𝐓 🔱 / المطور 𝒀𝒐𝒖𝒔𝒆𝒇
import { prepareWAMessageMedia } from '@whiskeysockets/baileys';

const run = async (m, { conn, text, args, bot }) => {
    const sub = global.subBots;
    if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");
    
    const bots = sub.list();
    const activeBots = bots.filter(b => b.connected && b.phone && b.id !== bot.id);
    
    if (activeBots.length === 0) return m.reply("📭 لا يوجد بوتات فرعية متصلة للإذاعة");

    // استبدل أيدي الجروبات أدناه بأيدي الجروبات التي تريد استثنائها من نشر الاستوري
    const excludedGroups = [
        "120363405472865461@g.us",
        "120363405472865461@g.us",
        "120363405472865461@g.us"
    ];

    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';
    let isMedia = /image|video|audio/i.test(mime);
    
    const colors = [
        0xFF5A6661, 0xFFC24B5C, 0xFF008000, 0xFF0000FF, 0xFF800080, 0xFF000000
    ];
    let selectedColor = colors[Math.floor(Math.random() * colors.length)];
    
    let actualText = text;
    if (actualText) {
        actualText = `*❍━━━══━━❪🕸❫━━══━━━❍*\n${actualText}\n*❍━━━══━━❪🕸❫━━══━━━❍*`;
    }

    if (!isMedia && !actualText) {
        return m.reply("❌ اكتب أي شيء أو أرسل صورة/فيديو/صوت ورد عليه.");
    }

    const statusContextInfo = {
        forwardingScore: 0,
        featureEligibilities: { canBeReshared: true, canReceiveMultiReact: true },
        pairedMediaType: 0,
        statusSourceType: 4,
        statusAttributions: [{ type: 10 }],
        isGroupStatus: true,
        statusAudienceMetadata: { audienceType: 1, listEmoji: '❄', listName: '𝐓𝐎𝐉𝐈 𝐁𝐎𝐓 🔱' },
    };

    let buffer;
    if (isMedia) {
        buffer = await q.download();
    }

    let success = 0;
    let fail = 0;
    let groupCount = 0;

    await m.reply("جاري تحضير الاستوري ونشره لجروبات البوتات الفرعية... ⏳");

    for (const b of activeBots) {
        try {
            const botConn = sub.get(b.id);
            const sock = botConn?.sock;
            if (!sock) continue;

            const groups = await sock.groupFetchAllParticipating();
            let groupList = Object.values(groups);
            
            groupList = groupList.filter(g => !excludedGroups.includes(g.id));
            groupCount += groupList.length;

            let messageToRelay;

            if (isMedia) {
                let mediaInput, key;
                if (mime.startsWith('video')) {
                    mediaInput = { video: buffer };
                    key = 'videoMessage';
                } else if (mime.startsWith('audio')) {
                    mediaInput = { audio: buffer, mimetype: mime, ptt: false };
                    key = 'audioMessage';
                } else {
                    mediaInput = { image: buffer };
                    key = 'imageMessage';
                }

                const mediaContent = await prepareWAMessageMedia(mediaInput, { upload: sock.waUploadToServer });
                
                if (!mime.startsWith('audio') && actualText) {
                    mediaContent[key].caption = actualText;
                }
                mediaContent[key].contextInfo = statusContextInfo;
                messageToRelay = mediaContent;
            } else {
                messageToRelay = {
                    extendedTextMessage: {
                        text: actualText,
                        font: 1,
                        backgroundArgb: selectedColor, 
                        contextInfo: statusContextInfo,
                    }
                };
            }

            for (const group of groupList) {
                try {
                    await sock.relayMessage(group.id, messageToRelay, {});
                    success++;
                    await new Promise(r => setTimeout(r, 2000));
                } catch (e) {
                    fail++;
                }
            }
        } catch (e) {
            console.error(`خطأ في البوت ${b.id}:`, e);
        }
    }

    await m.reply(`✅⤿ تـم نـشـر اسـتـوري الـجـروبـات 𑁍
❍━━━══━━❪🕸❫━━══━━━❍
✓🌸 الـنـجـاح: ${success}
✓❄ فـشـل: ${fail}
✓👾 الـبـوتـات: ${activeBots.length}
✓🍃 الـجـروبـات: ${groupCount}
❍━━━══━━❪🕸❫━━══━━━❍
> *𝐓𝐎𝐉𝐈 𝐁𝐎𝐓 🔱*`);
};

run.command = ["اذاعه_ستوري", "اذاعة_ستوري", "اذاعه_استوري"];
run.usage = ["اذاعه_ستوري"];
run.category = "sub";
run.noSub = true;
run.owner = true;
export default run;