// دالة لخلط عناصر المصفوفة عشوائياً
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

let handler = async (m, { conn, command }) => {
    if (!global.flagGame) global.flagGame = { games: {}, scores: {} };

    // أمر إلغاء لعبة الأعلام
    if (command === 'الغاء_علم' || command === 'إلغاء_علم') {
        if (!global.flagGame.games[m.chat]) {
            return m.reply("❌ لا توجد لعبة أعلام قائمة بالفعل لإلغائها.");
        }
        
        clearTimeout(global.flagGame.games[m.chat].timeout);
        delete global.flagGame.games[m.chat];
        delete global.flagGame.scores[m.chat];
        
        return m.reply("🛑 تم إلغاء لعبة الأعلام بنجاح.");
    }

    // أمر بدء اللعبة
    if (global.flagGame.games[m.chat]) {
        return m.reply("⚠️ هناك لعبة أعلام قائمة بالفعل في هذه المجموعة!");
    }

    global.flagGame.scores[m.chat] = {};
    sendNextRound(m, conn, 1);
};

// دالة إرسال الجولة
async function sendNextRound(m, conn, round) {
    if (!global.flagGame) global.flagGame = { games: {}, scores: {} };

    try {
        const res = await fetch("https://gist.githubusercontent.com/Kyutaka101//raw/dcbecff259b1d94615d7c48079ed1396ed42ef67/gistfile1.txt");
        const data = await res.json();

        // اختيار الدولة الصحيحة
        const targetCountry = data[Math.floor(Math.random() * data.length)];
        const correctAnswer = targetCountry.name.trim();

        // اختيار 3 دول خادعة خاطئة
        let wrongChoices = [];
        while (wrongChoices.length < 3) {
            const randomItem = data[Math.floor(Math.random() * data.length)].name.trim();
            if (randomItem !== correctAnswer && !wrongChoices.includes(randomItem)) {
                wrongChoices.push(randomItem);
            }
        }

        // دمج الإجابات وخلطها
        const allChoices = shuffle([correctAnswer, ...wrongChoices]);

        // بناء الأزرار الـ 4
        const buttons = allChoices.map((choice) => ({
            name: "quick_reply",
            params: {
                display_text: choice,
                id: `flag_${choice}`
            }
        }));

        // نص الرسالة
        const bodyText = `🌍 *خمن اسم العلم* (${round}/10)\n🎯 اختر الدولة الصحيحة بالأسفل:`;

        // إرسال الرسالة باستخدام sendButton
        await conn.sendButton(m.chat, {
            imageUrl: targetCountry.img,
            bodyText: bodyText,
            footerText: "⏳ معك 30 ثانية للإجابة (أسرع إجابة تفوز!)",
            buttons: buttons,
            mentions: [m.sender],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            }
        }, m);

        global.flagGame.games[m.chat] = {
            answer: correctAnswer,
            image: targetCountry.img,
            round: round,
            isAnswered: false, // لمنع إجابة أكثر من شخص في نفس الجولة
            timeout: setTimeout(async () => {
                if (!global.flagGame.games[m.chat]) return;

                const currentGame = global.flagGame.games[m.chat];
                const currentRound = currentGame.round;
                const rightAnswer = currentGame.answer;

                delete global.flagGame.games[m.chat];

                await conn.sendMessage(m.chat, { 
                    text: `⏰ *انتهى الوقت!* لم يتعرف أحد على العلم.\nالإجابة الصحيحة هي: *${rightAnswer}*` 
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

    } catch (e) {
        console.error(e);
        m.reply("❌ حدث خطأ أثناء جلب بيانات الأعلام، يرجى المحاولة لاحقاً.");
    }
}

// دالة إنهاء اللعبة وعرض النتيجة النهائية والترتيب
async function finishGame(m, conn) {
    const scores = global.flagGame.scores[m.chat] || {};
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        await conn.sendMessage(m.chat, { 
            text: `👑 *انتهت اللعبة!* لم يشارك أحد أو يجيب أحد إجابة صحيحة.` 
        });
    } else {
        const winner = entries[0][0];

        // ترتيب جميع المشاركين حسب النقاط
        const leaderboard = entries.map(([id, score], i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤";
            return `${medal} @${id.split('@')[0]} : ${score} نقطة`;
        }).join('\n');

        // إضافة المكافأة للبطل في داتا بيز المستخدم
        if (global.db?.users[winner]) {
            global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 500;
            global.db.users[winner].cookies = (global.db.users[winner].cookies || 0) + 10;
        }

        const finalMsg = `🏆 *انتهت اللعبة! ترتيب الأبطال:*\n\n${leaderboard}\n\n🎁 *المكافأة للبطل:* @${winner.split('@')[0]} (+500 XP & 🍪 +10 Cookies)`;

        await conn.sendMessage(m.chat, { 
            text: finalMsg, 
            mentions: entries.map(e => e[0]) 
        });
    }

    delete global.flagGame.games[m.chat];
    delete global.flagGame.scores[m.chat];
}

// معالج الضغط على الأزرار والإجابات
handler.before = async (m, { conn }) => {
    if (!global.flagGame?.games[m.chat]) return;

    const game = global.flagGame.games[m.chat];

    // إهمال الرسالة إذا تمت الإجابة بالفعل من لاعب آخر في هذه الجولة
    if (game.isAnswered) return;

    const player = m.sender;

    // استخراج النص من زر الضغط أو كتابة العضو
    let userSelection = "";
    if (m.selectedButtonId && m.selectedButtonId.startsWith('flag_')) {
        userSelection = m.selectedButtonId.replace('flag_', '').trim().toLowerCase();
    } else if (m.text) {
        userSelection = m.text.trim().toLowerCase();
    } else {
        return;
    }

    const correctAnswer = game.answer.trim().toLowerCase();

    // إهمال الإجابة الخاطئة
    if (userSelection !== correctAnswer) return;

    // تمييز أن الجولة تم حسمها فوراً
    game.isAnswered = true;

    // إلغاء مؤقت الوقت للجولة
    clearTimeout(game.timeout);

    // إضافة النقطة للاعب الأسرع
    if (!global.flagGame.scores[m.chat][player]) {
        global.flagGame.scores[m.chat][player] = 0;
    }
    global.flagGame.scores[m.chat][player]++;

    // إضافة جوائز الجولة المباشرة
    if (global.db?.users[player]) {
        global.db.users[player].xp = (global.db.users[player].xp || 0) + 100;
        global.db.users[player].cookies = (global.db.users[player].cookies || 0) + 2;
    }

    const roundSuccessMsg = `🎉 *إجابة صحيحة وسريعة!*\n👤 الفائز بالجولة: @${player.split('@')[0]} (+1 نقطة)\n🎯 الدولة هي: *${game.answer}*`;

    await conn.sendMessage(m.chat, { text: roundSuccessMsg, mentions: [player] }, { quoted: m });

    const currentRound = game.round;
    delete global.flagGame.games[m.chat];

    // الانتهاء وعرض جدول النقاط أو الانتقال للجولة التالية
    if (currentRound >= 10) {
        finishGame(m, conn);
        return;
    }

    setTimeout(() => {
        sendNextRound(m, conn, currentRound + 1);
    }, 2000);
};

handler.help = ['علم', 'الغاء_علم'];
handler.tags = ['games'];
handler.command = ['علم', 'country', 'الغاء_علم', 'إلغاء_علم'];

export default handler;