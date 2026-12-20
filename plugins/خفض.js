const handler = async (m, { conn, text, bot, isAdmin, isBotAdmin }) => {
    if (!m.isGroup) return m.reply("❌ هذا الأمر يعمل في المجموعات فقط.");
    if (!isAdmin) return m.reply("❌ هذا الأمر للأدمن فقط.");
    if (!isBotAdmin) return m.reply("❌ يجب أن يكون البوت أدمن.");

    const isOwner = (jid) => {
        return bot?.config?.owners?.some(owner =>
            owner.jid === jid || owner.lid === jid
        );
    };

    let user =
        m.quoted?.sender ||
        m.mentionedJid?.[0] ||
        (text ? text.replace(/\D/g, "") + "@s.whatsapp.net" : null);

    if (!user) {
        return m.reply("❌ اعمل ريبلاي، أو منشن، أو اكتب الرقم.");
    }

    if (isOwner(user)) {
        return m.reply("🛡️ لا يمكن خفض رتبة المطور.");
    }

    try {
        await m.react("📉");

        await conn.groupParticipantsUpdate(
            m.chat,
            [user],
            "demote"
        );

        await m.reply("📉 تم خفض العضو من الإشراف بنجاح.");
    } catch (e) {
        console.error(e);
        m.reply("❌ فشل في خفض رتبة العضو.");
    }
};

handler.help = ["خفض"];
handler.tags = ["admin"];
handler.command = ["خفض"];
handler.admin = true;
handler.botAdmin = true;

export default handler;