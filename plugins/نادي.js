// قائمة الأندية مع روابط الصور
const clubsData = [
    { name: "لاتسيو", img: "https://files.catbox.moe/98w9br.jpg" },
    { name: "دينامو زغرب", img: "https://files.catbox.moe/sqfmci.jpg" },
    { name: "مالمو", img: "https://files.catbox.moe/tnecli.jpg" },
    { name: "شاختار دونيتسك", img: "https://files.catbox.moe/p1xfg1.jpg" },
    { name: "نيوكاسل", img: "https://files.catbox.moe/328qu8.jpg" },
    { name: "نوتينغهام", img: "https://files.catbox.moe/o2at2k.jpg" },
    { name: "بورنموث", img: "https://files.catbox.moe/9w7t0u.jpg" },
    { name: "ارسنال", img: "https://files.catbox.moe/8qm2jw.jpg" },
    { name: "فولهام", img: "https://files.catbox.moe/fy5qqr.jpg" },
    { name: "استون فيلا", img: "https://files.catbox.moe/pd49r0.jpg" },
    { name: "ريال سوسيداد", img: "https://files.catbox.moe/a65k3h.jpg" },
    { name: "ريال بلد الوليد", img: "https://files.catbox.moe/esapgv.jpg" },
    { name: "خيتافي", img: "https://files.catbox.moe/mtv6jn.jpg" },
    { name: "اتليتكو مدريد", img: "https://files.catbox.moe/dbjfq6.jpg" },
    { name: "فياريال", img: "https://files.catbox.moe/mrr4xk.jpg" },
    { name: "جنوى", img: "https://files.catbox.moe/r1t4s2.jpg" },
    { name: "بولونيا", img: "https://files.catbox.moe/ktoqfn.jpg" },
    { name: "دورتموند", img: "https://files.catbox.moe/96vhra.jpg" },
    { name: "اياكس", img: "https://files.catbox.moe/n3jppj.jpg" },
    { name: "اينتراخت فرانكفورت", img: "https://files.catbox.moe/r9vh0f.jpg" }
];

// دالة لخلط عناصر المصفوفة عشوائياً
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

let handler = async (m, { conn, command }) => {
    if (!global.clubGame) global.clubGame = { games: {}, scores: {} };

    // أمر إلغاء اللعبة
    if (command === 'الغاء_نادي' || command === 'إلغاء_نادي') {
        if (!global.clubGame.games[m.chat]) {
            return m.reply("❌ لا توجد لعبة نادٍ قائمة بالفعل لإلغائها.");
        }
        
        clearTimeout(global.clubGame.games[m.chat].timeout);
        delete global.clubGame.games[m.chat];
        delete global.clubGame.scores[m.chat];
        
        return m.reply("🛑 تم إلغاء لعبة خمن النادي بنجاح.");
    }

    // أمر بدء اللعبة
    if (global.clubGame.games[m.chat]) {
        return m.reply("⚠️ هناك لعبة نادٍ قائمة بالفعل في هذه المجموعة!");
    }

    global.clubGame.scores[m.chat] = {};
    sendNextRound(m, conn, 1);
};

