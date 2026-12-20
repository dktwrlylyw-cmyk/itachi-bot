export default {
    name: "طرد-الكل",
    command: ["طرد-الكل", "kickall"],
    category: "إدارة",
    description: "طرد جميع الأعضاء العاديين من المجموعة (لمالك المجموعة فقط)",

    async execute(m, { conn, isGroup, groupMetadata }) {
        try {
            // التأكد أن الأمر داخل مجموعة
            if (!isGroup) {
                return m.reply("❌ هذا الأمر يعمل داخل المجموعات فقط.");
            }

            const participants = groupMetadata.participants || [];

            // معرف البوت
            const botJid = conn.user.id.split(":")[0] + "@s.whatsapp.net";

            // التحقق أن البوت أدمن
            const bot = participants.find(p => p.id === botJid);
            if (!bot || !bot.admin) {
                return m.reply("❌ يجب ترقية البوت إلى مشرف أولاً.");
            }

            // مالك المجموعة
            const owner = groupMetadata.owner;
            if (!owner) {
                return m.reply("❌ تعذر معرفة مالك المجموعة.");
            }

            // السماح لمالك المجموعة فقط
            if (m.sender !== owner) {
                return m.reply("❌ هذا الأمر مخصص لمالك المجموعة فقط.");
            }

            // المطورين من إعدادات MeowSub
            const developers = (conn.config?.owners || []).map(owner => owner.jid);

            // فلترة الأعضاء
            const membersToKick = participants.filter(p =>
                p.id !== owner &&
                p.id !== botJid &&
                !p.admin &&
                !developers.includes(p.id)
            );

            if (membersToKick.length === 0) {
                return m.reply("⚠️ لا يوجد أعضاء عاديون يمكن طردهم.");
            }

            await m.reply(`⏳ جاري طرد ${membersToKick.length} عضو...`);

            let success = 0;
            let failed = 0;

            for (const member of membersToKick) {
                try {
                    // حماية إضافية للمطورين
                    if (developers.includes(member.id)) continue;

                    await conn.groupParticipantsUpdate(
                        m.chat,
                        [member.id],
                        "remove"
                    );

                    success++;

                    // تأخير بسيط لتجنب Rate Limit
                    await new Promise(resolve => setTimeout(resolve, 500));

                } catch (err) {
                    failed++;
                    console.error(`فشل طرد ${member.id}:`, err);
                }
            }

            await conn.sendMessage(
                m.chat,
                {
                    text:
`✅ تمت العملية بنجاح.

👥 تم طرد: ${success}
❌ فشل: ${failed}

🛡️ لم يتم طرد أي مشرف أو مطور أو مالك للمجموعة.`
                },
                { quoted: m }
            );

        } catch (err) {
            console.error(err);
            m.reply("❌ حدث خطأ أثناء تنفيذ الأمر.");
        }
    }
};