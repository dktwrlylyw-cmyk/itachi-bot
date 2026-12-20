// Map لحفظ حالة الألعاب لكل شات/جروب
const games = new Map();

// دالة مساعدة للتأخير
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// صيغة المنشن الحقيقي
const formatPlayerMention = (jid) => `@${jid.split('@')[0]}`;

/**
 * دالة آمنة لإرسال الرسائل مع إعادة المحاولة لمنع توقف اللعبة
 */
const safeSendMessage = async (conn, chatId, content, options = {}, retries = 2) => {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            await conn.sendMessage(chatId, content, options);
            return true;
        } catch (error) {
            if (attempt === retries) {
                return false;
            }
            await delay(1000);
        }
    }
    return false;
};

/**
 * التنظيف الشامل وتصفير المؤشرات والذاكرة
 */
const cleanupGame = (chatId) => {
    const game = games.get(chatId);
    if (game) {
        if (game.lobbyTimer) clearTimeout(game.lobbyTimer);
        if (game.bombTimer) clearTimeout(game.bombTimer);
        game.lobbyTimer = null;
        game.bombTimer = null;
        game.isProcessing = false;
        games.delete(chatId);
    }
};

/**
 * التحقق من وجود فائز
 */
const checkWinner = async (conn, chatId) => {
    const game = games.get(chatId);
    if (!game || game.state !== 'PLAYING') return true;

    if (game.players.length <= 1) {
        if (game.players.length === 1) {
            const winner = game.players[0];
            const winnerText = `🏆 الفائز هو:\n\n👑 ${formatPlayerMention(winner)}`;
            await safeSendMessage(conn, chatId, { text: winnerText, mentions: [winner] });
        } else {
            await safeSendMessage(conn, chatId, { text: '💥 تعادل! خرج جميع اللاعبين من اللعبة.' });
        }
        cleanupGame(chatId);
        return true;
    }
    return false;
};

/**
 * بدء جولة جديدة وااختيار حامل عشوائي للقنبلة
 */
const startNewRound = async (conn, chatId) => {
    const game = games.get(chatId);
    if (!game || game.state !== 'PLAYING') return;

    if (await checkWinner(conn, chatId)) return;

    const randomIndex = Math.floor(Math.random() * game.players.length);
    game.currentHolder = game.players[randomIndex];

    await sendBombStatus(conn, chatId);
};

/**
 * إرسال حالة القنبلة الحالية وبدء العداد التنازلي (20 ثانية)
 */
const sendBombStatus = async (conn, chatId) => {
    const game = games.get(chatId);
    if (!game || game.state !== 'PLAYING') return;

    if (game.bombTimer) {
        clearTimeout(game.bombTimer);
        game.bombTimer = null;
    }

    const numbers = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];
    const playersList = game.players.map((p, idx) => `${numbers[idx]} ${formatPlayerMention(p)}`).join('\n');
    const textMsg = `💣 ═══〔 القنبلة الموقوتة 〕═══\n\n${playersList}\n\n💣 القنبلة مع:\n${formatPlayerMention(game.currentHolder)}\n\n⏳ الوقت المتبقي: 20 ثانية`;

    const sent = await safeSendMessage(conn, chatId, { text: textMsg, mentions: [...game.players] });

    if (!sent) {
        const activeGame = games.get(chatId);
        if (activeGame && activeGame.state === 'PLAYING') {
            await delay(2000);
            return startNewRound(conn, chatId);
        }
        return;
    }

    // العداد 20 ثانية
    game.bombTimer = setTimeout(async () => {
        await handleExplosion(conn, chatId);
    }, 20000);
};

/**
 * التعامل مع انفجار القنبلة عند انتهاء الـ 20 ثانية
 */
