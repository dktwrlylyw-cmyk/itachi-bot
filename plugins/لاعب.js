// قائمة اللاعبين مع روابط الصور
const playersData = [
    { name: "لامين يمال", img: "https://files.catbox.moe/a74b0n.jpg" },
    { name: "سوبوسلاي", img: "https://files.catbox.moe/285syz.jpg" },
    { name: "ميسي", img: "https://i.postimg.cc/L8cNC7KD/9fea059b90f6394a8d62b25483271c17-(1).jpg" },
    { name: "محمود صابر", img: "https://files.catbox.moe/eglgyq.jpg" },
    { name: "جواو نيفيز", img: "https://files.catbox.moe/pmsmn3.jpg" },
    { name: "كوكوريا", img: "https://files.catbox.moe/4v9gyk.jpg" },
    { name: "فيرتز", img: "https://files.catbox.moe/agwr8t.jpg" },
    { name: "أوديغارد", img: "https://files.catbox.moe/ff9bv0.jpg" },
    { name: "كريم أديمي", img: "https://files.catbox.moe/naq90n.jpg" },
    { name: "هافرتز", img: "https://files.catbox.moe/nhh2od.jpg" },
    { name: "هازارد", img: "https://files.catbox.moe/o3z5rv.jpg" },
    { name: "ستيفن جيرارد", img: "https://files.catbox.moe/vkbjqm.jpg" },
    { name: "جيرد مولر", img: "https://files.catbox.moe/tijko0.jpg" },
    { name: "دافيد فيا", img: "https://files.catbox.moe/oy5fnc.jpg" },
    { name: "لويس فيغو", img: "https://files.catbox.moe/m77ima.jpg" },
    { name: "روني", img: "https://files.catbox.moe/6lyeqd.jpg" },
    { name: "ديل بييرو", img: "https://files.catbox.moe/44xekg.jpg" },
    { name: "كيليني", img: "https://files.catbox.moe/t1g2dy.jpg" },
    { name: "كوستاكورتا", img: "https://files.catbox.moe/i8kotz.jpg" },
    { name: "ماونت", img: "https://files.catbox.moe/0ce86u.jpg" },
    { name: "غريزمان", img: "https://files.catbox.moe/6tx2ms.jpg" },
    { name: "بوجبا", img: "https://i.postimg.cc/GmxHV86v/2b046b8b093fbcca890b03c29b0ad709.jpg" },
    { name: "بيبي", img: "https://i.postimg.cc/RFNhWPhK/65e1b84428850b4c6b484fa68e4bc8d9.jpg" },
    { name: "ريفالدو", img: "https://i.postimg.cc/j5L2D8C0/275cde5f968a6f5878d4b4b3b0ee568e.jpg" },
    { name: "ساليبا", img: "https://i.postimg.cc/NMSMm1ry/269cd8b9b5ee1c039640af7ee32db5df.jpg" },
    { name: "شرقي", img: "https://i.postimg.cc/brnvTsQV/d566c7ea9737a73ce344b7418058631c.jpg" },
    { name: "هنري", img: "https://i.postimg.cc/g2s2N96s/807e42242d1827a831610cfa0c769ec1.jpg" },
    { name: "برونو", img: "https://i.postimg.cc/R0bVxcdY/1739b48a39fb9a38d4f3ff4c21e5b455.jpg" },
    { name: "ديبالا", img: "https://i.postimg.cc/wTcqjKFY/0762dcfdf7332a7f624a29a25ddef1c5.jpg" },
    { name: "ايساك", img: "https://i.postimg.cc/ht2KV9k4/69476e8696a886117e94f18b965ebdbc.jpg" },
    { name: "لوريس", img: "https://i.postimg.cc/d3RY3d2p/4b2490dc6bc053f53593946ce21ea8db.jpg" },
    { name: "زيكو", img: "https://i.postimg.cc/pLLHVmpc/e942b54854ec08ddcc5f73ba61ac9cbe.jpg" },
    { name: "انزو", img: "https://i.postimg.cc/C5s3S0Y0/0963e2e8e340b2c6e58970eea05ab5bf.jpg" },
    { name: "بوشكاش", img: "https://i.postimg.cc/yYVqnDXN/d06d43f7e03a5eb3da7a2e5dd744d766.jpg" },
    { name: "بلاتيني", img: "https://i.postimg.cc/9QM65skm/748bee44f94401a03255c849aed794c6.jpg" },
    { name: "محمد صلاح", img: "https://i.postimg.cc/HW9RJpG2/0d7adff8a63230ddbe4f11c7d3a5d91a.jpg" }
];

