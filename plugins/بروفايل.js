async function handler(m, { conn, bot }) {
    const user = global.db?.users[m.sender] || {};
    const xp = user.xp || 0;
    const level = user.level || 0;
    const nameLevel = user.nameLevel || '🌱 بادئ';
    const cookies = user.cookies || 0;
    const warnings = user.warnings || 0;
    const banned = user.banned || false;
    const premium = user.premium || false;
    const name = user.name || 'غير مسجل';
    const age = user.age || 'غير مسجل';
    
    const pushName = m.pushName || m.sender.split('@')[0];
    const phoneNumber = m.sender.split('@')[0];
    
    const nextLevelXp = (() => {
        const levels = [100, 250, 500, 800, 1200, 1700, 2300, 3000, 3800, 4700, 5700, 6800, 8000, 9300, 10700, 12200, 13800, 15500, 17500, 20000];
        return levels[level] || levels[levels.length - 1];
    })();
    
    const xpProgress = Math.min(100, Math.floor((xp / nextLevelXp) * 100));
    const status = banned ? '🚫 مـحـظـور' : (premium ? '👑 بـريـمـيـوم' : '🟢 عـادي');
    
    // تم تثبيت الصورة هنا بناءً على طلبك
    const fixedImg = 'https://files.catbox.moe/45lfwi.jpg';
    
    const msg = `╭─┈─┈─┈─⟞🔱⟝─┈─┈─┈─╮\n┃ *🍃 بـروفـايـل ${pushName} 🪽*\n╰─┈─┈─┈─⟞⚜️⟝─┈─┈─┈─╯\n\n┃ 📱 *الـرقـم:* ${phoneNumber}\n┃ 🏷️ *الاسـم:* ${pushName}\n┃ 📝 *الاسـم الـمـسـجـل:* ${name}\n┃ 📅 *الـعـمـر:* ${age}\n┃ 🎭 *الـلـقـب:* ${nameLevel}\n┃ 📊 *الـمـسـتـوى:* ${level}\n┃ ⭐ *الـنـقـاط:* ${xp} / ${nextLevelXp}\n┃ 📈 *الـتـقـدم:* [${'⬜'.repeat(Math.floor(xpProgress / 10))}${'⬛'.repeat(10 - Math.floor(xpProgress / 10))}] ${xpProgress}%\n┃ 🍪 *الـكـوكـيـز:* ${cookies}\n┃ ⚠️ *الـتـحـذيـرات:* ${warnings}\n┃ 🏷️ *الـحـالـة:* ${status}\n\n> *اسـتـمـر فـي الـتـفـاعـل لـتـرفـع مـسـتـواك* 🪽`;
    
    const cfg = bot.config.info;

    // إرسال الكارت بالصورة الثابتة وبدون أزرار
    await conn.sendButton(m.chat, {
        imageUrl: fixedImg, 
        bodyText: msg,
        footerText: `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸  | User Profile`,
        buttons: [], 
        mentions: [m.sender],
        newsletter: {
            name: cfg.nameChannel || '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
            jid: cfg.idChannel || '120363429927228603@newsletter'
        },
        interactiveConfig: {
            buttons_limits: 0 
        }
    }, m);
}

handler.usage = ["بروفايل"];
handler.category = "bank";
handler.command = ["بروفايل", "profile", "my"];

export default handler;