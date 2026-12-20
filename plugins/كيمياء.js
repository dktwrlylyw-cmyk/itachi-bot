const chemistryData = [
  // أسئلة كيمياء عامة وسهلة
  { question: "ما هو الرمز الكيميائي للماء؟", answer: "H2O" },
  { question: "ما هو الغاز الملقب بـ غاز الضحك؟", answer: "أكسيد النيتروز" },
  { question: "ما هو العنصر الأكثر وفرة في الغلاف الجوي؟", answer: "النيتروجين" },
  { question: "ما هو الرمز الكيميائي للذهب؟", answer: "Au" },
  { question: "ما هو السائل الفلزي الوحيد في درجات الحرارة العادية؟", answer: "الزئبق" },
  { question: "ما هو الغاز الذي تتنفسه الكائنات الحية للبقاء؟", answer: "الأكسجين" },
  { question: "ما هو الرمز الكيميائي لملح الطعام؟", answer: "NaCl" },
  { question: "ما هو أخف عنصر في الجدول الدوري؟", answer: "الهيدروجين" },
  { question: "ما هو العنصر الأساسي في تركيب الماس والفحم؟", answer: "الكربون" },
  { question: "ما هو الرمز الكيميائي للحديد؟", answer: "Fe" },
  { question: "ما هو الغاز الذي تستخدمه النباتات في البناء الضوئي؟", answer: "ثاني أكسيد الكربون" },
  { question: "ما هو الرمز الكيميائي للفضة؟", answer: "Ag" },
  { question: "ما هو المكون الأساسي للزجاج؟", answer: "السيليكا" },
  { question: "ما هو الغاز المستخدم في ملء بالونات الاحتفالات للارتفاع؟", answer: "الهيليوم" },
  { question: "ما هو الرقم الهيدروجيني (pH) للماء النقي؟", answer: "7" },

  // أسئلة كيمياء متوسطة وصعبة
  { question: "ما هو العنصر الأكثر كهروسالبية في الجدول الدوري؟", answer: "الفلور" },
  { question: "ما هو الرمز الكيميائي للنحاس؟", answer: "Cu" },
  { question: "ما هو الغاز النبيل الأثقل وزناً بين المذكورين؟", answer: "الرادون" },
  { question: "ما هي الرابطة التي تتكون عن طريق مشاركة الإلكترونات؟", answer: "تساهمية" },
  { question: "ما هو اسم الحمض الموجود في بطاريات السيارات؟", answer: "حمض الكبريتيك" },
  { question: "ما هو الرمز الكيميائي للبوتاسيوم؟", answer: "K" },
  { question: "ما هو العنصر الذي يمنح الصوديوم لونه الأصفر في أجهزة الإضاءة؟", answer: " الصوديوم" },
  { question: "ما هي المادة التي تسرع التفاعل دون أن تستهلك فيه؟", answer: "العامل الحفاز" },
  { question: "ما هو الرمز الكيميائي للرصاص؟", answer: "Pb" },
  { question: "ما هو الغاز المتسبب في رائحة البيض الفاسد؟", answer: "كبريتيد الهيدروجين" },
  { question: "ما هو العنصر المستخدم في المفاعلات النووية كمطهر إشعاعي وقود؟", answer: "اليورانيوم" },
  { question: "ما هو الرمز الكيميائي للقصدير؟", answer: "Sn" },
  { question: "ما هو الحمض الموجود في المشروبات الغازية؟", answer: "حمض الكربونيك" },
  { question: "ما هي الجسيمات عديمة الشحنة داخل النواة؟", answer: "النيوترونات" },
  { question: "ما هو الرمز الكيميائي للزئبق؟", answer: "Hg" }
];

