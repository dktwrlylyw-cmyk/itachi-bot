const historyData = [
  // أسئلة تاريخية مشهورة وسهلة
  { question: "من هو أول خلفاء الراشدين؟", answer: "أبو بكر الصديق" },
  { question: "من هو القائد المسلم الذي فتح الأندلس؟", answer: "طارق بن زياد" },
  { question: "ما هي عاصمة الدولة العباسية؟", answer: "بغداد" },
  { question: "من هو الفرعون صاحب أكبر هرم في الجيزة؟", answer: "خوفو" },
  { question: "في أي عام اندلعت الحرب العالمية الأولى؟", answer: "1914" },
  { question: "من هو القائد الذي هزَم الصليبيين في معركة حطين؟", answer: "صلاح الدين الأيوبي" },
  { question: "ما هي المدينة التي كانت عاصمة الدولة الأموية؟", answer: "دمشق" },
  { question: "من هو مكتشف أمريكا عام 1492م؟", answer: "كريستوفر كولومبوس" },
  { question: "في أي سنة حدثت الثورة الفرنسية؟", answer: "1789" },
  { question: "من هو الملك الصغير الذي اكتُشفت مقبرته كاملة في الأقصر؟", answer: "توت عنخ آمون" },
  { question: "في أي عام انتصبت مصر في حرب أكتوبر المجيدة؟", answer: "1973" },
  { question: "من هو القائد المغولي الذي دمر بغداد وقضى على الخلافة العباسية؟", answer: "هولاكو" },
  { question: "ما هي الدولة التي بني فيها سور الصين العظيم؟", answer: "الصين" },
  { question: "من هو الصحابي الملقب بـ سيف الله المسلول؟", answer: "خالد بن الوليد" },
  { question: "في أي عام سقطت الأندلس بالكامل بسقوط غرناطة؟", answer: "1492" },

  // أسئلة تاريخية متوسطة وصعبة
  { question: "من هو مؤسس الدولة العثمانية؟", answer: "عثمان بن أرطغرل" },
  { question: "ما هي المعركة التي انتصر فيها المسلمون على التتار و أوقفت زحفهم؟", answer: "عين جالوت" },
  { question: "من هو الإمبراطور الروماني الذي نقل العاصمة إلى القسطنطينية؟", answer: "قسطنطين العظيم" },
  { question: "في أي عام انتهت الحرب العالمية الثانية؟", answer: "1945" },
  { question: "من هو المؤسس الحقيقي للدولة العباسية؟", answer: "أبو جعفر المنصور" },
  { question: "ما هي المدينة التي فتحها السلطان محمد الفاتح عام 1453م؟", answer: "القسطنطينية" },
  { question: "من هي آخر ملكات البطالمة في مصر؟", answer: "كليوباترا السابعة" },
  { question: "ما هي المعركة الخالدة التي فتح بها المسلمون فارس عام 636م؟", answer: "القادسية" },
  { question: "من هو القائد الألماني الملقب بـ ثعلب الصحراء في الحرب العالمية الثانية؟", answer: "رومل" },
  { question: "ما هي أول حضارة كتبت أبجدية في التاريخ؟", answer: "السومرية" },
  { question: "من هو الخليفة العباسي الذي أسس دار الحكمة ورعى بيت الترجمة؟", answer: "هارون الرشيد" },
  { question: "في أي عام وقعت الثورة العربية الكبرى؟", answer: "1916" },
  { question: "من هو قائد المقاومة الليبية ضد الاحتلال الإيطالي؟", answer: "عمر المختار" },
  { question: "ما المعركة التي أدت لسقوط الإمبراطورية الفرنسية الأولى ونفي نادليون؟", answer: "واترلو" },
  { question: "من هو الفرعون صاحب معاهدة السلام الأولى في التاريخ مع الحيثيين؟", answer: "رمسيس الثاني" }
];

