const religionData = [
  // أسئلة دينية مشهورة وسهلة
  { question: "من هو أول أتباع النبي ﷺ من الرجال؟", answer: "أبو بكر الصديق" },
  { question: "ما هي أطول سورة في القرآن الكريم؟", answer: "سورة البقرة" },
  { question: "ما هي أقصر سورة في القرآن الكريم؟", answer: "سورة الكوثر" },
  { question: "من هو الصحابي الملقب بـ الفاروق؟", answer: "عمر بن الخطاب" },
  { question: "كم عدد سور القرآن الكريم؟", answer: "114" },
  { question: "ما هي السورة التي تسمى عروس القرآن؟", answer: "سورة الرحمن" },
  { question: "من هو النبي الذي بنى الكعبة المشرفة مع ابنه؟", answer: "إبراهيم عليه السلام" },
  { question: "ما هي أول سورة نزلت في القرآن الكريم؟", answer: "سورة العلق" },
  { question: "من هو النبي الذي بلعه الحوت؟", answer: "يونس عليه السلام" },
  { question: "ما هو الجبل الذي كلم الله عليه موسى عليه السلام؟", answer: "جبل طور سيناء" },
  { question: "في أي شهر هجري يفرض الصيام على المسلمين؟", answer: "رمضان" },
  { question: "من هي أول امرأة آمنت بالرسول ﷺ؟", answer: "خديجة بنت خويلد" },
  { question: "ما هي السورة التي لا تبدأ بـ البسملة؟", answer: "سورة التوبة" },
  { question: "من هو النبي الملقب بـ كليم الله؟", answer: "موسى عليه السلام" },
  { question: "كم عدد أركان الإسلام؟", answer: "5" },

  // أسئلة دينية متوسطة وصعبة
  { question: "من هو الصحابي الذي اهتز لوفاته عرش الرحمن؟", answer: "سعد بن معاذ" },
  { question: "ما هي السورة التي تُعدل ثلث القرآن الكريم؟", answer: "سورة الإخلاص" },
  { question: "من هو النبي الذي سُخرت له الرياح والجن وتكلم مع الحيوانات؟", answer: "سليمان عليه السلام" },
  { question: "ما هي أول صلاة صلاها الرسول ﷺ؟", answer: "صلاة الظهر" },
  { question: "من هو الصحابي الذي تُوفيت عنه ملائكة الرحمن وغسلته؟", answer: "حنظلة بن أبي عامر" },
  { question: "ما هي السورة التي وردت فيها بسملتان؟", answer: "سورة النمل" },
  { question: "من هو الصحابي المستجاب الدعوة الملقب بـ أمين هذه الأمة؟", answer: "أبو عبيدة بن الجراح" },
  { question: "كم عدد أركان الإيمان؟", answer: "6" },
  { question: "من هو النبي الذي عاش أطول عمر ودعا قومه 950 سنة؟", answer: "نوح عليه السلام" },
  { question: "ما هي أعظم آية في القرآن الكريم؟", answer: "آية الكرسي" },
  { question: "من هو الصحابي الذي تستحي منه الملائكة؟", answer: "عثمان بن عفان" },
  { question: "ما هي السورة التي تسُمى قلب القرآن؟", answer: "سورة يس" },
  { question: "من هو الصحابي الملقب بـ ترجمان القرآن؟", answer: "عبد الله بن عباس" },
  { question: "ما هو الجبل الذي قال عنه النبي ﷺ: جبل يحبنا ونحبه؟", answer: "جبل أحد" },
  { question: "من هو الصحابي الوحيد الذي ذُكر اسمه صراحة في القرآن؟", answer: "زيد بن حارثة" }
];

