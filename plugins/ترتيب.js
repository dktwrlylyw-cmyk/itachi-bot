// قائمة الـ 30 شخصية
const characters = [
    "ساتورو", "ناروتو", "ساسكي", "لوفي", "زورو", "سانجي", "ايتاتشي", "مادارا",
    "غوكو", "فيجيتا", "كيلوا", "غون", "كورابيكا", "هيسوكا", "ايرين", "ميكاسا",
    "ليفاي", "تانجيرو", "نيزوكو", "زينيتسو", "غيو", "سيتاما", "جينوس", "لايت",
    "ال", "كانيكي", "توكا", "اولمايت", "ديكو", "باكوغو"
];

// دالة لتنظيف النص من الهمزات والتشكيل والمسافات
function cleanText(text) {
    return text
        .replace(/[أإآء]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/\s+/g, '') // إزالة كافة المسافات
        .trim();
}

// دالة لخبطة/عكس حروف الكلمة عشوائياً
function scrambleWord(text) {
    const letters = cleanText(text).split('');
    
    // إعادة خلط الحروف حتى نضمن عدم بقائها بنفس الترتيب الأصلي (للكلمات أكثر من حرفين)
    let scrambled = letters.slice();
    if (letters.length > 2) {
        while (scrambled.join('') === letters.join('')) {
            scrambled.sort(() => Math.random() - 0.5);
        }
    } else {
        scrambled.sort(() => Math.random() - 0.5);
    }
    
    return scrambled.join(' ');
}

let handler = async (m, { conn, command }) => {
    if (!global.tarteeb) global.tarteeb = { games: {}, scores: {} };

    // أمر إلغاء لعبة الترتيب
    if (command === 'الغاء_ترتيب' || command === 'إلغاء_ترتيب') {
        if (!global.tarteeb.games[m.chat]) {
            return m.reply("❌ لا توجد لعبة ترتيب قائمة بالفعل لإلغائها.");
        }
        
        clearTimeout(global.tarteeb.games[m.chat].timeout);
        delete global.tarteeb.games[m.chat];
        delete global.tarteeb.scores[m.chat];
        
        return m.reply("🛑 تم إلغاء لعبة الترتيب بنجاح.");
    }

    // أمر البدء "ترتيب"
    if (global.tarteeb.games[m.chat]) {
        return m.reply("⚠️ هناك لعبة ترتيب قائمة بالفعل في هذه المجموعة!");
    }

    global.tarteeb.scores[m.chat] = {};
    sendNextRound(m, conn, 1);
};

// دالة إرسال الجولة
async function sendNextRound(m, conn, round) {
    if (!global.tarteeb) global.tarteeb = { games: {}, scores: {} };

    const rawName = characters[Math.floor(Math.random() * characters.length)];
    const targetClean = cleanText(rawName); // الإجابة الصحيحة مرتبة (غوكو)
    const scrambledQuestion = scrambleWord(targetClean); // الحروف المخلطة (ك و غ و)

    const caption = `╭──〔 🧩 تــرــتــيــب 〕──⬣\n\n` +
                    `🎮 الجولة: ${round}/10\n\n` +
                    `🔤 رتب الحروف لتكوين الكلمة:\n\n` +
                    `➠ 『 ${scrambledQuestion} 』\n\n` +
                    `⏳ الوقت: 30 ثانية\n` +
                    `🏆 أول إجابة صحيحة = 1 نقطة\n\n` +
                    `╰──⬣`;

    await conn.sendMessage(m.chat, { text: caption }, { quoted: m });

    global.tarteeb.games[m.chat] = {
        answer: targetClean,              // الكلمة المرتبة المطلوبة (غوكو)
        scrambled: scrambledQuestion,
        round: round,
        timeout: setTimeout(async () => {
            if (!global.tarteeb.games[m.chat]) return;

            const currentGame = global.tarteeb.games[m.chat];
            const currentRound = currentGame.round;
            const correctAnswer = currentGame.answer;

            // مسح الجولة الحالية لمنع استقبال إجابات
            delete global.tarteeb.games[m.chat];

            await conn.sendMessage(m.chat, { 
                text: `⏰ انتهى وقت الجولة!\n✅ الترتيب الصحيح: ${correctAnswer}` 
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
    const scores = global.tarteeb.scores[m.chat] || {};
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

    delete global.tarteeb.games[m.chat];
    delete global.tarteeb.scores[m.chat];
}

// معالج الإجابات
handler.before = async (m, { conn }) => {
    if (!m.text || !global.tarteeb?.games[m.chat]) return;

    const game = global.tarteeb.games[m.chat];
    const player = m.sender;
    
    // تنظيف كتابة اللاعب من المسافات والهمزات للتحقق
    const playerInput = cleanText(m.text);

    // إهمال الإجابة إذا لم تطابق الكلمة الصحيحة
    if (playerInput !== game.answer) return;

    // إلغاء مؤقت الوقت وتنظيف الجولة فوراً لمنع إجابات أخرى
    clearTimeout(game.timeout);

    // إضافة النقطة لأول فائز
    if (!global.tarteeb.scores[m.chat][player]) global.tarteeb.scores[m.chat][player] = 0;
    global.tarteeb.scores[m.chat][player]++;

    const entries = Object.entries(global.tarteeb.scores[m.chat])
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
    delete global.tarteeb.games[m.chat]; // مسح حالة الجولة لمنع أي إجابات تالية

    if (currentRound >= 10) {
        finishGame(m, conn);
        return;
    }

    // الانتقال للجولة التالية بعد 2 ثانية
    setTimeout(() => {
        sendNextRound(m, conn, currentRound + 1);
    }, 2000);
};

handler.help = ['ترتيب', 'الغاء_ترتيب'];
handler.tags = ['games'];
handler.command = ['ترتيب', 'الغاء_ترتيب', 'إلغاء_ترتيب'];

export default handler;