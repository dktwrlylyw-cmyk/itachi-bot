export default async function before(m, { conn }) {
    if (!m.isGroup || !m.text) return false;

    // جلب بيانات الجروب من قاعدة البيانات
    const g = global.db?.groups[m.chat];

    // لو الميزة مش متفعلة، أو اللي باعت الرسالة مطور أو أدمن، البوت مش هيعمل حاجة
    if (!g?.antiBad) return false; 
    if (m.isOwner || m.isAdmin) return false;

    const badWords = [
        "شرموط","شرموطه","متناك","منيك","قحبه","عرص","خول","كس","زبي","زب","طيز","xnxx",
        "دعاره","شرموطك","متناكه","يلعن","نيكه","كسمك","كسم","زانية",
        "المتناكه","الوسخه","الشرموطه","زوبر",
        "عرص","متناجه","ديوث","المومس","الزانيه","منيوك","معرص","عاهر",
        "نيج","بعبوص","بعبص","متبعبص","متناجه","عرصه","انيك","مفلقس",
        "وسخه","خولك","كسمكك","قحاب","زاني","شراميط",
        "منيوكه","منايك","متناكين",
        "مفضوح","طيزك","كسك",
        "fuck","fucking","bitch","slut","whore",
        "ass","asshole","dick","pussy","tits",
        "porn","cum","nude","xnxx","pornhub","brazzers"
    ];

    const text = m.text
        .toLowerCase()
        .replace(/[.,!?،؛:()"'`~@#$%^&*+=<>[\]{}|\\/]/g, '');

    const words = text.split(/\s+/);
    const found = badWords.find(bad => words.includes(bad));

    if (!found) return false;

    try {
        // حذف الرسالة
        await conn.sendMessage(m.chat, { delete: m.key });

        // جلب الأدمنز للمنشن (اختياري)
        const groupMetadata = await conn.groupMetadata(m.chat);
        const admins = groupMetadata.participants
            .filter(p => p.admin)
            .map(p => p.id);

        await conn.sendMessage(m.chat, {
            text: `🚫 *تم حذف الرسالة*\n\n@${m.sender.split('@')[0]} تم طردك بسبب استخدام ألفاظ نابية.\n\n*قَالَ رسُولُ اللَّه ﷺ: سِباب المُسْلِمِ فُسوقٌ*`,
            mentions: [m.sender, ...admins],
            contextInfo: {
                forwardingScore: 999,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: "120363429927228603@newsletter",
                    newsletterName: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸"
                }
            }
        }, { quoted: m });

        // طرد المستخدم
        await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove');

    } catch (e) {
        console.error("Error in anti-badwords:", e);
    }

    return true;
}