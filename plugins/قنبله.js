// قنبلة.js - لعبة القنبلة لشخصين
// متوافق مع ES Modules وأسلوب handler / handler.before

const games = new Map();

// الأرقام التعبيرية للخانات (1-9)
const NUMBER_EMOJIS = {
  1: '1️⃣', 2: '2️⃣', 3: '3️⃣',
  4: '4️⃣', 5: '5️⃣', 6: '6️⃣',
  7: '7️⃣', 8: '8️⃣', 9: '9️⃣'
};

/**
 * دالة لتوليد 3 قنابل عشوائية في خانات من 1 إلى 9
 */
function generateBombs() {
  const bombs = new Set();
  while (bombs.size < 3) {
    const randomPos = Math.floor(Math.random() * 9) + 1;
    bombs.add(randomPos);
  }
  return bombs;
}

/**
 * دالة لرسم اللوحة وتنسيق حالتها
 */
function drawBoard(game) {
  let boardStr = '';
  
  for (let i = 1; i <= 9; i++) {
    const cellValue = game.board[i];
    
    if (cellValue === null) {
      boardStr += NUMBER_EMOJIS[i];
    } else if (cellValue === 'SAFE') {
      boardStr += '🟩';
    } else if (cellValue === 'BOMB') {
      boardStr += '💣';
    }

    if (i % 3 === 0) {
      boardStr += '\n';
    } else {
      boardStr += ' | ';
    }
  }

  const p1Name = game.player1Name || 'اللاعب الأول';
  const p2Name = game.player2Name || 'اللاعب الثاني';
  const turnName = game.currentTurn === game.player1 ? p1Name : p2Name;

  return `💣 *لعبة القنبلة* 💣\n\n` +
    `${boardStr}\n` +
    `👤 *${p1Name}* - إصابات: [${game.hits[game.player1]}/2]\n` +
    `👤 *${p2Name}* - إصابات: [${game.hits[game.player2]}/2]\n\n` +
    `👉 الدور الآن عند: *${turnName}* (أرسل رقم الخانة من 1 إلى 9)`;
}

/**
 * معالج الأوامر الرئيسي (.قنبلة)
 */
const handler = async (m, { conn, text, usedPrefix, command }) => {
  const chatId = m.chat;
  const senderId = m.sender;
  const senderName = m.pushName || m.name || 'لاعب';
  const input = text ? text.trim() : '';

  // أمر إغلاق / حذف اللعبة
  if (input === 'حذف' || input === 'الغي' || input === 'إلغاء') {
    if (!games.has(chatId)) {
      return m.reply('❌ لا توجد لعبة قنبلة جارية في هذه المجموعة حاليًا.');
    }

    const game = games.get(chatId);
    if (senderId !== game.player1 && senderId !== game.player2) {
      return m.reply('❌ يمكنك حذف اللعبة فقط إذا كنت أحد المشاركين فيها!');
    }

    games.delete(chatId);
    return m.reply('🗑️ تم إلغاء وحذف لعبة القنبلة بنجاح.');
  }

  // إذا كانت اللعبة قائمة بالفعل
  if (games.has(chatId)) {
    const game = games.get(chatId);

    // إذا كانت اللعبة قيد الانتظار للانضمام
    if (game.status === 'WAITING') {
      if (game.player1 === senderId) {
        return m.reply('⚠️ أنت بالفعل في انتظار لاعب آخر! لإلغاء اللعبة اكتب:\n*.قنبلة حذف*');
      }

      // انضمام اللاعب الثاني وتفعيل اللعبة
      game.player2 = senderId;
      game.player2Name = senderName;
      game.hits[senderId] = 0;
      game.status = 'PLAYING';

      // اختيار من يبدأ عشوائيًا
      game.currentTurn = Math.random() < 0.5 ? game.player1 : game.player2;

      const boardText = drawBoard(game);
      return m.reply(`🎮 انضم *${senderName}* إلى اللعبة!\n\n${boardText}`);
    }

    // إذا كانت اللعبة شغالّة بالفعل بين اثنين
    if (game.status === 'PLAYING') {
      return m.reply('⚠️ هناك لعبة جارية بالفعل في هذه المحادثة! انتظر حتى تنتهي أو اكتب *.قنبلة حذف*');
    }
  }

  // إنشاء لعبة جديدة (اللاعب الأول)
  const newGame = {
    player1: senderId,
    player1Name: senderName,
    player2: null,
    player2Name: null,
    status: 'WAITING',
    board: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null },
    bombs: generateBombs(),
    hits: { [senderId]: 0 },
    currentTurn: null
  };

  games.set(chatId, newGame);
  return m.reply(`💣 تم إنشاء لعبة القنبلة!\n👤 اللاعب الأول: *${senderName}*\n\n⏳ في انتظار لاعب آخر يكتب *.قنبلة* للانضمام...`);
};

