// c4.js
import { createCanvas } from 'canvas';

// إعدادات إرسال الرسالة كأنها محولة من القناة
const forwardOptions = {
    contextInfo: {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: '120363428819475318@newsletter',
            serverMessageId: null,
            newsletterName: 'SᑭᑭOᖇT TOᒍI ᗷOT 🔱'
        }
    }
};

const handler = async (m, { command, text, conn }) => {
    global.c4Games ??= {};
    const game = global.c4Games[m.chat];
    const [cmd] = text.trim().toLowerCase().split(' ');
    
    const isDelete = cmd === 'delete' || cmd === 'حذف';
    const isJoin = cmd === 'join' || cmd === 'انضمام';
    
    if (isDelete) {
        if (!game) return m.reply("❌ لا توجد لعبة نشطة للحذف في هذا الجروب!");
        if (game.player1 !== m.sender && game.player2 !== m.sender) return m.reply("❌ فقط اللاعبين المشاركين يمكنهم حذف اللعبة!");
        
        if (game.timeout) clearTimeout(game.timeout);
        delete global.c4Games[m.chat];
        return m.reply("🗑️ تم حذف وإلغاء لعبة كونكت 4 بنجاح!");
    }
    
    if (!command || isJoin) {
        if (!game) return m.reply("❌ لا توجد لعبة للانضمام إليها! اكتب *.c4* لإنشاء لعبة جديدة.");
        if (game.status === 'playing') return m.reply("❌ اللعبة بدأت بالفعل وممتلئة باللاعبين!");
        if (game.player1 === m.sender) return m.reply("❌ لا يمكنك الانضمام للعب ضد نفسك يا بطل!");
        
        game.player2 = m.sender;
        game.status = 'playing';
        
        resetGameTimeout(m.chat, conn);
        
        let imageBuffer = await generateBoardImage(game.board);
        return conn.sendMessage(m.chat, { 
            image: imageBuffer,
            caption: `*🎮 بدأت معركة الـ Connect 4 !* 🎮\n~*───────────────────────────*~\n*🔴 اللاعب 1 : @${game.player1.split('@')[0]}*\n*🟡 اللاعب 2 : @${game.player2.split('@')[0]}*\n\nالدور يبدأ عند: @${game.player1.split('@')[0]}  (🔴)\n\n> اكتب رقم العمود من [ 1 إلى 7 ] مباشرة في الشات لإسقاط قرصك!\n\n> ⏳ لديك دقيقة واحدة للعب وإلا ستخسر تلقائياً .\n~*───────────────────────────*~`,
            mentions: [game.player1, game.player2],
            ...forwardOptions
        });
    }
    
    if (game) {
        return m.reply(game.status === 'waiting' 
            ? `❌ هناك تحدي قائم بالفعل ينتظر خصماً!\n\n👤 اللاعب: @${game.player1.split('@')[0]}\nاكتب: *.c4 انضمام* للعب ضده أو *.c4 delete* للإلغاء.`
            : "❌ توجد مباراة Connect 4 مشتعلة حالياً في هذا الجروب!", 
        null, game.status === 'waiting' ? { mentions: [game.player1] } : undefined);
    }
    
    global.c4Games[m.chat] = { 
        player1: m.sender, 
        player2: null, 
        board: Array(6).fill(null).map(() => Array(7).fill(null)), 
        turn: '🔴', 
        status: 'waiting',
        timeout: null
    };

    resetGameTimeout(m.chat, conn);

    return conn.sendMessage(m.chat, {
        text: `~*──────────────────────────*~\n> ⚔️ *تم فتح جلسة Connect 4 جديدة !*\n\n* *💟 اللاعب : @${m.sender.split('@')[0]} ينتظر منافساً غيوراً .*\n\n> *اكتب〘 .c4 انضمام 〙 للدخول في التحدي !*\n~*────────────────────────────*~`,
        mentions: [m.sender],
        ...forwardOptions
    });
};