handler.before = async (m, { conn }) => {
  if (!m.text || !global.chemGames?.games[m.chat] || !global.chemGames?.scores[m.chat]) return;

  const game = global.chemGames.games[m.chat];
  const player = m.sender;

  if (!game.active) return;

  const input = m.text.trim();

  const isCorrectByName = input.toLowerCase() === game.answer.toLowerCase();
  const selectedOptionIndex = parseInt(input) - 1;
  const isCorrectByNumber = !isNaN(selectedOptionIndex) && game.options[selectedOptionIndex]?.toLowerCase() === game.answer.toLowerCase();

  if (!isCorrectByName && !isCorrectByNumber) return;

  clearTimeout(game.timeout);

  if (!global.chemGames.scores[m.chat][player]) {
    global.chemGames.scores[m.chat][player] = 0;
  }
  global.chemGames.scores[m.chat][player]++;

  await conn.sendMessage(m.chat, {
    text: `✅ *إجابة صحيحة!* (${game.answer})\n🎯 نقاطك: *${global.chemGames.scores[m.chat][player]}*`
  }, { quoted: m });

  game.round++;

  if (game.round > 10) {
    const entries = Object.entries(global.chemGames.scores[m.chat])
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {  
      await conn.sendMessage(m.chat, {  
        text: `🧪 *𝕴𝕿𝕬𝕮𝕳𝕴*\n─ انتهت المسابقة بدون المشاركة!`  
      });  
      delete global.chemGames.games[m.chat];  
      delete global.chemGames.scores[m.chat];  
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
      text: `🧪 *𝕴𝕿𝕬𝕮𝕳𝕴 • نتائج الكيمياء*\n` +  
            `━━━━━━━━━━━━━━━\n\n` +  
            `${sorted.join('\n')}\n\n` +  
            `🏅 الأول: @${winner.split('@')[0]}\n` +  
            `⚡ الجائزة: *+250 XP* و *🍪 +5 كوكيز*`,  
      mentions  
    });  

    delete global.chemGames.games[m.chat];  
    delete global.chemGames.scores[m.chat];  
    return;
  }

  sendRound(m, { conn });
};

async function handler(m, { conn }) {
  if (!global.chemGames) global.chemGames = { games: {}, scores: {} };

  if (global.chemGames.games[m.chat]) {
    const game = global.chemGames.games[m.chat];
    return m.reply(`⚠️ *هناك مسابقة جارية!* (الجولة ${game.round}/10)`);
  }

  global.chemGames.games[m.chat] = {
    round: 1,
    active: true,
    used: []
  };
  global.chemGames.scores[m.chat] = {};

  sendRound(m, { conn });
}

async function sendRound(m, { conn }) {
  const game = global.chemGames.games[m.chat];

  let availableQuestions = chemistryData.filter(q => !game.used.includes(q.question));

  if (availableQuestions.length === 0) {
    game.used = [];
    availableQuestions = chemistryData;
  }

  const q = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
  game.used.push(q.question);

  const allAnswers = chemistryData.map(c => c.answer);
  let wrong = allAnswers.filter(c => c !== q.answer);
  wrong = wrong.sort(() => 0.5 - Math.random()).slice(0, 3);

  let options = [...wrong, q.answer].sort(() => 0.5 - Math.random());

  game.answer = q.answer;
  game.question = q.question;
  game.options = options;
  game.active = true;

  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];

  const caption = 
`╭─〔 🧪 𝕴𝕿𝕬𝕮𝕳𝕴 • كيمياء 〕─⬣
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
    if (global.chemGames?.games[m.chat]) {
      await conn.sendMessage(m.chat, {
        text: `⏰ *انتهى الوقت!*\nالإجابة الصحيحة: *${game.answer}*`
      });

      game.round++;  

      if (game.round > 10) {  
        const entries = Object.entries(global.chemGames.scores[m.chat]).sort((a, b) => b[1] - a[1]);  
        if (entries.length > 0) {  
          const sorted = entries.map(([id, score], i) => `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`);  
          await conn.sendMessage(m.chat, {  
            text: `🔚 *انتهت المسابقة!*\n\n🏆 *النتائج:* \n${sorted.join('\n')}`,  
            mentions: entries.map(([id]) => id)  
          });  
        }  
        delete global.chemGames.games[m.chat];  
        delete global.chemGames.scores[m.chat];  
      } else {  
        sendRound(m, { conn });  
      }  
    }
  }, 30000);
}

handler.command = ['كيمياء', 'الكيمياء'];
handler.usage = ['كيمياء'];
handler.category = "games";

export default handler;