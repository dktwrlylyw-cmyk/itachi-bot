const CATEGORIES = [
  [1, 'التـحـمـيـل', 'downloads', '📂', '𝑫 𝑶 𝑾 𝑵 𝑳 𝑶 𝑨 𝑫 𝑺 📥'],
  [2, 'الـمـجـمـوعـات', 'group', '🍃', '𝑮 𝑑 𝑶 𝑼 𝑷 𝑺 🍃'],
  [3, 'الـمـلـصـقـات', 'sticker', '🌄', '𝑺 𝑻 𝑰 𝑪 𝑲 𝑬 𝑑 𝑺 🎨'],
  [4, 'الـمـطـوريـن', 'owner', '❄', '𝑶  any 𝑬 𝑑 𝑺 👑'],
  [5, 'امـثـلـه', 'example', '✳️', '𝑬 𝑗 𝑨 𝑑 𝑷 𝑳 𝑬 𝑺 ✳️'],
  [6, 'الـادوات', 'tools', '🚀', '𝑻 𝑶 𝑶 𝑳 𝑺 🛠️'],
  [7, 'الـبـحـث', 'search', '🌐', '𝑺 𝑬 𝑨 𝑑 𝑪 𝑯 🔍'],
  [8, 'الادمــن', 'admin', '👑', '𝑨 𝑫 𝑑 𝑰 𝑵 🛡️'],
  [9, 'الالــعـاب', 'games', '🎮', '𝑮 𝑨 𝑑 𝑬 𝑺 🔮'],
  [10, 'الچيف', 'gif', '✴️', '𝑮 𝑰 𝑭 𝑺 🎬'],
  [11, 'الــنــظـام', 'bank', '🩸', '𝑺 𝒀 𝑺 𝑻 𝑬 𝑑 🏦'],
  [12, 'الـذكـاء الاصـطـنـاعـي', 'ai', '🤖', '𝑨 𝑰  𝑩 𝑶 𝑻 🤖'],
  [13, 'الـبـوتـات الـفـرعـي', 'sub', '🟢', '𝑺 𝑼 𝑩  𝑩 𝑶 𝑻 𝑺 🟢'],
  [14, 'مـعـلومـات الـبـوت', 'info', '𝗰', '𝑰 𝑵 𝑭 𝑶 𝑑 𝑴 𝑨 𝑻 𝑰 𝑶 𝑵 ℹ️'],
  [15, 'الـالــقــاب', 'nicknames', '🫯', '𝑵 𝑰 𝑪 𝑲 𝑵 𝑨 𝑑 𝑬 𝑺 🏷️'],
  [16, 'الـلـوجـوهــات', 'logos', '🎡', '𝑳 𝑶 𝑮 𝑶 𝑺 🎨'],
  [17, 'تـغـيـر الاصـوات', 'voices', '📢', '𝑽 𝑶 𝑰 𝑪 𝑬 𝑺 🎙️'],
  [18, 'أخــرى', 'other', '🌹', '𝑶 𝑻 𝑯 𝑬 𝑑 𝑺 🌹']
];

const getCat = n => CATEGORIES.find(c => c[0] === n);

const getImg = (bot) => {
  const images = bot?.config?.info?.images;
  return Array.isArray(images)
    ? images[Math.floor(Math.random() * images.length)]
    : images;
};

// دالة تحويل الأرقام العادية إلى أرقام دائرية مميزة
function toCircledNum(num) {
  const circledNums = [
    '➊', '➋', '➌', '➍', '➎', '➏', '➐', '➑', '➒', '➓',
    '⓫', '⓬', '⓭', '⓮', '⓯', '⓰', '⓱', '⓲', '⓳', '⓴'
  ];
  return circledNums[num - 1] || `[${num}]`;
}

