const handler = async (m, { conn, text, isAdmin, isBotAdmin }) => {
    if (!m.isGroup) return m.reply("❌ هذا الأمر يعمل في المجموعات فقط.");
    if (!isAdmin) return m.reply("❌ هذا الأمر للأدمن فقط.");
    if (!isBotAdmin) return m.reply("❌ يجب أن يكون البوت أدمن.");

    let user =
        m.quoted?.sender ||
        m.mentionedJid?.[0] ||
        (text ? text.replace(/\D/g, "") + "@s.whatsapp.net" : null);

    if (!user) {
        return m.reply("❌ اعمل ريبلاي، أو منشن، أو اكتب الرقم.");
    }

    try {
        await m.react("➕");

        await conn.groupParticipantsUpdate(
            m.chat,
            [user],
            "add"
        );

        await m.reply("➕ تم إضافة العضو بنجاح.");
    } catch (e) {
        console.error(e);
        m.reply("❌ فشل في إضافة العضو، ربما إعدادات الخصوصية تمنع إضافته أو أنه موجود بالفعل.");
    }
};

handler.help = ["ضيف"];
handler.tags = ["admin"];
handler.command = ["ضيف"];
handler.admin = true;
handler.botAdmin = true;

export default handler;