handler.before = async (m, { conn }) => {
  if (!m.text || !global.historyGames?.games[m.chat] || !global.historyGames?.scores[m.chat]) return;

  const game = global.historyGames.games[m.chat];
  const player = m.sender;

  if (!game.active) return;

  const input = m.text.trim();

  const isCorrectByName = input.toLowerCase() === game.answer.toLowerCase();
  const selectedOptionIndex = parseInt(input) - 1;
  const isCorrectByNumber = !isNaN(selectedOptionIndex) && game.options[selectedOptionIndex]?.toLowerCase() === game.answer.toLowerCase();

  if (!isCorrectByName && !isCorrectByNumber) return;

  clearTimeout(game.timeout);

  if (!global.historyGames.scores[m.chat][player]) {
    global.historyGames.scores[m.chat][player] = 0;
  }
  global.historyGames.scores[m.chat][player]++;

  await conn.sendMessage(m.chat, {
    text: `✅ *إجابة صحيحة!* (${game.answer})\n🎯 نقاطك: *${global.historyGames.scores[m.chat][player]}*`
  }, { quoted: m });

  game.round++;

  if (game.round > 10) {
    const entries = Object.entries(global.historyGames.scores[m.chat])
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {  
      await conn.sendMessage(m.chat, {  
        text: `📜 *𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶*\n─ انتهت المسابقة بدون مشاركة!`  
      });  
      delete global.historyGames.games[m.chat];  
      delete global.historyGames.scores[m.chat];  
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
      text: `📜 *𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 • نتائج التاريخ*\n` +  
            `━━━━━━━━━━━━━━━\n\n` +  
            `${sorted.join('\n')}\n\n` +  
            `🏅 الأول: @${winner.split('@')[0]}\n` +  
            `⚡ الجائزة: *+250 XP* و *🍪 +5 كوكيز*`,  
      mentions  
    });  

    delete global.historyGames.games[m.chat];  
    delete global.historyGames.scores[m.chat];  
    return;
  }

  sendRound(m, { conn });
};

async function handler(m, { conn }) {
  if (!global.historyGames) global.historyGames = { games: {}, scores: {} };

  if (global.historyGames.games[m.chat]) {
    const game = global.historyGames.games[m.chat];
    return m.reply(`⚠️ *هناك مسابقة جارية!* (الجولة ${game.round}/10)`);
  }

  global.historyGames.games[m.chat] = {
    round: 1,
    active: true,
    used: []
  };
  global.historyGames.scores[m.chat] = {};

  sendRound(m, { conn });
}

async function sendRound(m, { conn }) {
  const game = global.historyGames.games[m.chat];

  let availableQuestions = historyData.filter(q => !game.used.includes(q.question));

  if (availableQuestions.length === 0) {
    game.used = [];
    availableQuestions = historyData;
  }

  const q = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
  game.used.push(q.question);

  const allAnswers = historyData.map(c => c.answer);
  let wrong = allAnswers.filter(c => c !== q.answer);
  wrong = wrong.sort(() => 0.5 - Math.random()).slice(0, 3);

  let options = [...wrong, q.answer].sort(() => 0.5 - Math.random());

  game.answer = q.answer;
  game.question = q.question;
  game.options = options;
  game.active = true;

  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];

  const caption = 
`╭─〔 📜 𝑺𝑨𝑻𝑶𝑹𝑼 • تاريخ 〕─⬣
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
    if (global.historyGames?.games[m.chat]) {
      await conn.sendMessage(m.chat, {
        text: `⏰ *انتهى الوقت!*\nالإجابة الصحيحة: *${game.answer}*`
      });

      game.round++;  

      if (game.round > 10) {  
        const entries = Object.entries(global.historyGames.scores[m.chat]).sort((a, b) => b[1] - a[1]);  
        if (entries.length > 0) {  
          const sorted = entries.map(([id, score], i) => `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`);  
          await conn.sendMessage(m.chat, {  
            text: `🔚 *انتهت المسابقة!*\n\n🏆 *النتائج:* \n${sorted.join('\n')}`,  
            mentions: entries.map(([id]) => id)  
          });  
        }  
        delete global.historyGames.games[m.chat];  
        delete global.historyGames.scores[m.chat];  
      } else {  
        sendRound(m, { conn });  
      }  
    }
  }, 30000);
}

handler.command = ['تاريخ', 'التاريخ'];
handler.usage = ['تاريخ'];
handler.category = "games";

export default handler;