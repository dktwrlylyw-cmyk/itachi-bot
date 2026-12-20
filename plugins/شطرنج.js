// chess.js
import { Chess } from 'chess.js';

// إعدادات إرسال الرسائل بتنسيق القناة
const forwardOptions = {
    contextInfo: {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: '120363429927228603@newsletter',
            serverMessageId: null,
            newsletterName: '♟️ 𝑪𝑯𝑬𝑺𝑺 𝑨𝑹𝑬𝑵𝑨 ♟️'
        }
    }
};

const handler = async (m, { text, args, conn }) => {
    try {
        global.chessGames ??= {};
        const game = global.chessGames[m.chat];

        const rawText = (text || args?.join(' ') || m.text || '').trim().toLowerCase();
        const [cmd] = rawText.split(/\s+/);

        const isDelete = cmd === 'delete' || cmd === 'حذف' || cmd === 'إلغاء';
        const isJoin = cmd === 'join' || cmd === 'انضمام';

        // 1. حذف اللعبة
        if (isDelete) {
            if (!game) return conn.sendMessage(m.chat, { text: "❌ لا توجد مباراة شطرنج نشطة للحذف!" }, { quoted: m });
            if (game.white !== m.sender && game.black !== m.sender) {
                return conn.sendMessage(m.chat, { text: "❌ فقط اللاعبون المشاركون يمكنهم إلغاء المباراة!" }, { quoted: m });
            }

            if (game.timeout) clearTimeout(game.timeout);
            delete global.chessGames[m.chat];
            return conn.sendMessage(m.chat, { text: "🗑️ تم إلغاء مباراة الشطرنج بنجاح!" }, { quoted: m });
        }

        // 2. الانضمام للتحدي
        if (isJoin) {
            if (!game) return conn.sendMessage(m.chat, { text: "❌ لا يوجد تحدي قائم! اكتب *.شطرنج* لإنشاء تحدي جديد." }, { quoted: m });
            if (game.status === 'playing') return conn.sendMessage(m.chat, { text: "❌ اللعبة بدأت بالفعل ومكتملة!" }, { quoted: m });
            if (game.white === m.sender) return conn.sendMessage(m.chat, { text: "❌ لا يمكنك الانضمام لتحدي نفسك!" }, { quoted: m });

            game.black = m.sender;
            game.status = 'playing';

            resetChessTimeout(m.chat, conn);

            const boardText = renderEmojiBoard(game.chess);
            const wTag = game.white.split('@')[0];
            const bTag = game.black.split('@')[0];

            return conn.sendMessage(m.chat, {
                text: `*♟️ بدأت معركة الشطرنج !* ♟️\n~*───────────────────────────*~\n*⚪ الأبيض: @${wTag}*\n*⚫ الأسود: @${bTag}*\n\n${boardText}\n\n*بداية الدور عند:* @${wTag} (⚪)\n\n> 💡 *طريقة اللعب:* اكتب النقلة مباشرة (مثال: *e4* أو *e2e4* أو *Nf3*).\n> ⏳ لديك دقيقتان لكل نقلة.\n~*───────────────────────────*~`,
                mentions: [game.white, game.black],
                ...forwardOptions
            }, { quoted: m });
        }

        // 3. تنبيه بوجود مباراة
        if (game) {
            const wTag = game.white ? game.white.split('@')[0] : '';
            if (game.status === 'waiting') {
                return conn.sendMessage(m.chat, {
                    text: `❌ هناك تحدي شطرنج منتظر بالفعل!\n\n👤 اللاعب: @${wTag}\nاكتب: *.شطرنج انضمام* للعب ضده أو *.شطرنج حذف* للإلغاء.`,
                    mentions: [game.white],
                    ...forwardOptions
                }, { quoted: m });
            } else {
                return conn.sendMessage(m.chat, { text: "❌ هناك مباراة شطرنج قائمة بالفعل في الجروب!" }, { quoted: m });
            }
        }

        // 4. إنشاء تحدي جديد
        global.chessGames[m.chat] = {
            white: m.sender,
            black: null,
            chess: new Chess(),
            status: 'waiting',
            timeout: null
        };

        resetChessTimeout(m.chat, conn);

        const wTag = m.sender.split('@')[0];
        return conn.sendMessage(m.chat, {
            text: `~*──────────────────────────*~\n> ⚔️ *تم فتح تحدي شطرنج جديد !*\n\n* *♔ اللاعب : @${wTag} ينتظر منافساً !*\n\n> *اكتب .شطرنج انضمام للدخول في المباراة !*\n~*────────────────────────────*~`,
            mentions: [m.sender],
            ...forwardOptions
        }, { quoted: m });

    } catch (err) {
        console.error("❌ Chess Handler Error:", err);
    }
};

