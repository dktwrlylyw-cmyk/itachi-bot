export default async function before(m, { conn }) {

  try {

    if (!m.isGroup) return false;

    if (m.isOwner) return false;

    if (m.isAdmin) return false;

    const g = global.db?.groups?.[m.chat];

    if (g && g.antiLink === false) return false;

    const text = [

      m.text,

      m.body,

      m.message?.conversation,

      m.message?.extendedTextMessage?.text,

      m.message?.imageMessage?.caption,

      m.message?.videoMessage?.caption,

      m.msg?.text,

      m.msg?.caption

    ].filter(Boolean).join(' ');

    if (!text) return false;

    const linkRe = /(https?:\/\/\S+)|((www\.)\S+)|(chat\.whatsapp\.com\/\S+)|(wa\.me\/\S+)|(t\.me\/\S+)/i;

    if (!linkRe.test(text)) return false;

    try {

      await conn.sendMessage(m.chat, { delete: m.key });

    } catch (e) {

      await conn.sendMessage(m.chat, {

        text: '⚠️ ما قدرت أحذف الرابط. خلّي البوت *مشرف* بالمجموعة.'

      }).catch(() => {});

      return false;

    }

    await conn.sendMessage(m.chat, {

      text: '🚫 *تم حذف الرابط*\n\n@' + (m.sender || '').split('@')[0] + ' ممنوع نشر الروابط هنا\n\n> التزم بقوانين المجموعة',

      mentions: [m.sender]

    }).catch(() => {});

    return true;

  } catch (e) {

    console.error('anti-link:', e);

    return false;

  }

}

