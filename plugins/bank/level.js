export default async function before(m, { conn }) {
    if (!global.db?.users[m.sender]) return false;
    
    const user = global.db.users[m.sender];
    let xp = user.xp || 0;
    let level = user.level || 0;
    let nameLevel = user.nameLevel || '🎪 مشاهد';
    
    const levels = [
    { min: 0, max: 99, name: '👤 طالب مستجد' },
    { min: 100, max: 249, name: '📚 طالب سنة أولى' },
    { min: 250, max: 499, name: '⚔️ طالب سنة ثانية' },
    { min: 500, max: 799, name: '🔥 طالب سنة ثالثة' },
    { min: 800, max: 1199, name: '💀 ساحر درجة رابعة' },
    { min: 1200, max: 1699, name: '🩸 ساحر درجة ثالثة' },
    { min: 1700, max: 2299, name: '⚡ ساحر درجة ثانية' },
    { min: 2300, max: 2999, name: '🌪️ ساحر درجة أولى' },
    { min: 3000, max: 3799, name: '🗡️ ساحر شبه خاص' },
    { min: 3800, max: 4699, name: '👹 ساحر درجة خاصة' },
    { min: 4700, max: 5699, name: '👁 مستخدم الطاقة الملعونة' },
    { min: 5700, max: 6799, name: '🔮 سيد اللعنات' },
    { min: 6800, max: 7999, name: '💠 مالك التقنية الملعونة' },
    { min: 8000, max: 9299, name: '🌀 سيد التوسعة' },
    { min: 9300, max: 10699, name: '⚫ سيد المجال' },
    { min: 10700, max: 12199, name: '👑 خليفة غوجو' },
    { min: 12200, max: 13799, name: '💜 الوريث الأقوى' },
    { min: 13800, max: 15499, name: '❤️‍🔥 ملك السحرة' },
    { min: 15500, max: 17499, name: '☠️ وريث سوكونا' },
    { min: 17500, max: 19999, name: '🌌 الأقوى في العصر الحديث' },
    { min: 20000, max: Infinity, name: '🌀 𝐓𝐇𝐄 𝐇𝐎𝐍𝐎𝐑𝐄𝐃 𝐎𝐍𝐄 🌀' }
];
    
    let newLevel = level;
    let newNameLevel = nameLevel;
    let levelUp = false;
    let oldLevel = level;
    
    for (const lvl of levels) {
        if (xp >= lvl.min && xp <= lvl.max) {
            const currentLevelNum = levels.findIndex(l => l.min === lvl.min);
            if (currentLevelNum !== level) {
                newLevel = currentLevelNum;
                newNameLevel = lvl.name;
                levelUp = true;
                oldLevel = level;
            }
            break;
        }
    }
    
    if (levelUp) {
        user.level = newLevel;
        user.nameLevel = newNameLevel;
        
        const msg = `╭━━━〔 🌀 𝐉𝐔𝐉𝐔𝐓𝐒𝐔 𝐊𝐀𝐈𝐒𝐄𝐍 🌀 〕━━━⬣

┃ 👤 @${m.sender.split('@')[0]}
┃
┃ 📈 المستوى السابق: *${oldLevel}*
┃ 🚀 المستوى الجديد: *${newLevel}*
┃
┃ 🏅 اللقب الجديد:
┃ ✦ ${newNameLevel} ✦
┃
┃ ⚡ لقد أصبحت أقوى!
┃ استمر في جمع الخبرة حتى
┃ تصل إلى لقب:
┃ 🌀 *𝐓𝐇𝐄 𝐇𝐎𝐍𝐎𝐑𝐄𝐃 𝐎𝐍𝐄* 🌀

╰━━━〔 🔥 𝐒𝐀𝐓𝐎𝐑𝐔 𝐆𝐎𝐉𝐎 🔥 〕━━━⬣`;
        
        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                mentionedJid: [m.sender],
                isForwarded: true,
                forwardingScore: 1,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: '120363429927228603@newsletter',
                    newsletterName: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                    serverMessageId: 0
                },
                externalAdReply: {
    title: "🌀 JUJUTSU KAISEN SYSTEM 🌀",
    body: "تمت ترقيتك إلى رتبة جديدة",
    thumbnailUrl: "https://i.postimg.cc/gc6kpnnM/9b3ed5d6764e1d04929f4ed6f38208d8.jpg",
    sourceUrl: "",
    mediaType: 1,
    renderLargerThumbnail: true
                }
            }
        }, { quoted: reply_status });
    }
    
    return false;
}