const handleExplosion = async (conn, chatId) => {
    const game = games.get(chatId);
    if (!game || game.state !== 'PLAYING') return;

    if (game.isProcessing) return;
    game.isProcessing = true;

    try {
        const explodedUser = game.currentHolder;

        if (explodedUser) {
            game.players = game.players.filter(p => p !== explodedUser);

            const explodeText = `💥 انفجرت القنبلة!\n\n❌ خرج:\n${formatPlayerMention(explodedUser)}`;
            await safeSendMessage(conn, chatId, { text: explodeText, mentions: [explodedUser] });

            if (await checkWinner(conn, chatId)) return;

            await delay(2000);
            await startNewRound(conn, chatId);
        }
    } finally {
        const activeGame = games.get(chatId);
        if (activeGame) activeGame.isProcessing = false;
    }
};

/**
 * دالة بدء العد التنازلي للعبة والانطلاق
 */
const startGameCountdown = async (conn, chatId) => {
    const game = games.get(chatId);
    if (!game) return;

    if (game.lobbyTimer) {
        clearTimeout(game.lobbyTimer);
        game.lobbyTimer = null;
    }

    game.state = 'PLAYING';

    for (let i = 5; i >= 1; i--) {
        await safeSendMessage(conn, chatId, { text: `⏳ تبدأ اللعبة خلال: ${i}...` });
        await delay(1000);
    }

    await startNewRound(conn, chatId);
};

const handler = async (m, { conn, text }) => {
    const chatId = m.chat;
    const sender = m.sender;
    const args = text?.trim().toLowerCase();
    let game = games.get(chatId);

    // إلغاء/حذف اللعبة بواسطة المشاركين
    if (args === "حذف" || args === "delete" || args === "الغاء" || args === "إلغاء") {
        if (!game) return m.reply("❌ لا توجد لعبة حالياً.");
        if (!game.players.includes(sender)) {
            return m.reply("❌ فقط اللاعبون المشاركون يمكنهم إلغاء اللعبة.");
        }
        cleanupGame(chatId);
        return m.reply("🗑️ تم إلغاء اللعبة وتنظيف الغرفة.");
    }

    // 1. إنشاء غرفة جديدة عند كتابة أمر التحدي
    if (!game) {
        game = {
            chatId,
            state: 'LOBBY',
            players: [sender],
            currentHolder: null,
            lobbyTimer: null,
            bombTimer: null,
            isProcessing: false
        };

        games.set(chatId, game);

        // مؤقت 60 ثانية للانتظار في حالة عدم وصول 3 لاعبين
        game.lobbyTimer = setTimeout(async () => {
            const currentGame = games.get(chatId);
            if (currentGame && currentGame.state === 'LOBBY') {
                if (currentGame.players.length < 3) {
                    await safeSendMessage(conn, chatId, { 
                        text: '⏳ انتهت مدة الانتظار ولم يكتمل الحد الأدنى (3 لاعبين). تم إلغاء اللعبة!' 
                    });
                    cleanupGame(chatId);
                }
            }
        }, 60000);

        const textMsg = `💣 ═══〔 القنبلة الموقوتة 〕═══\n\n👥 اللاعبون (1/5)\n\n1️⃣ ${formatPlayerMention(sender)}\n\n⏳ في انتظار لاعبين إضافيين... (3 على الأقل - 5 كحد أقصى)\n⏰ المهلة العامة: 60 ثانية\n\nاكتب:\n.تحدي\n\nللانضمام.`;
        await safeSendMessage(conn, chatId, { text: textMsg, mentions: [sender] }, { quoted: m });
        return;
    }

    // 2. انضمام لاعب إضافي للانتظار
    if (game.state === 'LOBBY') {
        if (game.players.includes(sender)) {
            return m.reply('⚠️ أنت انضممت بالفعل إلى اللعبة!');
        }

        if (game.isProcessing) return;
        game.isProcessing = true;

        try {
            if (game.players.length >= 5) {
                return m.reply('⚠️ اكتمل الحد الأقصى للاعبين بالفعل (5 لاعبين)!');
            }

            game.players.push(sender);
            const count = game.players.length;

            const numbers = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];
            const playersList = game.players.map((p, idx) => `${numbers[idx]} ${formatPlayerMention(p)}`).join('\n');
            
            let statusNote = '';
            if (count < 3) {
                statusNote = `⏳ في انتظار لاعب آخر على الأقل للوصول للحد الأدنى (3)...`;
            } else if (count < 5) {
                statusNote = `✅ اكتمل الحد الأدنى! ستدأ اللعبة تلقائياً بعد 10 ثوانٍ إن لم ينضم المزيد.`;
            } else {
                statusNote = `🎉 اكتمل العدد الأقصى (5/5)!`;
            }

            const textMsg = `💣 ═══〔 القنبلة الموقوتة 〕═══\n\n👥 اللاعبون (${count}/5)\n\n${playersList}\n\n${statusNote}\n\n${count < 5 ? 'اكتب:\n.تحدي\n\nللانضمام.' : ''}`;
            await safeSendMessage(conn, chatId, { text: textMsg, mentions: [...game.players] }, { quoted: m });

            // عند وصول العدد لـ 3 لاعبين: بدء عد تنازلي 10 ثوانٍ للانطلاق
            if (count >= 3 && count < 5) {
                if (game.lobbyTimer) clearTimeout(game.lobbyTimer);
                game.lobbyTimer = setTimeout(async () => {
                    const activeGame = games.get(chatId);
                    if (activeGame && activeGame.state === 'LOBBY') {
                        await safeSendMessage(conn, chatId, { 
                            text: `⏳ اكتملت 10 ثوانٍ بعد وصول الحد الأدنى! ستبدأ اللعبة بـ ${activeGame.players.length} لاعبين.` 
                        });
                        await startGameCountdown(conn, chatId);
                    }
                }, 10000);
            } 
            // عند وصول العدد إلى 5 لاعبين يبدأ التنازلي فوراً
            else if (count === 5) {
                await startGameCountdown(conn, chatId);
            }
        } finally {
            const activeGame = games.get(chatId);
            if (activeGame) activeGame.isProcessing = false;
        }
        return;
    }

    if (game.state === 'PLAYING') {
        return m.reply('⚠️ هناك لعبة جارية بالفعل داخل هذا الجروب!');
    }
};