handler.before = async (m, { conn }) => {
    try {
        if (!m.text || !global.chessGames?.[m.chat]) return false;
        const game = global.chessGames[m.chat];
        if (!game || game.status !== 'playing') return false;

        const currentTurnPlayer = game.chess.turn() === 'w' ? game.white : game.black;
        if (m.sender !== currentTurnPlayer) return false;

        const moveText = m.text.trim();

        // تنفيذ النقلة إلكترونياً
        let move = null;
        try {
            move = game.chess.move(moveText, { sloppy: true });
        } catch (e) {
            return false; // النص ليس نقلة شطرنج صحيحة
        }

        if (!move) return false;

        if (game.timeout) clearTimeout(game.timeout);

        const boardText = renderEmojiBoard(game.chess);

        // التحقق من نهاية اللعبة
        if (game.chess.isGameOver()) {
            let resultText = '';
            let winner = null;

            if (game.chess.isCheckmate()) {
                winner = game.chess.turn() === 'w' ? game.black : game.white;
                const winnerTag = winner.split('@')[0];
                resultText = `🔥 *كش مات (Checkmate)!* 🔥\n\n${boardText}\n\n*🏆 الفائز البطل: @${winnerTag}*\nتم إسقاط الملك بنجاح! 🎉`;
                
                if (global.db?.users?.[winner]) {
                    global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 1000;
                }
            } else if (game.chess.isDraw()) {
                resultText = `🤝 *انتهت المباراة بالتعادل!*\n\n${boardText}`;
            }

            await conn.sendMessage(m.chat, {
                text: resultText,
                mentions: winner ? [winner] : [],
                ...forwardOptions
            });

            delete global.chessGames[m.chat];
            return true;
        }

        // استمرار اللعب للدور التالي
        const nextPlayer = game.chess.turn() === 'w' ? game.white : game.black;
        const nextTag = nextPlayer.split('@')[0];
        const isCheck = game.chess.inCheck() ? '\n⚠️ *انتبه: الملك في حالة كش (Check)!*' : '';

        resetChessTimeout(m.chat, conn);

        await conn.sendMessage(m.chat, {
            text: `~*─────────────────────────*~\n*♟️ النقلة السابقة: (${move.san})*\n${boardText}\n\n*🎮 دورك الآن يا: @${nextTag} (${game.chess.turn() === 'w' ? '⚪ أبيض' : '⚫ أسود'})* ${isCheck}\n\n> *اكتب النقلة القادمة مباشرة..*\n~*─────────────────────────*~`,
            mentions: [nextPlayer],
            ...forwardOptions
        });

        return true;

    } catch (err) {
        console.error("❌ Chess Before Error:", err);
        return false;
    }
};

function resetChessTimeout(chatId, conn) {
    const game = global.chessGames[chatId];
    if (!game) return;

    if (game.timeout) clearTimeout(game.timeout);

    game.timeout = setTimeout(async () => {
        const currentGame = global.chessGames[chatId];
        if (!currentGame) return;

        if (currentGame.status === 'playing') {
            const loser = currentGame.chess.turn() === 'w' ? currentGame.white : currentGame.black;
            const winner = currentGame.chess.turn() === 'w' ? currentGame.black : currentGame.white;

            const loserTag = loser ? loser.split('@')[0] : '';
            const winnerTag = winner ? winner.split('@')[0] : '';

            await conn.sendMessage(chatId, {
                text: `⏳ *انتهى وقت النقلة (2 دقيقة)!*\n\n❌ انسحب اللاعب @${loserTag} لتأخره.\n🎉 الفائز بالانسحاب هو: @${winnerTag}`,
                mentions: [loser, winner].filter(Boolean),
                ...forwardOptions
            });
        } else if (currentGame.status === 'waiting') {
            await conn.sendMessage(chatId, { text: `⏳ *انتهت مهلة الانتظار!* تم إلغاء تحدي الشطرنج.` });
        }

        delete global.chessGames[chatId];
    }, 120000);
}

// دالة تحويل رقعة الشطرنج لإيموجي تفاعلي
function renderEmojiBoard(chess) {
    const board = chess.board();
    const pieces = {
        'p': { w: '♟️', b: '♙' },
        'r': { w: '🏰', b: '🏰' },
        'n': { w: '🐴', b: '🦄' },
        'b': { w: '♝', b: '♗' },
        'q': { w: '👸', b: '👑' },
        'k': { w: '🤴', b: '♚' }
    };

    let str = '   🇦 🇧 🇨 🇩 🇪 🇫 🇬 🇭\n';
    for (let r = 0; r < 8; r++) {
        str += `${8 - r} `;
        for (let c = 0; c < 8; c++) {
            const cell = board[r][c];
            const isLight = (r + c) % 2 === 0;

            if (!cell) {
                str += isLight ? '🟩' : '⬛';
            } else {
                str += pieces[cell.type][cell.color];
            }
        }
        str += ` ${8 - r}\n`;
    }
    str += '   🇦 🇧 🇨 🇩 🇪 🇫 🇬 🇭';
    return str;
}

handler.help = ['شطرنج', 'chess'];
handler.tags = ['games'];
handler.command = ['شطرنج', 'chess'];
handler.usePrefix = true;

export default handler;