// دالة إرسال الجولة
async function sendNextRound(m, conn, round) {
    if (!global.clubGame) global.clubGame = { games: {}, scores: {} };

    try {
        // اختيار النادي الصحيح
        const targetClub = clubsData[Math.floor(Math.random() * clubsData.length)];
        const correctAnswer = targetClub.name.trim();

        // اختيار 3 أندية خادعة خاطئة
        let wrongChoices = [];
        while (wrongChoices.length < 3) {
            const randomItem = clubsData[Math.floor(Math.random() * clubsData.length)].name.trim();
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
                id: `club_${choice}`
            }
        }));

        // نص سطرين فقط
        const bodyText = `⚽ *خمن اسم النادي* (${round}/10)\n🎯 اختر النادي الصحيح بالأسفل:`;

        // إرسال الرسالة باستخدام sendButton
        await conn.sendButton(m.chat, {
            imageUrl: targetClub.img,
            bodyText: bodyText,
            footerText: "⏳ معك 30 ثانية للإجابة",
            buttons: buttons,
            mentions: [m.sender],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            }
        }, m);

        global.clubGame.games[m.chat] = {
            answer: correctAnswer,
            image: targetClub.img,
            round: round,
            timeout: setTimeout(async () => {
                if (!global.clubGame.games[m.chat]) return;

                const currentGame = global.clubGame.games[m.chat];
                const currentRound = currentGame.round;
                const rightAnswer = currentGame.answer;

                delete global.clubGame.games[m.chat];

                await conn.sendMessage(m.chat, { 
                    text: `⏰ *انتهى الوقت!* الإجابة هي: *${rightAnswer}*` 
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
        m.reply("❌ حدث خطأ أثناء بدء اللعبة، يرجى المحاولة لاحقاً.");
    }
}

// دالة إنهاء اللعبة وعرض النتيجة النهائية
async function finishGame(m, conn) {
    const scores = global.clubGame.scores[m.chat] || {};
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        await conn.sendMessage(m.chat, { 
            text: `👑 *انتهت اللعبة!* لم يشارك أحد.` 
        });
    } else {
        const winner = entries[0][0];
        const winnerScore = entries[0][1];

        // إضافة المكافأة في داتا بيز المستخدم
        if (global.db?.users[winner]) {
            global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 500;
            global.db.users[winner].cookies = (global.db.users[winner].cookies || 0) + 10;
        }

        const finalMsg = `🏆 *انتهت اللعبة*\n🥇 البطل: @${winner.split('@')[0]} (${winnerScore}/10 نقاط)\n🎁 المكافأة: +500 XP & 🍪 +10 Cookies`;

        await conn.sendMessage(m.chat, { text: finalMsg, mentions: [winner] });
    }

    delete global.clubGame.games[m.chat];
    delete global.clubGame.scores[m.chat];
}

// معالج الضغط على الأزرار والإجابات
handler.before = async (m, { conn }) => {
    if (!global.clubGame?.games[m.chat]) return;

    const game = global.clubGame.games[m.chat];
    const player = m.sender;

    // استخراج النص من زر الضغط أو كتابة العضو
    let userSelection = "";
    if (m.selectedButtonId && m.selectedButtonId.startsWith('club_')) {
        userSelection = m.selectedButtonId.replace('club_', '').trim().toLowerCase();
    } else if (m.text) {
        userSelection = m.text.trim().toLowerCase();
    } else {
        return;
    }

    const correctAnswer = game.answer.trim().toLowerCase();

    // إهمال الإجابة الخاطئة
    if (userSelection !== correctAnswer) return;

    // إلغاء التايمر عند الإجابة الصحيحة
    clearTimeout(game.timeout);

    if (!global.clubGame.scores[m.chat][player]) global.clubGame.scores[m.chat][player] = 0;
    global.clubGame.scores[m.chat][player]++;

    // إضافة جوائز الجولة المباشرة
    if (global.db?.users[player]) {
        global.db.users[player].xp = (global.db.users[player].xp || 0) + 100;
        global.db.users[player].cookies = (global.db.users[player].cookies || 0) + 2;
    }

    const entries = Object.entries(global.clubGame.scores[m.chat])
        .sort((a, b) => b[1] - a[1]);

    const leaderboard = entries.map(([id, score], i) => {
        const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤";
        return `${medal} @${id.split('@')[0]} : ${score}`;
    }).join('\n');

    const roundSuccessMsg = `🎉 *صحيح!* @${player.split('@')[0]} (+1 نقطة)\n📊 *النقاط:\n${leaderboard}*`;

    await conn.sendMessage(m.chat, { text: roundSuccessMsg, mentions: [player, ...entries.map(e => e[0])] }, { quoted: m });

    const currentRound = game.round;
    delete global.clubGame.games[m.chat];

    if (currentRound >= 10) {
        finishGame(m, conn);
        return;
    }

    setTimeout(() => {
        sendNextRound(m, conn, currentRound + 1);
    }, 2000);
};

handler.help = ['نادي', 'الغاء_نادي'];
handler.tags = ['games'];
handler.command = ['نادي', 'نادي', 'الغاء_نادي', 'إلغاء_نادي'];

export default handler;