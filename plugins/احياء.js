const biologyData = [
  // أسئلة أحياء عامة وسهلة
  { question: "ما هي وحدة البناء والوظيفة في الكائنات الحية؟", answer: "الخلية" },
  { question: "ما هو الغاز الذي تنتجه النباتات في عملية البناء الضوئي؟", answer: "الأكسجين" },
  { question: "ما هو أطول عظم في جسم الإنسان؟", answer: "عظم الفخذ" },
  { question: "ما هي المادة الخضراء في النباتات المسؤولة عن امتصاص الضوء؟", answer: "الكلوروفيل" },
  { question: "ما هو العضو المسؤول عن ضخ الدم في جسم الإنسان؟", answer: "القلب" },
  { question: "كم عدد حجرات قلب الإنسان؟", answer: "4" },
  { question: "ما هي الخلايا المسؤولة عن نقل الأكسجين في الدم؟", answer: "خلايا الدم الحمراء" },
  { question: "ما هو الجهاز المسؤول عن هضم الطعام وامتصاصه؟", answer: "الجهاز الهضمي" },
  { question: "ما هي أكبر غدة في جسم الإنسان؟", answer: "الكبد" },
  { question: "ما هي الجزيئات الحاملة للشفرة الوراثية في الكائنات الحية؟", answer: "DNA" },
  { question: "ما هو العضو المسؤول عن تصفية الدم وتنقيته من السموم والفضول؟", answer: "الكلية" },
  { question: "ما هي خلايا الدم المسؤولة عن حماية الجسم والدفاع عنه؟", answer: "خلايا الدم البيضاء" },
  { question: "ما هو أطول جزء في الجهاز الهضمي للإنسان؟", answer: "الأمعاء الدقيقة" },
  { question: "ما هو العضو الأساسي للتنفس في الأسماك؟", answer: "الخياشيم" },
  { question: "ما هي الشرايين الوحيدة التي تحمل دما غير مؤكسج؟", answer: "الشرايين الرئوية" },

  // أسئلة أحياء متوسطة وصعبة
  { question: "ما هو العضِي المسئول عن إنتاج الطاقة (ATP) في الخلية؟", answer: "الميتوكندريا" },
  { question: "ما هو اسم العملية التي تنقسم بها الخلايا الجسدية؟", answer: "الانقسام الميتوزي" },
  { question: "كم عدد الكروموسومات في الخلية الجسدية للإنسان الطبيعي؟", answer: "46" },
  { question: "ما هو الهرمون المسؤول عن تنظيم مستوى السكر في الدم؟", answer: "الإنسولين" },
  { question: "ما هي الرابطة التي تربط بين الأحماض الأمينية لتكوين البروتين؟", answer: "الرابطة الببتيدية" },
  { question: "ما هو العضو المسؤول عن إفراز العصارة الصفراوية؟", answer: "الكبد" },
  { question: "ما هي العضيات المسؤولة عن بناء البروتينات داخل الخلية؟", answer: "الريبوسومات" },
  { question: "ما هو الاسم العلمي للعملية التي يفقد بها النبات الماء عن طريق الثغور؟", answer: "النتح" },
  { question: "ما هو الهرمون الملقب بـ هرمون الخوف والتوتر؟", answer: "الأدرينالين" },
  { question: "ما هو النسيج المسؤول عن نقل الماء والأملاح من الجذر للأوراق في النبات؟", answer: "الخشب" },
  { question: "ما هو السكر الخماسي الديوكسي الموجود في تركيب الـ DNA؟", answer: "الريبوز ناقص الأكسجين" },
  { question: "ما هي وحدة التصفية الدقيقة والترشيح داخل الكلية؟", answer: "النيفرون" },
  { question: "ما هي أسرع استجابة عصبية لا إرادية للمؤثرات الخارجية؟", answer: "الفعل المنعكس" },
  { question: "ما هي المجموعة التي ينتمي إليها الفطر (مثل المشروم)؟", answer: "الفطريات" },
  { question: "ما هي أصغر عظمة في جسم الإنسان وتوجد في الأذن الوسطى؟", answer: "الركاب" }
];

