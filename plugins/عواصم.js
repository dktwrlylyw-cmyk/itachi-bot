const capitalsData = [
  { question: "ماهي عاصمة مصر؟", answer: "القاهرة" },
  { question: "ماهي عاصمة السعودية؟", answer: "الرياض" },
  { question: "ماهي عاصمة الإمارات؟", answer: "أبوظبي" },
  { question: "ماهي عاصمة المغرب؟", answer: "الرباط" },
  { question: "ماهي عاصمة الجزائر؟", answer: "الجزائر" },
  { question: "ماهي عاصمة العراق؟", answer: "بغداد" },
  { question: "ماهي عاصمة الأردن؟", answer: "عمان" },
  { question: "ماهي عاصمة الكويت؟", answer: "الكويت" },
  { question: "ماهي عاصمة قطر؟", answer: "الدوحة" },
  { question: "ماهي عاصمة البحرين؟", answer: "المنامة" },
  { question: "ماهي عاصمة اليمن؟", answer: "صنعاء" },
  { question: "ماهي عاصمة سوريا؟", answer: "دمشق" },
  { question: "ماهي عاصمة لبنان؟", answer: "بيروت" },
  { question: "ماهي عاصمة فلسطين؟", answer: "القدس" },
  { question: "ماهي عاصمة السودان؟", answer: "الخرطوم" },
  { question: "ماهي عاصمة فرنسا؟", answer: "باريس" },
  { question: "ماهي عاصمة إيطاليا؟", answer: "روما" },
  { question: "ماهي عاصمة ألمانيا؟", answer: "برلين" },
  { question: "ماهي عاصمة إسبانيا؟", answer: "مدريد" },
  { question: "ماهي عاصمة إنجلترا؟", answer: "لندن" },
  { question: "ماهي عاصمة اليابان؟", answer: "طوكيو" },
  { question: "ماهي عاصمة الصين؟", answer: "بكين" },
  { question: "ماهي عاصمة تركيا؟", answer: "أنقرة" },
  { question: "ماهي عاصمة روسيا؟", answer: "موسكو" },
  { question: "ماهي عاصمة كندا؟", answer: "أوتاوا" },
  { question: "ماهي عاصمة البرازيل؟", answer: "برازيليا" }
];

handler.before = async (m, { conn }) => {
  if (!m.text || !global.capitalsGames?.games[m.chat] || !global.capitalsGames?.scores[m.chat]) return;

  const game = global.capitalsGames.games[m.chat];
  const player = m.sender;

  if (!game.active) return;

  const input = m.text.trim();
  
  // قبول الإجابة بالاسم أو برقم الاختيار (1, 2, 3, 4)
  const isCorrectByName = input.toLowerCase() === game.answer.toLowerCase();
  const selectedOptionIndex = parseInt(input) - 1;
  const isCorrectByNumber = !isNaN(selectedOptionIndex) && game.options[selectedOptionIndex]?.toLowerCase() === game.answer.toLowerCase();

  if (!isCorrectByName && !isCorrectByNumber) return;

  clearTimeout(game.timeout);

  if (!global.capitalsGames.scores[m.chat][player]) {
    global.capitalsGames.scores[m.chat][player] = 0;
  }
  global.capitalsGames.scores[m.chat][player]++;

  m.reply(`✅ *إجابة صحيحة يا بطل!* (${game.answer})\n🎯 مجموع نقاطك: *${global.capitalsGames.scores[m.chat][player]}*`);

  game.round++;

  // نهاية المسابقة (10 جولات)
  if (game.round > 10) {
    const entries = Object.entries(global.capitalsGames.scores[m.chat])
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
      await conn.sendMessage(m.chat, {
        text: `🕸 *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿*\n━━━━━━━━━━━━━━━━━\n🔚 *انتهت المسابقة ولم يشارك أحد!*`
      });
      delete global.capitalsGames.games[m.chat];
      delete global.capitalsGames.scores[m.chat];
      return;
    }

    const sorted = entries.map(([id, score], i) =>
      `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`
    );

    const mentions = entries.map(([id]) => id);
    const winner = entries[0][0];

    // إضافة الجوائز بالـ DB
    if (global.db?.users?.[winner]) {
      global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 250;
      global.db.users[winner].cookies = (global.db.users[winner].cookies || 0) + 5;
    }

    await conn.sendMessage(m.chat, {
      text: `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸\n` +
            `🏆 *جدول الفائزين في مسابقة العواصم*\n` +
            `━━━━━━━━━━━━━━━━━\n\n` +
            `${sorted.join('\n')}\n\n` +
            `🏅 المركز الأول: @${winner.split('@')[0]}\n` +
            `⚡ الجائزة: *+250 XP* و *🍪 +5 كوكيز*`,
      mentions
    });

    delete global.capitalsGames.games[m.chat];
    delete global.capitalsGames.scores[m.chat];
    return;
  }

  sendRound(m, { conn });
};