handler.before = async (m, { conn }) => {
    if (!m.text || !global.c4Games?.[m.chat]) return false;
    const game = global.c4Games[m.chat];
    if (game.status !== 'playing') return false;
    
    const currentPlayer = game.turn === '🔴' ? game.player1 : game.player2;
    if (m.sender !== currentPlayer) return false;
    
    let col = parseInt(m.text.trim()) - 1;
    if (col < 0 || col > 6 || isNaN(col)) return false;
    
    let rowPlaced = -1;
    for (let r = 5; r >= 0; r--) {
        if (game.board[r][col] === null) {
            game.board[r][col] = game.turn;
            rowPlaced = r;
            break;
        }
    }
    
    if (rowPlaced === -1) return !await m.reply("❌ هذا العمود ممتلئ تماماً! اختر عموداً آخر.");
    
    if (game.timeout) clearTimeout(game.timeout);
    
    let imageBuffer = await generateBoardImage(game.board);
    
    if (checkWin(game.board, rowPlaced, col, game.turn) || game.board.every(row => row.every(cell => cell !== null))) {
        let text, winnerJid;
        
        if (checkWin(game.board, rowPlaced, col, game.turn)) {
            winnerJid = game.turn === '🔴' ? game.player1 : game.player2;
            text = `🔥 *مبرووووك الفوز !* 🔥\n~*───────────────────────────*~\n*🏆 @${winnerJid.split('@')[0]}  قفل الرباعية بذكاء وسحق منافسه !*\n\n*🎁 مكافأة النصر :*\n*🏆 +500 XP | 🍪 +10 كوكيز*\n~*───────────────────────────*~`;
            
            if (global.db?.users?.[winnerJid]) {
                global.db.users[winnerJid].xp = (global.db.users[winnerJid].xp || 0) + 500;
                global.db.users[winnerJid].cookies = (global.db.users[winnerJid].cookies || 0) + 10;
            }
        } else {
            text = `🤝 *انتهت الملحمة بالتعادل!* تم ملء اللوحة بالكامل دون فائز.`;
        }
        
        await conn.sendMessage(m.chat, { image: imageBuffer, caption: text, mentions: winnerJid ? [winnerJid] : undefined, ...forwardOptions });
        delete global.c4Games[m.chat];
        return true;
    }
    
    game.turn = game.turn === '🔴' ? '🟡' : '🔴';
    const nextPlayer = game.turn === '🔴' ? game.player1 : game.player2;
    
    resetGameTimeout(m.chat, conn);
    
    await conn.sendMessage(m.chat, { 
        image: imageBuffer,
        caption: `~*─────────────────────────*~\n*🎮 دورك الآن يا : @${nextPlayer.split('@')[0]} (${game.turn})*\n\n> *اكتب رقم العمود المختار [ 1-7 ] مباشرة..*\n~*─────────────────────────*~`,
        mentions: [nextPlayer],
        ...forwardOptions
    });
    return true;
};

function resetGameTimeout(chatId, conn) {
    const game = global.c4Games[chatId];
    if (!game) return;
    
    if (game.timeout) clearTimeout(game.timeout);
    
    game.timeout = setTimeout(async () => {
        const currentGame = global.c4Games[chatId];
        if (!currentGame) return;
        
        if (currentGame.status === 'playing') {
            const loser = currentGame.turn === '🔴' ? currentGame.player1 : currentGame.player2;
            const winner = currentGame.turn === '🔴' ? currentGame.player2 : currentGame.player1;
            
            await conn.sendMessage(chatId, {
                text: `⏳ *انتهى الوقت (1 دقيقة)!*\n\n❌ انسحب اللاعب @${loser.split('@')[0]} لتأخره في اللعب.\n🎉 الفائز التلقائي هو: @${winner.split('@')[0]}`,
                mentions: [loser, winner]
            });
        } else if (currentGame.status === 'waiting') {
            await conn.sendMessage(chatId, { text: `⏳ *انتهت مهلة الانتظار!* تم إلغاء الجلسة لعدم انضمام أي منافس.` });
        }
        
        delete global.c4Games[chatId];
    }, 60000);
}

async function generateBoardImage(board) {
    const width = 700;
    const height = 650;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('');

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

handler.usage = ["كونكت4"];
handler.category = "games";
handler.command = ['c4', 'رباعية', 'كونكت4'];
handler.usePrefix = true;

export default handler;