handler.before = async (m, { conn }) => {
  if (!m.text || !global.bioGames?.games[m.chat] || !global.bioGames?.scores[m.chat]) return;

  const game = global.bioGames.games[m.chat];
  const player = m.sender;

  if (!game.active) return;

  const input = m.text.trim();

  const isCorrectByName = input.toLowerCase() === game.answer.toLowerCase();
  const selectedOptionIndex = parseInt(input) - 1;
  const isCorrectByNumber = !isNaN(selectedOptionIndex) && game.options[selectedOptionIndex]?.toLowerCase() === game.answer.toLowerCase();

  if (!isCorrectByName && !isCorrectByNumber) return;

  clearTimeout(game.timeout);

  if (!global.bioGames.scores[m.chat][player]) {
    global.bioGames.scores[m.chat][player] = 0;
  }
  global.bioGames.scores[m.chat][player]++;

  await conn.sendMessage(m.chat, {
    text: `✅ *إجابة صحيحة!* (${game.answer})\n🎯 نقاطك: *${global.bioGames.scores[m.chat][player]}*`
  }, { quoted: m });

  game.round++;

  if (game.round > 10) {
    const entries = Object.entries(global.bioGames.scores[m.chat])
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {  
      await conn.sendMessage(m.chat, {  
        text: `🧬 *𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶*\n─ انتهت المسابقة بدون مشاركة!`  
      });  
      delete global.bioGames.games[m.chat];  
      delete global.bioGames.scores[m.chat];  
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
      text: `🧬 *𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 • نتائج الأحياء*\n` +  
            `━━━━━━━━━━━━━━━\n\n` +  
            `${sorted.join('\n')}\n\n` +  
            `🏅 الأول: @${winner.split('@')[0]}\n` +  
            `⚡ الجائزة: *+250 XP* و *🍪 +5 كوكيز*`,  
      mentions  
    });  

    delete global.bioGames.games[m.chat];  
    delete global.bioGames.scores[m.chat];  
    return;
  }

  sendRound(m, { conn });
};

async function handler(m, { conn }) {
  if (!global.bioGames) global.bioGames = { games: {}, scores: {} };

  if (global.bioGames.games[m.chat]) {
    const game = global.bioGames.games[m.chat];
    return m.reply(`⚠️ *هناك مسابقة جارية!* (الجولة ${game.round}/10)`);
  }

  global.bioGames.games[m.chat] = {
    round: 1,
    active: true,
    used: []
  };
  global.bioGames.scores[m.chat] = {};

  sendRound(m, { conn });
}

async function sendRound(m, { conn }) {
  const game = global.bioGames.games[m.chat];

  let availableQuestions = biologyData.filter(q => !game.used.includes(q.question));

  if (availableQuestions.length === 0) {
    game.used = [];
    availableQuestions = biologyData;
  }

  const q = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
  game.used.push(q.question);

  const allAnswers = biologyData.map(c => c.answer);
  let wrong = allAnswers.filter(c => c !== q.answer);
  wrong = wrong.sort(() => 0.5 - Math.random()).slice(0, 3);

  let options = [...wrong, q.answer].sort(() => 0.5 - Math.random());

  game.answer = q.answer;
  game.question = q.question;
  game.options = options;
  game.active = true;

  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];

  const caption = 
`╭─〔 🧬 𝑺𝑨𝑻𝑶𝑹𝑼 • أحياء 〕─⬣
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
    if (global.bioGames?.games[m.chat]) {
      await conn.sendMessage(m.chat, {
        text: `⏰ *انتهى الوقت!*\nالإجابة الصحيحة: *${game.answer}*`
      });

      game.round++;  

      if (game.round > 10) {  
        const entries = Object.entries(global.bioGames.scores[m.chat]).sort((a, b) => b[1] - a[1]);  
        if (entries.length > 0) {  
          const sorted = entries.map(([id, score], i) => `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`);  
          await conn.sendMessage(m.chat, {  
            text: `🔚 *انتهت المسابقة!*\n\n🏆 *النتائج:* \n${sorted.join('\n')}`,  
            mentions: entries.map(([id]) => id)  
          });  
        }  
        delete global.bioGames.games[m.chat];  
        delete global.bioGames.scores[m.chat];  
      } else {  
        sendRound(m, { conn });  
      }  
    }
  }, 30000);
}

handler.command = ['احياء', 'أحياء', 'احياءه'];
handler.usage = ['احياء'];
handler.category = "games";

export default handler;