async function handler(m, { conn }) {
  if (!global.capitalsGames) global.capitalsGames = { games: {}, scores: {} };

  if (global.capitalsGames.games[m.chat]) {
    const game = global.capitalsGames.games[m.chat];
    return m.reply(`⚠️ *في مسابقة شغالة بالفعل في الجروب!* (الجولة ${game.round}/10)`);
  }

  global.capitalsGames.games[m.chat] = {
    round: 1,
    active: true,
    used: [] // مصفوفة لتخزين الأسئلة المستخدمة
  };
  global.capitalsGames.scores[m.chat] = {};

  sendRound(m, { conn });
}

async function sendRound(m, { conn }) {
  const game = global.capitalsGames.games[m.chat];

  // تصفية الأسئلة المستبعدة غير المستخدمة سابقاً
  let availableQuestions = capitalsData.filter(q => !game.used.includes(q.question));

  // لو الأسئلة خلصت يفرغ قائمة المستبعد ويبدأ من جديد
  if (availableQuestions.length === 0) {
    game.used = [];
    availableQuestions = capitalsData;
  }

  // اختيار سؤال عشوائي من المتبقي
  const q = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];

  // إرسال السؤال للقائمة المستبعدة كي لا يتكرر
  game.used.push(q.question);

  // تجهيز خيارات خاطئة من عواصم أخرى
  const allCapitals = capitalsData.map(c => c.answer);
  let wrong = allCapitals.filter(c => c !== q.answer);
  wrong = wrong.sort(() => 0.5 - Math.random()).slice(0, 3);

  // ترتيب الخيارات عشوائياً
  let options = [...wrong, q.answer].sort(() => 0.5 - Math.random());

  game.answer = q.answer;
  game.question = q.question;
  game.options = options;
  game.active = true;

  const caption = 
`🕸 *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿* 🕸
*✧═══•❃🌍❃•═══✧*
> *مسابقة العواصم* ( الجولة ${game.round}/10 )
*✧═══•❃🌍❃•═══✧*

   ❓ *${q.question}*

─────────────────
📌 *الاختيارات:*
${options.map((o, i) => `${i + 1}️⃣ - ${o}`).join('\n')}
─────────────────

> 💡 *اكتب اسم العاصمة أو رقم الاختيار الصحيح*
> ⏱️ *الوقت المتاح:* 30 ثانية`;

  await conn.sendMessage(m.chat, { text: caption });

  // مؤقت 30 ثانية للجولة
  game.timeout = setTimeout(async () => {
    if (global.capitalsGames?.games[m.chat]) {
      await conn.sendMessage(m.chat, {
        text: `⏰ *انتهى الوقت!* \nالعاصمة الصحيحة هي: *${game.answer}*`
      });

      game.round++;

      if (game.round > 10) {
        // إنهاء المسابقة لو انتهت الجولات بانتهاء الوقت
        const entries = Object.entries(global.capitalsGames.scores[m.chat]).sort((a, b) => b[1] - a[1]);
        if (entries.length > 0) {
          const sorted = entries.map(([id, score], i) => `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`);
          await conn.sendMessage(m.chat, {
            text: `🔚 *انتهت المسابقة!*\n\n🏆 *النتائج النهائية:*\n${sorted.join('\n')}`,
            mentions: entries.map(([id]) => id)
          });
        }
        delete global.capitalsGames.games[m.chat];
        delete global.capitalsGames.scores[m.chat];
      } else {
        sendRound(m, { conn });
      }
    }
  }, 30000);
}

handler.command = ['عواصم'];
handler.usage = ['عواصم'];
handler.category = "games";

export default handler;