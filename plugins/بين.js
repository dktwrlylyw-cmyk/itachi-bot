async function test(m, { conn, bot, text }) {
  try {
    if (!text) return m.reply("*💙 ~ اكتب اسم البحث انجلش عشان يطلع لك الصور ~ ❤️*");
    
    const res = await bot.Api.search.pinterestImages({ q: text });
    const arr = res.data;
    
    if (!arr || arr.length === 0) {
      return m.reply("*⚠️ ~ لا توجد نتائج للبحث ~*");
    }
    
    const count = Math.min(10, arr.length); // خود 10 او العدد اللي عندك
    const start = Math.floor(Math.random() * arr.length); // اختار بداية عشوائية
    const selectedImages = arr.slice(start, start + count); // قطع على قد count

    const cards = selectedImages.map((item, index) => {
      const title = item.title && item.title !== 'No title' ? item.title : `Image ~ ${index + 1}`;
      
      return {
        imageUrl: item.url,
        bodyText: `*${title}*`,
        footerText: item.owner ? `👤 ${item.owner} • Pinterest` : '📌 Pinterest Image',
        buttons: [
          { name: 'cta_url', params: { display_text: '🔗╎ رؤيـتـهـا', url: item.pinUrl || item.url } },
          { name: 'cta_copy', params: { display_text: '📋╎ نـسـخ الـرابــط', copy_code: item.url } }
        ]
      };
    });

    return await conn.sendCarousel(m.chat, {
      headerText: `📸 البحث الخاص بك → *[ ${text} ]* `,
      globalFooterText: 'Swipe to see more images →',
      cards: cards,
      mentions: [m.sender],
      newsletter: {
      name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
      jid: '120363430213419535@newsletter'
    },
    }, reply_status);
    
  } catch (error) {
    console.error(error.messsage);
    m.react("❌")
  }
}

test.category = "search";
test.usage = ["بينترست"];
test.command = ["بين", "بينترست", "pinterest"];
export default test;