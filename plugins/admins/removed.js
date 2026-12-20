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
        return m.reply("🛡️ لا يمكن طرد مطور البوت.");
    }

    if (user === conn.user.id) {
        return m.reply("🤖 لا أستطيع طرد نفسي.");
    }

    try {
        await m.react("💣");

        await conn.groupParticipantsUpdate(
            m.chat,
            [user],
            "remove"
        );

        await m.reply("✅ تم طرد العضو بنجاح.");
    } catch (e) {
        console.error(e);
        m.reply("❌ فشل في طرد العضو.");
    }
};

handler.help = ["طير"];
handler.tags = ["admin"];
handler.command = ["طير"];
handler.admin = true;
handler.botAdmin = true;

export default handler;