// دالة لخلط عناصر المصفوفة عشوائياً
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

let handler = async (m, { conn, command }) => {
    if (!global.playerGame) global.playerGame = { games: {}, scores: {} };

    // أمر إلغاء اللعبة
    if (command === 'الغاء_لاعب' || command === 'إلغاء_لاعب') {
        if (!global.playerGame.games[m.chat]) {
            return m.reply("❌ لا توجد لعبة قائمة بالفعل لإلغائها.");
        }
        
        clearTimeout(global.playerGame.games[m.chat].timeout);
        delete global.playerGame.games[m.chat];
        delete global.playerGame.scores[m.chat];
        
        return m.reply("🛑 تم إلغاء لعبة خمن اللاعب بنجاح.");
    }

    // أمر بدء اللعبة
    if (global.playerGame.games[m.chat]) {
        return m.reply("⚠️ هناك لعبة لاعب قائمة بالفعل في هذه المجموعة!");
    }

    global.playerGame.scores[m.chat] = {};
    // إنشاء مصفوفة لتتبع اللاعبين الذين ظهروا
    sendNextRound(m, conn, 1, []);
};

// دالة إرسال الجولة
async function sendNextRound(m, conn, round, usedPlayers = []) {
    if (!global.playerGame) global.playerGame = { games: {}, scores: {} };

    try {
        // فلترة اللاعبين غير المجهزين في هذه اللعبة لمنع التكرار
        const availablePlayers = playersData.filter(p => !usedPlayers.includes(p.name.trim()));

        // في حال نفاد اللاعبين غير المستخدمين
        const pool = availablePlayers.length > 0 ? availablePlayers : playersData;

        // اختيار اللاعب الصحيح
        const targetPlayer = pool[Math.floor(Math.random() * pool.length)];
        const correctAnswer = targetPlayer.name.trim();

        // إضافة اللاعب الحالي لقائمة المستخدمين
        usedPlayers.push(correctAnswer);

        // اختيار 3 لاعبين خادعين
        let wrongChoices = [];
        while (wrongChoices.length < 3) {
            const randomItem = playersData[Math.floor(Math.random() * playersData.length)].name.trim();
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
                id: `player_${choice}`
            }
        }));

        const bodyText = `🏃‍♂️ *خمن اسم اللاعب* (${round}/10)\n🎯 اختر اللاعب الصحيح بالأسفل:`;

        await conn.sendButton(m.chat, {
            imageUrl: targetPlayer.img,
            bodyText: bodyText,
            footerText: "⏳ معك 30 ثانية للإجابة (أسرع إجابة تفوز!)",
            buttons: buttons,
            mentions: [m.sender],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            }
        }, m);

        global.playerGame.games[m.chat] = {
            answer: correctAnswer,
            image: targetPlayer.img,
            round: round,
            usedPlayers: usedPlayers, // حفظ قائمة المستعملين
            isAnswered: false, // لمنع الإجابة المزدوجة
            timeout: setTimeout(async () => {
                if (!global.playerGame.games[m.chat]) return;

                const currentGame = global.playerGame.games[m.chat];
                const currentRound = currentGame.round;
                const rightAnswer = currentGame.answer;
                const currentUsed = currentGame.usedPlayers;

                delete global.playerGame.games[m.chat];

                await conn.sendMessage(m.chat, { 
                    text: `⏰ *انتهى الوقت!* لم يلاحظ أحد اللاعب.\nالإجابة الصحيحة هي: *${rightAnswer}*` 
                });

                if (currentRound >= 10) {
                    finishGame(m, conn);
                } else {
                    setTimeout(() => {
                        sendNextRound(m, conn, currentRound + 1, currentUsed);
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
    const scores = global.playerGame.scores[m.chat] || {};
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        await conn.sendMessage(m.chat, { 
            text: `👑 *انتهت اللعبة!* لم يشارك أحد أو يجيب أحد إجابة صحيحة.` 
        });
    } else {
        const winner = entries[0][0];

        // ترتيب كافة المشاركين
        const leaderboard = entries.map(([id, score], i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤";
            return `${medal} @${id.split('@')[0]} : ${score} نقطة`;
        }).join('\n');

        // إضافة المكافأة للبطل في داتا بيز المستخدم
        if (global.db?.users[winner]) {
            global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 500;
            global.db.users[winner].cookies = (global.db.users[winner].cookies || 0) + 10;
        }

        const finalMsg = `🏆 *انتهت اللعبة وترتيب الأبطال:*\n\n${leaderboard}\n\n🎁 *المكافأة للبطل:* @${winner.split('@')[0]} (+500 XP & 🍪 +10 Cookies)`;

        await conn.sendMessage(m.chat, { 
            text: finalMsg, 
            mentions: entries.map(e => e[0]) 
        });
    }

    delete global.playerGame.games[m.chat];
    delete global.playerGame.scores[m.chat];
}

// معالج الضغط على الأزرار والإجابات
handler.before = async (m, { conn }) => {
    if (!global.playerGame?.games[m.chat]) return;

    const game = global.playerGame.games[m.chat];
    
    // إذا تمت الإجابة بالفعل على هذا الدور
    if (game.isAnswered) return;

    const player = m.sender;

    // استخراج النص من زر الضغط أو كتابة العضو
    let userSelection = "";
    if (m.selectedButtonId && m.selectedButtonId.startsWith('player_')) {
        userSelection = m.selectedButtonId.replace('player_', '').trim().toLowerCase();
    } else if (m.text) {
        userSelection = m.text.trim().toLowerCase();
    } else {
        return;
    }

    const correctAnswer = game.answer.trim().toLowerCase();

    // إهمال الإجابة الخاطئة
    if (userSelection !== correctAnswer) return;

    // تمييز أنه تم حل الجولة لمنع أي إجابة أخرى
    game.isAnswered = true;

    // إلغاء مؤقت الوقت للجولة الحالية
    clearTimeout(game.timeout);

    // إضافة النقطة للاعب الأسرع
    if (!global.playerGame.scores[m.chat][player]) {
        global.playerGame.scores[m.chat][player] = 0;
    }
    global.playerGame.scores[m.chat][player]++;

    // إضافة جوائز الإجابة السريعة
    if (global.db?.users[player]) {
        global.db.users[player].xp = (global.db.users[player].xp || 0) + 100;
        global.db.users[player].cookies = (global.db.users[player].cookies || 0) + 2;
    }

    const roundSuccessMsg = `🎉 *إجابة صحيحة وسريعة!* \n👤 الفائز بالجولة: @${player.split('@')[0]} (+1 نقطة)\n🎯 الإجابة هي: *${game.answer}*`;

    await conn.sendMessage(m.chat, { text: roundSuccessMsg, mentions: [player] }, { quoted: m });

    const currentRound = game.round;
    const currentUsed = game.usedPlayers;

    delete global.playerGame.games[m.chat];

    // الانتهاء أو الذهاب للجولة التالية
    if (currentRound >= 10) {
        finishGame(m, conn);
        return;
    }

    setTimeout(() => {
        sendNextRound(m, conn, currentRound + 1, currentUsed);
    }, 2000);
};

handler.help = ['لاعب', 'الغاء_لاعب'];
handler.tags = ['games'];
handler.command = ['لاعب', 'الغاء_لاعب', 'إلغاء_لاعب'];

export default handler;