handler.before = async (m, { conn }) => {
  if (!m.text || !global.religionGames?.games[m.chat] || !global.religionGames?.scores[m.chat]) return;

  const game = global.religionGames.games[m.chat];
  const player = m.sender;

  if (!game.active) return;

  const input = m.text.trim();

  const isCorrectByName = input.toLowerCase() === game.answer.toLowerCase();
  const selectedOptionIndex = parseInt(input) - 1;
  const isCorrectByNumber = !isNaN(selectedOptionIndex) && game.options[selectedOptionIndex]?.toLowerCase() === game.answer.toLowerCase();

  if (!isCorrectByName && !isCorrectByNumber) return;

  clearTimeout(game.timeout);

  if (!global.religionGames.scores[m.chat][player]) {
    global.religionGames.scores[m.chat][player] = 0;
  }
  global.religionGames.scores[m.chat][player]++;

  await conn.sendMessage(m.chat, {
    text: `✅ *إجابة صحيحة!* (${game.answer})\n🎯 نقاطك: *${global.religionGames.scores[m.chat][player]}*`
  }, { quoted: m });

  game.round++;

  if (game.round > 10) {
    const entries = Object.entries(global.religionGames.scores[m.chat])
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {  
      await conn.sendMessage(m.chat, {  
        text: `🕌 *𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶*\n─ انتهت المسابقة بدون مشاركة!`  
      });  
      delete global.religionGames.games[m.chat];  
      delete global.religionGames.scores[m.chat];  
      return;  
    }  

    const sorted = entries.map(([id, score], i) =>  
      `${i + 1}. @${id.split('@')[0]} ➾ ${score} نقطة`  
    );  

    const mentions = entries.map(([id]) => id);  
    const winner = entries[0][0];  

    if (global.db?.users?.[winner]) {  
      global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 250;  
      global.db.users[winner].cookies = (global.db.users[winner].cookies || 0) + 5;  
    }  

    await conn.sendMessage(m.chat, {  
      text: `🕌 *𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 • نتائج المسابقة الدينية*\n` +  
            `━━━━━━━━━━━━━━━\n\n` +  
            `${sorted.join('\n')}\n\n` +  
            `🏅 الأول: @${winner.split('@')[0]}\n` +  
            `⚡ الجائزة: *+250 XP* و *🍪 +5 كوكيز*`,  
      mentions  
    });  

    delete global.religionGames.games[m.chat];  
    delete global.religionGames.scores[m.chat];  
    return;
  }

  sendRound(m, { conn });
};

async function handler(m, { conn }) {
  if (!global.religionGames) global.religionGames = { games: {}, scores: {} };

  if (global.religionGames.games[m.chat]) {
    const game = global.religionGames.games[m.chat];
    return m.reply(`⚠️ *هناك مسابقة جارية!* (الجولة ${game.round}/10)`);
  }

  global.religionGames.games[m.chat] = {
    round: 1,
    active: true,
    used: []
  };
  global.religionGames.scores[m.chat] = {};

  sendRound(m, { conn });
}

async function sendRound(m, { conn }) {
  const game = global.religionGames.games[m.chat];

  let availableQuestions = religionData.filter(q => !game.used.includes(q.question));

  if (availableQuestions.length === 0) {
    game.used = [];
    availableQuestions = religionData;
  }

  const q = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
  game.used.push(q.question);

  const allAnswers = religionData.map(c => c.answer);
  let wrong = allAnswers.filter(c => c !== q.answer);
  wrong = wrong.sort(() => 0.5 - Math.random()).slice(0, 3);

  let options = [...wrong, q.answer].sort(() => 0.5 - Math.random());

  game.answer = q.answer;
  game.question = q.question;
  game.options = options;
  game.active = true;

  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];

  const caption = 
`╭─〔 🕌 𝑺𝑨𝑻𝑶𝑹𝑼 • دين 〕─⬣
│
│ 🎮 *الجولة:* \`${game.round}/10\`
│
│ ❓ *السؤال:*
│ \`${q.question}\`
│
│ 📜 *الاختيارات:*
${options.map((o, i) => `│ \`${numberEmojis[i]}\` ${o}`).join('\n')}
│
│ 💬 أرسل \`الرقم\` أو \`الإجابة\`
│ ⏳ الوقت: \`30 ثانية\`
│
╰───────────────⬣`;

  await conn.sendMessage(m.chat, { text: caption });

  game.timeout = setTimeout(async () => {
    if (global.religionGames?.games[m.chat]) {
      await conn.sendMessage(m.chat, {
        text: `⏰ *انتهى الوقت!*\nالإجابة الصحيحة: *${game.answer}*`
      });

      game.round++;  

      if (game.round > 10) {  
        const entries = Object.entries(global.religionGames.scores[m.chat]).sort((a, b) => b[1] - a[1]);  
        if (entries.length > 0) {  
          const sorted = entries.map(([id, score], i) => `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`);  
          await conn.sendMessage(m.chat, {  
            text: `🔚 *انتهت المسابقة!*\n\n🏆 *النتائج:* \n${sorted.join('\n')}`,  
            mentions: entries.map(([id]) => id)  
          });  
        }  
        delete global.religionGames.games[m.chat];  
        delete global.religionGames.scores[m.chat];  
      } else {  
        sendRound(m, { conn });  
      }  
    }
  }, 30000);
}

handler.command = ['دين', 'دينية', 'الدين'];
handler.usage = ['دين'];
handler.category = "games";

export default handler;