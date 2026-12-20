const tags = [
  "أول منشن هيتجوزك 💍",
  "ثاني منشن حمار 🫏",
  "ثالث منشن هيعزمك على أكلة 🍕",
  "ثاني منشن بيكرهك 😒",
  "رابع منشن معجب بيك في السر ❤️",
  "أول منشن بيحب البنات 😂",
  "ثالث منشن اتاخد وهو صغير 🤏",
  "خامس منشن بيحب ميسي ⚽",
  "ثاني منشن بنت حلوة 🌸",
  "رابع منشن عنده ميول أخلاقية 😅",
  "سابع منشن هيغدر بيك يوم من الأيام 💔",
  "أول منشن هينام معاك في سرير واحد 🛏️",
  "ثاني منشن هتسافر معاه باريس ✈️",
  "سادس منشن بيحب البطيخ 🍉",
  "عاشر منشن هيموت قدام عينك 😶",
  "تاسع منشن هيحلم يتجوزك 💍"
];

global.tagGame = global.tagGame || {};

const handler = async (m, { conn }) => {
  if (!global.tagGame[m.chat]) {
    global.tagGame[m.chat] = {
      used: []
    };
  }

  const game = global.tagGame[m.chat];

  let available = tags.filter((_, i) => !game.used.includes(i));

  if (available.length === 0) {
    game.used = [];
    available = [...tags];
  }

  const randomText = available[Math.floor(Math.random() * available.length)];
  const index = tags.indexOf(randomText);

  game.used.push(index);

  await conn.sendMessage(
    m.chat,
    {
      text: `🕸 *𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙* 🕸

╭━━━〔 🎭 الـتـاج 〕━━━⬣

${randomText}

╰━━━〔 ✨ استمتعوا ✨ 〕━━━⬣`
    },
    { quoted: m }
  );
};

handler.help = ["تاج"];
handler.tags = ["fun"];
handler.category = "group";
handler.command = ["تاج"];

export default handler;