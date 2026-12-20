/*
code: game eye anime
by: 𝐓𝐨𝐣𝐢 
*/

const MAX_ROUNDS = 10;

const NAMES = [
  "ايرين","نيزوكو","سوكونا","موازن","كيلوا","غون","ايتاتشي","ساسكي","دابي","اوبيتو",
  "نوبارا","ليفاي","يوتا","فريدا","شيده","ياماتو","نامي","ايمو","انيا","جينبي",
  "بوروتو","شانكس","لاو","لوفي","زورو","اكازا","ميكاسا","رين","دوما","كانيكي",
  "غوجو","ساي","نيجي","انمي","ساكورا","اوريتشمارو","ماهيتو","جيرايا","روبين",
  "سانجي","ميهوك","كايدو","مايكي","كورابيكا","شيغاراكي","تينغن","تانجيرو",
  "ميدوريا","كونان","الكيورا","شوتو","غاتارو","بارو","غارا","باكوغو","ماكيما",
  "توجا","باين","كوراما"
];

const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

const getPrize = (rank) => {
  if (rank === 0) return { xp: 500, cookies: 10, emoji: "🥇" };
  if (rank === 1) return { xp: 300, cookies: 5, emoji: "🥈" };
  return { xp: 100, cookies: 2, emoji: "🥉" };
};

const handler = async (m, { conn, command }) => {
  const chatId = m.chat;
  if (!global.gameEye) global.gameEye = {};

  // أمر إلغاء اللعبة
  if (command === 'الغاء_عين' || command === 'إلغاء_عين') {
    if (!global.gameEye[chatId]?.current && (!global.gameEye[chatId] || global.gameEye[chatId].round === 0)) {
      return m.reply("❌ لا توجد لعبة عين قائمة لإلغائها.");
    }
    if (global.gameEye[chatId]?.current?.timer) {
      clearTimeout(global.gameEye[chatId].current.timer);
    }
    delete global.gameEye[chatId];
    return m.reply("🛑 تم إلغاء لعبة عين بنجاح.");
  }

  const g = global.gameEye[chatId];
  if (g?.current) {
    return await conn.sendButton(chatId, {
      imageUrl: g.current.img,
      bodyText: g.current.caption,
      footerText: "⏳ معك 30 ثانية للإجابة",
      buttons: g.current.buttons,
      mentions: [m.sender]
    }, m);
  }

  if (!g || g.round >= MAX_ROUNDS) {
    if (g && Object.keys(g.scores).length > 0) {
      const sorted = Object.entries(g.scores).sort((a,b) => b[1] - a[1]);
      const prizes = [];
      
      for (let i = 0; i < sorted.length; i++) {
        const [id, score] = sorted[i];
        const prize = getPrize(i);
        if (global.db?.users[id]) {
          global.db.users[id].xp = (global.db.users[id].xp || 0) + prize.xp;
          global.db.users[id].cookies = (global.db.users[id].cookies || 0) + prize.cookies;
        }
        prizes.push(`${prize.emoji} @${id.split('@')[0]} ➠ ${score} نقطة`);
      }
      
      await conn.sendMessage(chatId, {
        text: `🏆 *انتهت اللعبة*\n\n${prizes.join('\n')}`,
        mentions: sorted.map(s => s[0])
      });
    }
    global.gameEye[chatId] = { round: 0, scores: {}, current: null };
  }

  const g2 = global.gameEye[chatId];
  g2.round++;
  
  try {
    const data = await fetch("https://raw.githubusercontent.com/fjfilhfjjg-boop/Pomni-AI/refs/heads/main/%D8%B9%D9%8A%D9%86.md").then(r => r.json());
    const char = data[Math.floor(Math.random() * data.length)];
    
    const wrong = shuffle([...NAMES]).filter(n => n.toLowerCase() !== char.name.toLowerCase()).slice(0, 3);
    const opts = shuffle([char.name, ...wrong]);
    
    const buttons = opts.map((opt) => ({
      name: "quick_reply",
      params: {
        display_text: opt,
        id: `eye_${opt}`
      }
    }));

    // نص مختصر جداً (سطرين)
    const caption = `👁️ *خمن صاحب العين* (${g2.round}/${MAX_ROUNDS})\n🎯 اختر الشخصية الصحيحة بالأسفل:`;

    const msg = await conn.sendButton(chatId, {
      imageUrl: char.img,
      bodyText: caption,
      footerText: "⏳ معك 30 ثانية للإجابة",
      buttons: buttons,
      mentions: [m.sender]
    }, m);
    
    g2.current = {
      answer: char.name.trim().toLowerCase(),
      displayAnswer: char.name,
      img: char.img,
      caption,
      buttons,
      id: msg?.key?.id,
      timer: setTimeout(async () => {
        if (global.gameEye[chatId]?.current) {
          const ans = global.gameEye[chatId].current.displayAnswer;
          global.gameEye[chatId].current = null;
          
          await conn.sendMessage(chatId, { text: `⏰ *انتهى الوقت!* الإجابة: *${ans}*` });
          
          if (g2.round >= MAX_ROUNDS) {
            handler(m, { conn, command: 'عين' });
          } else {
            setTimeout(() => handler(m, { conn, command: 'عين' }), 2000);
          }
        }
      }, 30000)
    };
  } catch (e) {
    console.error(e);
    m.reply("❌ حدث خطأ أثناء جلب البيانات.");
  }
};

handler.before = async (m, { conn }) => {
  const g = global.gameEye?.[m.chat];
  if (!g?.current) return;
  
  const cur = g.current;

  let userSelection = "";
  if (m.selectedButtonId && m.selectedButtonId.startsWith('eye_')) {
    userSelection = m.selectedButtonId.replace('eye_', '').trim().toLowerCase();
  } else if (m.text) {
    userSelection = m.text.trim().toLowerCase();
  } else {
    return;
  }

  if (userSelection !== cur.answer) return;

  clearTimeout(cur.timer);
  g.current = null;
  
  g.scores[m.sender] = (g.scores[m.sender] || 0) + 1;
  
  const entries = Object.entries(g.scores).sort((a, b) => b[1] - a[1]);
  const leaderboard = entries.map(([id, score], i) => {
    const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤";
    return `${medal} @${id.split('@')[0]} : ${score}`;
  }).join('\n');

  await conn.sendMessage(m.chat, {
    text: `🎉 *صحيح!* @${m.sender.split('@')[0]} (+1 نقطة)\n📊 *النقاط:\n${leaderboard}*`,
    mentions: [m.sender, ...entries.map(e => e[0])]
  }, { quoted: m });

  if (g.round >= MAX_ROUNDS) {
    handler(m, { conn, command: 'عين' });
  } else {
    setTimeout(() => handler(m, { conn, command: 'عين' }), 2000);
  }
  
  return true;
};

handler.help = ['عين', 'الغاء_عين'];
handler.tags = ['games'];
handler.command = ['عين', 'eye', 'الغاء_عين', 'إلغاء_عين'];

export default handler;