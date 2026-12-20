const riddlesData = [
  // --- 15 لغزاً مشهوراً ---
  { question: "ما هو الشيء الذي كلما أخذت منه كبر؟", answer: "الحفرة" },
  { question: "ما هو الشيء الذي يمشي بلا أقدام ويدخل الأذنين فقط؟", answer: "الصوت" },
  { question: "ما هو الشيء الذي يكتب ولا يقرأ؟", answer: "القلم" },
  { question: "ما هو البيت الذي ليس فيه أبواب ولا نوافذ؟", answer: "بيت الشعر" },
  { question: "ما هو الشيء الذي كلما زاد نقص؟", answer: "العمر" },
  { question: "ما هو الشيء الذي يتكلم جميع اللغات ولكنه بلا لسان؟", answer: "الصدى" },
  { question: "ما هو الشيء الذي يحرق نفسه لِيُضيء للآخرين؟", answer: "الشمعة" },
  { question: "ما هو الشيء الذي يملك أسناناً ولا يعض؟", answer: "المشط" },
  { question: "ما هو الشيء الذي نراه ولا نستطيع لمسه، وأوله في السماء وآخره في الماء؟", answer: "السحاب" },
  { question: "ما هو الشيء الذي يوجد في وسط باريس؟", answer: "حرف الراء" },
  { question: "ما هو الشيء الذي يبكي بلا أعيُن ويمشي بلا أرجل؟", answer: "السحابة" },
  { question: "ما هو الشيء الذي يُسمع ولا يُرى، وإذا رأيته لا تُسمعه؟", answer: "الطلقة" },
  { question: "ما هو الشيء الذي يدور حول البيت دون أن يتحرك؟", answer: "الجدار" },
  { question: "ما هو الشيء الذي يستحيل كسره؟", answer: "المبتدأ" },
  { question: "ما هو البيت الذي لا يسكنه أحد؟", answer: "بيت العنكبوت" },

  // --- 15 لغزاً صعباً ---
  { question: "شيء نأكله قبل أن يولد، ونأكله بعد أن يموت، فما هو؟", answer: "الدجاج" },
  { question: "تاجر من التجار لو قلعنا عينه طار، فمن هو؟", answer: "عطار" },
  { question: "ما هو الشيء الذي يخترق الزجاج ولا يكسره؟", answer: "الضوء" },
  { question: "عائلة فيها 6 أخوات، ولكل أخ أخت واحدة، فكم عدد أفراد العائلة؟", answer: "7" },
  { question: "يمشي ويقف وليس له أرجُل، فما هو؟", answer: "القطار" },
  { question: "ما هو الشيء الذي كلما أطعمته كَبُر، وإذا سقيته ماءً مات؟", answer: "النار" },
  { question: "ما هو الشيء الذي يملك عيناً واحدة ولكنه لا يرى بها؟", answer: "الإبرة" },
  { question: "حيوان لا يبيض ولا يلد، فما هو؟", answer: "ذَكَر الحيوان" },
  { question: "ما هو الشيء الذي يقرصك دون أن تراه؟", answer: "الجوع" },
  { question: "شيء يحتوي على قلوب كثيرة دون أن يحيا، ما هو؟", answer: "شذرة الكوتشينة" },
  { question: "له رأس وليس له عين، وله عين وليس له رأس، فما هما؟", answer: "الدبوس والإبرة" },
  { question: "ما هو الشجر الذي ليس له ظل وليس له ثمار؟", answer: "شجرة العائلة" },
  { question: "أسود عندما تشتريه، وأحمر عندما تستخدمه، ورماضي عندما تتخلص منه؟", answer: "الفحم" },
  { question: "ما هو الشيء الذي يرتفع عندما ينزل المطر؟", answer: "المظلة" },
  { question: "شيء يمكنك أن تمسكه بيدك اليمنى ولكن يستحيل أن تمسكه بيدك اليسرى؟", answer: "كوعك الأيسر" }
];

