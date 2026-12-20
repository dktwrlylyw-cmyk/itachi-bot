// قائمة الـ 30 شخصية (مكتوبة بشكل طبيعي)
const characters = [
    "ساتورو", "ناروتو", "ساسكي", "لوفي", "زورو", "سانجي", "ايتاتشي", "مادارا",
    "غوكو", "فيجيتا", "كيلوا", "غون", "كورابيكا", "هيسوكا", "ايرين", "ميكاسا",
    "ليفاي", "تانجيرو", "نيزوكو", "زينيتسو", "غيو", "سيتاما", "جينوس", "لايت",
    "ال", "كانيكي", "توكا", "اولمايت", "ديكو", "باكوغو"
];

// دالة لتنظيف النص من الهمزات والتشكيل
function normalizeText(text) {
    return text
        .replace(/[أإآء]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .trim();
}

// دالة تحويل الاسم إلى الشكل المفكك المطلوب كمثال للإجابة (غ و ك و)
function getDisassembledAnswer(text) {
    return normalizeText(text).split('').join(' ');
}

// دالة لتنظيف وتوحيد المسافات من إجابة اللاعب للتحقق
function formatPlayerInput(text) {
    const clean = normalizeText(text);
    // إزالة أي فواصل أو رموز غير المسافات وتوحيد المسافات بين الحروف
    return clean.replace(/[^\u0600-\u06FF\s]/g, '').trim().replace(/\s+/g, ' ');
}

let handler = async (m, { conn, command }) => {
    if (!global.fakkak) global.fakkak = { games: {}, scores: {} };

    // أمر إلغاء اللعبة
    if (command === 'الغاء_فكك' || command === 'إلغاء_فكك') {
        if (!global.fakkak.games[m.chat]) {
            return m.reply("❌ لا توجد لعبة تفكيك قائمة بالفعل لإلغائها.");
        }
        
        clearTimeout(global.fakkak.games[m.chat].timeout);
        delete global.fakkak.games[m.chat];
        delete global.fakkak.scores[m.chat];
        
        return m.reply("🛑 تم إلغاء لعبة التفكيك بنجاح.");
    }

    // أمر البدء "فكك"
    if (global.fakkak.games[m.chat]) {
        return m.reply("⚠️ هناك لعبة تفكيك قائمة بالفعل في هذه المجموعة!");
    }

    global.fakkak.scores[m.chat] = {};
    sendNextRound(m, conn, 1);
};

// دالة إرسال الجولة
async function sendNextRound(m, conn, round) {
    if (!global.fakkak) global.fakkak = { games: {}, scores: {} };

    const rawName = characters[Math.floor(Math.random() * characters.length)];
    const cleanName = normalizeText(rawName);
    const expectedAnswer = getDisassembledAnswer(cleanName); // الإجابة الصح (مفككة بمسافات)

    const caption = `╭──〔 🧩 تـفـكـيـك 〕──⬣\n\n` +
                    `🎮 الجولة: ${round}/10\n\n` +
                    `🔤 فكك الكلمة:\n\n` +
                    `➠ 『 ${cleanName} 』\n\n` +
                    `⏳ الوقت: 30 ثانية\n` +
                    `🏆 أول إجابة صحيحة = 1 نقطة\n\n` +
                    `╰──⬣`;

    await conn.sendMessage(m.chat, { text: caption }, { quoted: m });

    global.fakkak.games[m.chat] = {
        answer: expectedAnswer, // الإجابة المفككة المطلوبة (مثل: غ و ك و)
        rawName: cleanName,
        round: round,
        timeout: setTimeout(async () => {
            if (!global.fakkak.games[m.chat]) return;

            const currentGame = global.fakkak.games[m.chat];
            const currentRound = currentGame.round;
            const correctAnswer = currentGame.answer;

            // مسح الجولة الحالية لمنع استقبال إجابات
            delete global.fakkak.games[m.chat];

            await conn.sendMessage(m.chat, { 
                text: `⏰ انتهى وقت الجولة!\n✅ التفكيك الصحيح: ${correctAnswer}` 
            });

            if (currentRound >= 10) {
                finishGame(m, conn);
            } else {
                setTimeout(() => {
                    sendNextRound(m, conn, currentRound + 1);
                }, 2000);
            }
        }, 30000)
    };
}

// دالة إنهاء اللعبة وعرض النتيجة النهائية
async function finishGame(m, conn) {
    const scores = global.fakkak.scores[m.chat] || {};
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        await conn.sendMessage(m.chat, { 
            text: `╭──〔 👑 انتهت اللعبة 〕──⬣\n\nلم يشارك أحد في هذه اللعبة!\n\n╰──⬣` 
        });
    } else {
        const winner = entries[0][0];
        const winnerScore = entries[0][1];

        if (global.db?.users[winner]) {
            global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 500;
        }

        const finalMsg = `╭──〔 👑 انتهت اللعبة 〕──⬣\n\n` +
                         `🏆 البطل: @${winner.split('@')[0]}\n` +
                         `⭐ النقاط: ${winnerScore}/10\n\n` +
                         `🎉 مبروك الفوز!\n\n` +
                         `╰──⬣`;

        await conn.sendMessage(m.chat, { text: finalMsg, mentions: [winner] });
    }

    delete global.fakkak.games[m.chat];
    delete global.fakkak.scores[m.chat];
}

// معالج الإجابات
handler.before = async (m, { conn }) => {
    if (!m.text || !global.fakkak?.games[m.chat]) return;

    const game = global.fakkak.games[m.chat];
    const player = m.sender;
    
    // تنسيق كتابة اللاعب للتحقق مما إذا كان قد فكك الكلمة بمسافات أم لا
    const playerInput = formatPlayerInput(m.text);

    // إهمال الإجابة إذا لم تطابق التفكيك المطلوبة
    if (playerInput !== game.answer) return;

    // إلغاء مؤقت الوقت وتنظيف الجولة فوراً لمنع إجابات أخرى
    clearTimeout(game.timeout);

    // إضافة النقطة لأول فائز
    if (!global.fakkak.scores[m.chat][player]) global.fakkak.scores[m.chat][player] = 0;
    global.fakkak.scores[m.chat][player]++;

    const entries = Object.entries(global.fakkak.scores[m.chat])
        .sort((a, b) => b[1] - a[1]);

    const leaderboard = entries.map(([id, score], i) => {
        const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤";
        return `${medal} @${id.split('@')[0]} : ${score}`;
    }).join('\n');

    const mentions = entries.map(([id]) => id);

    const roundSuccessMsg = `╭──〔 🎉 صحيحة! 〕──⬣\n\n` +
                            `👤 الفائز: @${player.split('@')[0]}\n` +
                            `✅ الإجابة: ${game.answer}\n` +
                            `⭐ +1 نقطة\n\n` +
                            `📊 النقاط:\n${leaderboard}\n\n` +
                            `╰──⬣`;

    await conn.sendMessage(m.chat, { text: roundSuccessMsg, mentions: [player, ...mentions] }, { quoted: m });

    const currentRound = game.round;
    delete global.fakkak.games[m.chat]; // مسح حالة الجولة لمنع أي إجابات تالية

    if (currentRound >= 10) {
        finishGame(m, conn);
        return;
    }

    // الانتقال للجولة التالية بعد 2 ثانية
    setTimeout(() => {
        sendNextRound(m, conn, currentRound + 1);
    }, 2000);
};

handler.help = ['فكك', 'الغاء_فكك'];
handler.tags = ['games'];
handler.command = ['فكك', 'الغاء_فكك', 'إلغاء_فكك'];

export default handler;