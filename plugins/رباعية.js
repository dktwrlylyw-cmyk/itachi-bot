// c4.js
import { createCanvas } from 'canvas';

const forwardOptions = {
    contextInfo: {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: '120363429927228603@newsletter',
            serverMessageId: null,
            newsletterName: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸'
        }
    }
};

const handler = async (m, { text, args, conn }) => {
    try {
        global.c4Games ??= {};
        const game = global.c4Games[m.chat];
        
        // استخراج النص بأمان من أكثر من مصدر
        const rawText = (text || args?.join(' ') || m.text || '').trim().toLowerCase();
        const [cmd] = rawText.split(/\s+/);
        
        const isDelete = cmd === 'delete' || cmd === 'حذف';
        const isJoin = cmd === 'join' || cmd === 'انضمام';
        
        // 1. حذف اللعبة
        if (isDelete) {
            if (!game) return conn.sendMessage(m.chat, { text: "❌ لا توجد لعبة نشطة للحذف في هذا الجروب!" }, { quoted: m });
            if (game.player1 !== m.sender && game.player2 !== m.sender) {
                return conn.sendMessage(m.chat, { text: "❌ فقط اللاعبين المشاركين يمكنهم حذف اللعبة!" }, { quoted: m });
            }
            
            if (game.timeout) {
                clearTimeout(game.timeout);
                game.timeout = null;
            }
            delete global.c4Games[m.chat];
            return conn.sendMessage(m.chat, { text: "🗑️ تم حذف وإلغاء لعبة كونكت 4 بنجاح!" }, { quoted: m });
        }
        
        // 2. الانضمام إلى لعبة
        if (isJoin) {
            if (!game) return conn.sendMessage(m.chat, { text: "❌ لا توجد لعبة للانضمام إليها! اكتب *.c4* لإنشاء لعبة جديدة." }, { quoted: m });
            if (game.status === 'playing') return conn.sendMessage(m.chat, { text: "❌ اللعبة بدأت بالفعل وممتلئة باللاعبين!" }, { quoted: m });
            if (game.player1 === m.sender) return conn.sendMessage(m.chat, { text: "❌ لا يمكنك الانضمام للعب ضد نفسك يا بطل!" }, { quoted: m });
            
            game.player2 = m.sender;
            game.status = 'playing';
            
            resetGameTimeout(m.chat, conn);
            
            let imageBuffer = await generateBoardImage(game.board);
            const p1Tag = game.player1 ? game.player1.split('@')[0] : '';
            const p2Tag = game.player2 ? game.player2.split('@')[0] : '';

            return conn.sendMessage(m.chat, { 
                image: imageBuffer,
                caption: `*🎮 بدأت معركة الـ Connect 4 !* 🎮\n~*───────────────────────────*~\n*🔴 اللاعب 1 : @${p1Tag}*\n*🟡 اللاعب 2 : @${p2Tag}*\n\nالدور يبدأ عند: @${p1Tag}  (🔴)\n\n> اكتب رقم العمود من [ 1 إلى 7 ] مباشرة في الشات لإسقاط قرصك!\n\n> ⏳ لديك دقيقة واحدة للعب وإلا ستخسر تلقائياً .\n~*───────────────────────────*~`,
                mentions: [game.player1, game.player2].filter(Boolean),
                ...forwardOptions
            }, { quoted: m });
        }
        
        // 3. تنبيه وجود لعبة
        if (game) {
            const p1Tag = game.player1 ? game.player1.split('@')[0] : '';
            if (game.status === 'waiting') {
                return conn.sendMessage(m.chat, {
                    text: `❌ هناك تحدي قائم بالفعل ينتظر خصماً!\n\n👤 اللاعب: @${p1Tag}\nاكتب: *.c4 انضمام* للعب ضده أو *.c4 حذف* للإلغاء.`,
                    mentions: [game.player1].filter(Boolean),
                    ...forwardOptions
                }, { quoted: m });
            } else {
                return conn.sendMessage(m.chat, { text: "❌ توجد مباراة Connect 4 مشتعلة حالياً في هذا الجروب!" }, { quoted: m });
            }
        }
        
        // 4. إنشاء لعبة جديدة
        global.c4Games[m.chat] = { 
            player1: m.sender, 
            player2: null, 
            board: Array(6).fill(null).map(() => Array(7).fill(null)), 
            turn: '🔴', 
            status: 'waiting',
            timeout: null
        };

        resetGameTimeout(m.chat, conn);

        const p1Tag = m.sender ? m.sender.split('@')[0] : '';
        return conn.sendMessage(m.chat, {
            text: `~*──────────────────────────*~\n> ⚔️ *تم فتح جلسة Connect 4 جديدة !*\n\n* *💟 اللاعب : @${p1Tag} ينتظر منافساً غيوراً .*\n\n> *اكتب .c4 انضمام للدخول في التحدي !*\n~*────────────────────────────*~`,
            mentions: [m.sender].filter(Boolean),
            ...forwardOptions
        }, { quoted: m });

    } catch (err) {
        console.error("❌ C4 Handler Error:", err);
    }
};

