export default async function before(m, { conn }) {
    if (!m.isGroup) return false;

    let msg = m.message || m.messages?.[0]?.message
    let type = Object.keys(msg || {})[0]

    if (type!== 'contactMessage' && type!== 'contactsArrayMessage') return false;

    try {
        let sender = m.key.participant || m.sender
        let chat = m.chat

        await conn.sendMessage(chat, { delete: m.key });
        await conn.groupSettingUpdate(chat, 'announcement');
        await conn.sendMessage(chat, { text: '𝑶𝑯𝑭𝑰𝑿 𝑰𝑻 𝑾𝑰𝑻𝑯 𝒀𝑶𝑼𝑹 𝑯𝑬𝑨𝑫 𝑻𝑯𝑬𝑵 𝑮𝑬𝑻 𝑶𝑼𝑻𝑨 𝑯𝑬𝑹𝑬' });
        await conn.groupParticipantsUpdate(chat, [sender], 'remove');
        await conn.groupSettingUpdate(chat, 'not_announcement');
        return true;
    } catch (e) {
        console.error('❌ NO-CONTACT ERROR:', e);
        return true;
    }
}