/**
 * التعامل مع إدخالات الأرقام أثناء اللعب
 */
handler.before = async (m, { conn }) => {
    const chatId = m.chat;
    const game = games.get(chatId);

    if (!game || game.state !== 'PLAYING') return false;

    const inputMsg = (m.text || '').trim();

    // استقبال الأرقام من 1 إلى 5 فقط
    if (!/^[1-5]$/.test(inputMsg)) return false;

    // تجاهل الرسالة إذا لم تكن من حامل القنبلة الحالي
    if (m.sender !== game.currentHolder) return false;

    // منع التداخل (Race Condition)
    if (game.isProcessing) return true;
    game.isProcessing = true;

    try {
        const targetIndex = parseInt(inputMsg, 10) - 1;
        const targetPlayer = game.players[targetIndex];

        // تحقق من وجود اللاعب المختار ضمن النطاق المتاح
        if (!targetPlayer) {
            game.isProcessing = false;
            return true;
        }

        // منع إعطاء القنبلة للنفس
        if (targetPlayer === m.sender) {
            await m.reply('❌ لا يمكنك إعطاء القنبلة لنفسك!');
            game.isProcessing = false;
            return true;
        }

        // إلغاء العداد السابق ونقل القنبلة (وسيرسل sendBombStatus العداد الجديد بـ 20 ثانية)
        if (game.bombTimer) {
            clearTimeout(game.bombTimer);
            game.bombTimer = null;
        }

        game.currentHolder = targetPlayer;
        await sendBombStatus(conn, chatId);
    } finally {
        const activeGame = games.get(chatId);
        if (activeGame) activeGame.isProcessing = false;
    }

    return true;
};

handler.command = ["تحدي"];
handler.category = "games";
handler.usage = ["تحدي"];
handler.usePrefix = true;

export default handler;