handler.before = async (m, { conn }) => {
  if (!m.text || !global.riddlesGames?.games[m.chat] || !global.riddlesGames?.scores[m.chat]) return;

  const game = global.riddlesGames.games[m.chat];
  const player = m.sender;

  if (!game.active) return;

  const input = m.text.trim();

  // قبول الإجابة بالاسم أو برقم الاختيار (1, 2, 3, 4)
  const isCorrectByName = input.toLowerCase() === game.answer.toLowerCase();
  const selectedOptionIndex = parseInt(input) - 1;
  const isCorrectByNumber = !isNaN(selectedOptionIndex) && game.options[selectedOptionIndex]?.toLowerCase() === game.answer.toLowerCase();

  if (!isCorrectByName && !isCorrectByNumber) return;

  clearTimeout(game.timeout);

  if (!global.riddlesGames.scores[m.chat][player]) {
    global.riddlesGames.scores[m.chat][player] = 0;
  }
  global.riddlesGames.scores[m.chat][player]++;

  await conn.sendMessage(m.chat, {
    text: `✅ *إجابة صحيحة يا بطل!* (${game.answer})\n🎯 مجموع نقاطك: *${global.riddlesGames.scores[m.chat][player]}*`
  }, { quoted: m });

  game.round++;

  // نهاية المسابقة (10 جولات)
  if (game.round > 10) {
    const entries = Object.entries(global.riddlesGames.scores[m.chat])
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {  
      await conn.sendMessage(m.chat, {  
        text: `🕸*𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙*\n━━━━━━━━━━━━━━━━━\n🔚 *انتهت المسابقة ولم يشارك أحد!*`  
      });  
      delete global.riddlesGames.games[m.chat];  
      delete global.riddlesGames.scores[m.chat];  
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
      text: `🕸 *𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙* 🕸\n` +  
            `🏆 *جدول الفائزين في مسابقة الألغاز*\n` +  
            `━━━━━━━━━━━━━━━━━\n\n` +  
            `${sorted.join('\n')}\n\n` +  
            `🏅 المركز الأول: @${winner.split('@')[0]}\n` +  
            `⚡ الجائزة: *+250 XP* و *🍪 +5 كوكيز*`,  
      mentions  
    });  

    delete global.riddlesGames.games[m.chat];  
    delete global.riddlesGames.scores[m.chat];  
    return;
  }

  sendRound(m, { conn });
};

async function handler(m, { conn }) {
  if (!global.riddlesGames) global.riddlesGames = { games: {}, scores: {} };

  if (global.riddlesGames.games[m.chat]) {
    const game = global.riddlesGames.games[m.chat];
    return m.reply(`⚠️ *في مسابقة شغالة بالفعل في الجروب!* (الجولة ${game.round}/10)`);
  }

  global.riddlesGames.games[m.chat] = {
    round: 1,
    active: true,
    used: [] // مصفوفة لتخزين الأسئلة المستخدمة
  };
  global.riddlesGames.scores[m.chat] = {};

  sendRound(m, { conn });
}

async function sendRound(m, { conn }) {
  const game = global.riddlesGames.games[m.chat];

  // تصفية الأسئلة غير المستخدمة سابقاً
  let availableQuestions = riddlesData.filter(q => !game.used.includes(q.question));

  if (availableQuestions.length === 0) {
    game.used = [];
    availableQuestions = riddlesData;
  }

  // اختيار سؤال عشوائي
  const q = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];

  game.used.push(q.question);

  // تجهيز خيارات خاطئة من إجابات الألغاز الأخرى
  const allAnswers = riddlesData.map(c => c.answer);
  let wrong = allAnswers.filter(c => c !== q.answer);
  wrong = wrong.sort(() => 0.5 - Math.random()).slice(0, 3);

  // ترتيب الخيارات عشوائياً
  let options = [...wrong, q.answer].sort(() => 0.5 - Math.random());

  game.answer = q.answer;
  game.question = q.question;
  game.options = options;
  game.active = true;

  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];

  const caption = 
`╭━━━〔 🧩 𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 • الألغاز 〕━━━⬣

> **🎮 الجولة:** \`${game.round}/10\`

╭─❖
│ *❓ اللغز*
│
│ \`${q.question}\`
╰───────────────

> *📜 الاختيارات*

${options.map((o, i) => `\`${numberEmojis[i]}\` ${o}`).join('\n')}

━━━━━━━━━━━━━━━━━━

> *💬 أرسل:*
> \`رقم الاختيار\` أو \`الإجابة\`

> *⏳ الوقت:* \`30 ثانية\`

╰━━━〔 🌟 حظًا موفقًا 🌟 〕━━━⬣`;

  await conn.sendMessage(m.chat, { text: caption });

  // مؤقت 30 ثانية للجولة
  game.timeout = setTimeout(async () => {
    if (global.riddlesGames?.games[m.chat]) {
      await conn.sendMessage(m.chat, {
        text: `⏰ *انتهى الوقت!*\nالإجابة الصحيحة هي: *${game.answer}*`
      });

      game.round++;  

      if (game.round > 10) {  
        const entries = Object.entries(global.riddlesGames.scores[m.chat]).sort((a, b) => b[1] - a[1]);  
        if (entries.length > 0) {  
          const sorted = entries.map(([id, score], i) => `${i + 1}. @${id.split('@')[0]} - ${score} نقطة`);  
          await conn.sendMessage(m.chat, {  
            text: `🔚 *انتهت المسابقة!*\n\n🏆 *النتائج النهائية:*\n${sorted.join('\n')}`,  
            mentions: entries.map(([id]) => id)  
          });  
        }  
        delete global.riddlesGames.games[m.chat];  
        delete global.riddlesGames.scores[m.chat];  
      } else {  
        sendRound(m, { conn });  
      }  
    }
  }, 30000);
}

handler.command = ['لغز', 'ألغاز', 'لغز'];
handler.usage = ['لغز'];
handler.category = "games";

export default handler;