async function handler(m, { conn, bot, command, args }) {
  const selected = parseInt(args[0]);

  const now = new Date();

  const uptimeSeconds = process.uptime();
  const hours = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeSeconds % 60);

  const uptimeFormatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const date = now.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const senderNum = (m.sender || m.chat || '').split('@')[0];

  // 1. القائمة الرئيسية بالأزرار
  if (!selected && !args[0]) {
    const sections = [
      {
        title: "💠 الأقـسـام الأسـاسـيـة",
        rows: CATEGORIES.slice(0, 10).map(c => ({
          title: `${c[1]} ${c[3]}`,
          description: `عرض أوامر قسم ${c[1]}`,
          id: `.${command} ${c[0]}`
        }))
      },
      {
        title: "💠 بـقـيـة الأقـسـام",
        rows: CATEGORIES.slice(10).map(c => ({
          title: `${c[1]} ${c[3]}`,
          description: `عرض أوامر قسم ${c[1]}`,
          id: `.${command} ${c[0]}`
        }))
      }
    ];

    const menuText = `
╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━╮
┃ 👤 أهــلاً: @${senderNum}
┃ 📅 الـتـاريـخ: ${date}
┃ ⏳ مـدة الـتـشـغـيـل: ${uptimeFormatted}
╰━━━━━━━━━━━━━━━━━━━╯
`.trim();

    await conn.sendButton(m.chat, {
      imageUrl: "https://i.postimg.cc/cLLyY38x/Screenshot-20260923-151740.jpg",
      bodyText: menuText,
      footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
      buttons: [
        {
          name: "cta_url",
          params: {
            display_text: "قناة المطور 🪽",
            url: "https://whatsapp.com/channel/0029Vb82elIJkK7GCns06J00"
          }
        },
        {
          name: "cta_url",
          params: {
            display_text: "جروب التنصيب 🛠️",
            url: "https://chat.whatsapp.com/F7dRoBJ1FIwJ1D3vAY3W6t"
          }
        },
        {
          name: "single_select",
          params: {
            title: "❄️ قـائـمـة الأوامـر",
            sections
          }
        }
      ],
      mentions: [m.sender],
      newsletter: {
        name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
        jid: '120363429927228603@newsletter'
      }
    }, m);

    return;
  }

  // 2. عرض أوامر القسم المختار بنفس التصميم المطلوبة
  const cat = getCat(selected);
  if (!cat) return;

  const cmds = await bot.getAllCommands();
  const allCmds = Array.isArray(cmds) ? cmds : Object.values(cmds || {});
  const categoryCmds = allCmds.filter(c => c && c.category === cat[2]);

  // بناء قائمة الأوامر المرقّمة
  const cmdsList = categoryCmds.length > 0
    ? categoryCmds.map((c, index) => {
        const rawUsage = (Array.isArray(c.usage) ? c.usage[0] : c.usage) || c.name || '';
        const num = toCircledNum(index + 1);
        return `┃ ${num} ⌯ ${rawUsage}`;
      }).join('\n')
    : '┃ ⚠️ لا توجد أوامر في هذا القسم حاليًا';

  const categoryHeader = cat[4] || `${cat[1]} ${cat[3]}`;

  // النص بنفس إطار الجريد المزخرف المطلوب
  const categoryText = `
╭━━━━━━━━━━━━━〔 ${categoryHeader} 〕━━━━━━━━━━━━━╮
┃
${cmdsList}
┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃        🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸
┃      𝑷𝒐𝒘𝒆𝒓𝒆𝒅 𝑩𝒚 𝑨𝒍𝒚𝒂
┃     *𝕴𝕿𝕬𝕮𝕳𝕴*
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
`.trim();

  await conn.sendButton(m.chat, {
    imageUrl: getImg(bot),
    bodyText: categoryText,
    footerText: "𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕",
    buttons: [
      {
        name: "quick_reply",
        params: {
          display_text: "الرجوع للقائمة 🔙",
          id: `.${command}`
        }
      }
    ]
  }, m);
}

handler.command = [
  'الأوامر',
  'أوامر',
  'الاوامر',
  'menu',
  'اوامر'
];

export default handler;