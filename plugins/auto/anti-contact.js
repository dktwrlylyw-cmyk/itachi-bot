export default async function before(m, { conn }) {

    const g = global.db?.groups[m.chat];

    // يعمل فقط في المجموعات وعند تفعيل المضاد

    if (!m.isGroup || !g?.antiContact) return false;

    // لا يؤثر على المطورين والمشرفين

    if (m.isOwner || m.isAdmin) return false;

    // التحقق من نوع الرسالة (جهة اتصال واحدة أو عدة جهات)

    const msg = m.message || {};

    const isContact =

        !!msg.contactMessage ||

        !!msg.contactsArrayMessage ||

        (msg.ephemeralMessage?.message?.contactMessage) ||

        (msg.ephemeralMessage?.message?.contactsArrayMessage) ||

        (msg.viewOnceMessage?.message?.contactMessage) ||

        (msg.viewOnceMessageV2?.message?.contactMessage);

    if (!isContact) return false;

    try {

        // حذف الرسالة

        await conn.sendMessage(m.chat, {

            delete: m.key

        });

        // إرسال تنبيه

        await conn.sendMessage(m.chat, {

            text: `🚫 *تم حذف جهة الاتصال*\n\n@${m.sender.split('@')[0]} ممنوع إرسال جهات الاتصال في هذه المجموعة\n\n> يرجى الالتزام بقوانين المجموعة`,

            mentions: [m.sender]

        });

        return true; // يمنع معالجة الرسالة أكثر

    } catch (e) {

        console.error('anti-contact error:', e);

        return false;

    }

}