handler.before = async (m, { conn }) => {
    try {
        if (!m.text || !global.c4Games?.[m.chat]) return false;
        const game = global.c4Games[m.chat];
        if (!game || game.status !== 'playing') return false;
        
        const currentPlayer = game.turn === '🔴' ? game.player1 : game.player2;
        if (m.sender !== currentPlayer) return false;
        
        let col = parseInt(m.text.trim()) - 1;
        if (isNaN(col) || col < 0 || col > 6) return false;
        
        let rowPlaced = -1;
        for (let r = 5; r >= 0; r--) {
            if (game.board[r][col] === null) {
                game.board[r][col] = game.turn;
                rowPlaced = r;
                break;
            }
        }
        
        if (rowPlaced === -1) {
            await conn.sendMessage(m.chat, { text: "❌ هذا العمود ممتلئ تماماً! اختر عموداً آخر." }, { quoted: m });
            return true;
        }
        
        if (game.timeout) {
            clearTimeout(game.timeout);
            game.timeout = null;
        }
        
        let imageBuffer = await generateBoardImage(game.board);
        
        if (checkWin(game.board, rowPlaced, col, game.turn) || game.board.every(row => row.every(cell => cell !== null))) {
            let text, winnerJid;
            
            if (checkWin(game.board, rowPlaced, col, game.turn)) {
                winnerJid = game.turn === '🔴' ? game.player1 : game.player2;
                const winnerTag = winnerJid ? winnerJid.split('@')[0] : '';
                text = `🔥 *مبرووووك الفوز !* 🔥\n~*───────────────────────────*~\n*🏆 @${winnerTag}  قفل الرباعية بذكاء وسحق منافسه !*\n\n*🎁 مكافأة النصر :*\n*🏆 +500 XP | 🍪 +10 كوكيز*\n~*───────────────────────────*~`;
                
                if (winnerJid && global.db?.users?.[winnerJid]) {
                    global.db.users[winnerJid].xp = (global.db.users[winnerJid].xp || 0) + 500;
                    global.db.users[winnerJid].cookies = (global.db.users[winnerJid].cookies || 0) + 10;
                }
            } else {
                text = `🤝 *انتهت الملحمة بالتعادل!* تم ملء اللوحة بالكامل دون فائز.`;
            }
            
            await conn.sendMessage(m.chat, { 
                image: imageBuffer, 
                caption: text, 
                mentions: winnerJid ? [winnerJid] : [], 
                ...forwardOptions 
            });
            
            delete global.c4Games[m.chat];
            return true;
        }
        
        game.turn = game.turn === '🔴' ? '🟡' : '🔴';
        const nextPlayer = game.turn === '🔴' ? game.player1 : game.player2;
        const nextPlayerTag = nextPlayer ? nextPlayer.split('@')[0] : '';
        
        resetGameTimeout(m.chat, conn);
        
        await conn.sendMessage(m.chat, { 
            image: imageBuffer,
            caption: `~*─────────────────────────*~\n*🎮 دورك الآن يا : @${nextPlayerTag} (${game.turn})*\n\n> *اكتب رقم العمود المختار [ 1-7 ] مباشرة..*\n~*─────────────────────────*~`,
            mentions: nextPlayer ? [nextPlayer] : [],
            ...forwardOptions
        });
        return true;
    } catch (err) {
        console.error("❌ C4 Before Error:", err);
        return false;
    }
};

function resetGameTimeout(chatId, conn) {
    const game = global.c4Games[chatId];
    if (!game) return;
    
    if (game.timeout) {
        clearTimeout(game.timeout);
        game.timeout = null;
    }
    
    game.timeout = setTimeout(async () => {
        const currentGame = global.c4Games[chatId];
        if (!currentGame) return;
        
        if (currentGame.status === 'playing' && currentGame.player1 && currentGame.player2) {
            const loser = currentGame.turn === '🔴' ? currentGame.player1 : currentGame.player2;
            const winner = currentGame.turn === '🔴' ? currentGame.player2 : currentGame.player1;
            
            const loserTag = loser ? loser.split('@')[0] : '';
            const winnerTag = winner ? winner.split('@')[0] : '';
            
            await conn.sendMessage(chatId, {
                text: `⏳ *انتهى الوقت (1 دقيقة)!*\n\n❌ انسحب اللاعب @${loserTag} لتأخره في اللعب.\n🎉 الفائز التلقائي هو: @${winnerTag}`,
                mentions: [loser, winner].filter(Boolean),
                ...forwardOptions
            });
        } else if (currentGame.status === 'waiting') {
            await conn.sendMessage(chatId, { 
                text: `⏳ *انتهت مهلة الانتظار!* تم إلغاء الجلسة لعدم انضمام أي منافس.`,
                ...forwardOptions
            });
        }
        
        delete global.c4Games[chatId];
    }, 60000);
}

async function generateBoardImage(board) {
    const width = 700;
    const height = 650;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#0a55eb';
    ctx.fillRect(0, 50, width, height - 50);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    for (let c = 0; c < 7; c++) {
        ctx.fillText(c + 1, 50 + c * 100, 38);
    }

    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
            let cell = board[r][c];
            ctx.beginPath();
            ctx.arc(50 + c * 100, 100 + r * 100, 42, 0, Math.PI * 2);
            
            if (cell === '🔴') {
                ctx.fillStyle = '#ff2e2e';
            } else if (cell === '🟡') {
                ctx.fillStyle = '#ffcc00';
            } else {
                ctx.fillStyle = '#111827';
            }
            ctx.fill();
            ctx.closePath();
        }
    }

    return canvas.toBuffer('image/png');
}

function checkWin(board, r, c, turn) {
    const directions = [
        [[0, 1], [0, -1]],
        [[1, 0], [-1, 0]],
        [[1, 1], [-1, -1]],
        [[1, -1], [-1, 1]]
    ];

    for (let dir of directions) {
        let count = 1;
        for (let [dr, dc] of dir) {
            let row = r + dr;
            let col = c + dc;
            while (row >= 0 && row < 6 && col >= 0 && col < 7 && board[row][col] === turn) {
                count++;
                row += dr;
                col += dc;
            }
        }
        if (count >= 4) return true;
    }
    return false;
}

handler.help = ['c4', 'رباعية', 'كونكت4'];
handler.tags = ['games'];
handler.command = ['c4', 'رباعية', 'كونكت4'];
handler.usePrefix = true;

export default handler;