/**
 * معالج التقاط الأرقام (قبل تنفيذ الأوامر)
 */
handler.before = async function (m, { conn }) {
  const chatId = m.chat;
  const senderId = m.sender;

  // التحقق من وجود لعبة جارية في هذه المحادثة
  if (!games.has(chatId)) return;

  const game = games.get(chatId);
  if (game.status !== 'PLAYING') return;

  // تجاهل أي رسالة من شخص ليس طرفًا في اللعبة
  if (senderId !== game.player1 && senderId !== game.player2) return;

  // استخراج النص بجميع الصيغ المحتملة في مختلف مكتبات البوتات
  const text = (m.text || m.body || (m.message && m.message.conversation) || '').trim();

  // التقاط الأرقام فقط من 1 إلى 9
  if (!/^[1-9]$/.test(text)) return;

  // التحقق من أن الدور على هذا اللاعب
  if (senderId !== game.currentTurn) {
    return m.reply('⚠️ ليس دورك الآن! انتظر دور المنافس.');
  }

  const chosenPos = parseInt(text, 10);

  // التحقق من أن الخانة ليست مفتوحة سابقًا
  if (game.board[chosenPos] !== null) {
    return m.reply('⚠️ هذه الخانة تم كشفها بالفعل! اختر رقمًا آخر.');
  }

  // الكشف عن الخانة
  if (game.bombs.has(chosenPos)) {
    game.board[chosenPos] = 'BOMB';
    game.hits[senderId] += 1;
  } else {
    game.board[chosenPos] = 'SAFE';
  }

  // التحقق من حالة الخسارة (إذا وصل إلى 2/2)
  if (game.hits[senderId] >= 2) {
    const winnerId = senderId === game.player1 ? game.player2 : game.player1;
    const winnerName = winnerId === game.player1 ? game.player1Name : game.player2Name;
    const loserName = senderId === game.player1 ? game.player1Name : game.player2Name;

    const finalBoard = drawBoard(game);
    games.delete(chatId);

    return m.reply(`${finalBoard}\n\n💥 *انفجرت القنبلة الثانية!* 💥\n😵 خسر اللاعب *${loserName}*\n🎉 مبروك للفائز: *${winnerName}*!`);
  }

  // التحقق ممّا إذا كانت كل الخانات قد فتحت بدون خسارة أحد (إعادة تعيين الجولة)
  const isBoardFull = Object.values(game.board).every(val => val !== null);

  if (isBoardFull) {
    // إخلاء اللوحة وتوليد 3 قنابل جديدة مع الاحتفاظ بالنقاط/الإصابات
    game.board = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null };
    game.bombs = generateBombs();

    // تبديل الدور للبدء بالجولة الجديدة
    game.currentTurn = senderId === game.player1 ? game.player2 : game.player1;

    const boardText = drawBoard(game);
    return m.reply(`🔄 *انتهت الخانات دون خسارة أحد!*\nتم إعادة توزيع القنابل وتصفير اللوحة مع الاحتفاظ بالإصابات.\n\n${boardText}`);
  }

  // تبديل الدور للاعب الآخر في الظروف العادية
  game.currentTurn = senderId === game.player1 ? game.player2 : game.player1;

  const boardText = drawBoard(game);
  return m.reply(boardText);
};

handler.help = ['قنبله'];
handler.tags = ['games'];
handler.command = /^(قنبلة|قنبله|bomb)$/i;

export default handler;