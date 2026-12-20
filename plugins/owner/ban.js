const collectIds = async (id, m) => {
    const ids = [];
    if (!id || typeof id !== 'string') return ids;
    ids.push(id);
    try {
        if (typeof m.lid2jid === 'function') {
            const r = m.lid2jid(id);
            const v = (r && typeof r.then === 'function') ? await r : r;
            if (v && typeof v === 'string' && v !== id) ids.push(v);
        }
    } catch (e) {}
    return ids;
};

const getTarget = (m, text) =>
    m.mentionedJid?.[0] ||
    m.quoted?.sender ||
    m.quoted?.participant ||
    m.msg?.contextInfo?.participant ||
    m.quoted?.key?.participant ||
    (text?.includes('@') ? text.replace(/[@\s+]/g, '').replace(/\D/g, '') + '@s.whatsapp.net' : null);

const getBanned = () => (Array.isArray(global.db.banned) ? global.db.banned : []);

const sameUser = (a, b) => {
    if (!a || !b) return false;
    if (a === b) return true;
    return String(a).split('@')[0] === String(b).split('@')[0];
};

const isInList = (list, ids) => list.some(b => ids.some(id => sameUser(b, id)));

const ff = async (m, { conn, text, command }) => {
    const target = getTarget(m, text);

    if (!target) {
        return m.reply(`*\~ 💙 منشن شخص أو رد على رسالته مثل /\( {command} @ \){m.sender.split('@')[0]} ❤️ \~*`);
    }

    const ids = await collectIds(target, m);
    const banned = getBanned();
    const isUnban = command === "فك_حظر" || command === "الغاء_الحظر";

    if (isUnban) {
        if (!isInList(banned, ids)) {
            return m.reply(`*❌ \~هذا المستخدم ليس محظوراً*`);
        }
        global.db.banned = banned.filter(b => !ids.some(id => sameUser(b, id)));

        const phone = ids.find(id => id.includes('@s.whatsapp.net'));
        if (phone && global.db.users[phone]) delete global.db.users[phone].banned;

        await conn.sendMessage(m.chat, {
            text: `*✅ \~تم فك حظر @${target.split('@')[0]}*\n> *_دلوقت يقدر يكلم البوت عادي_*`,
            mentions: [target]
        });
        return;
    }

    if (isInList(banned, ids)) {
        return m.reply(`*❌ \~هذا المستخدم محظور بالفعل*`);
    }

    const next = [...banned];
    for (const id of ids) {
        if (!next.some(b => sameUser(b, id))) next.push(id);
    }
    global.db.banned = next;

    const phone = ids.find(id => id.includes('@s.whatsapp.net') && !id.includes('@lid'));
    if (phone) {
        const user = global.db.users[phone];
        if (user) user.banned = true;
    }

    await conn.sendMessage(m.chat, {
        text: `*✅ \~تم حظر @${target.split('@')[0]}*\n> *_مش هيعرف يكلم البوت تاني_*`,
        mentions: [target]
    });
};

ff.before = async (m) => {
    if (m.isOwner) return;
    const banned = getBanned();
    if (!banned.length) return;

    const ids = await collectIds(m.sender, m);
    if (isInList(banned, ids)) return true;
};

ff.usage = ["حظر", "فك_حظر"];
ff.category = "owner";
ff.command = ["حظر", "فك_حظر", "الغاء_الحظر"];
ff.owner = true;

export default ff;