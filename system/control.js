import fs from "fs";
import path from "path";

const group = async (ctx, event, eventType) => {
    try {
        if (!event?.participants) return null;

        const participants = event.participants
            .filter(p => p?.phoneNumber)
            .map(p => p.phoneNumber);

        const author = event.author;
        let txt;

        const users = participants.length
            ? participants.map(p => '@' + p.split('@')[0]).join(' و ')
            : 'No users';

        const authorTag = author
            ? '@' + author.split('@')[0]
            : 'Unknown';

        const messages = {
            add: `~*⟅━━━━━━━━━❮ 🌸 ❯━━━━━━━━━⟆*~
〘 ⚠️ 〙← *رساله ترحيب*

\`انرت الجروب\` 🌸
> *انضم : ${users} •*
> *بواسطه : ${authorTag} •*
~*⟅━━━━━━━━━❮ 🕸 ❯━━━━━━━━━⟆*~`,

            remove: `~*⟅━━━━━━━━━❮ 🚫 ❯━━━━━━━━━⟆*~
〘 ⚠️ 〙← *تم طرد عضو*
> *تم طرد : ${users} •*
> *بواسطه : ${authorTag} •*
~*⟅━━━━━━━━━❮ 🕸 ❯━━━━━━━━━⟆*~`,

            promote: `~*⟅━━━━━━━━━❮ 👑 ❯━━━━━━━━━⟆*~
〘 ⚠️ 〙← *اعلان ترقيه*
> *تم ترقيه : ${users} •*
> *بواسطه : ${authorTag} •*
~*⟅━━━━━━━━━❮ 🕸 ❯━━━━━━━━━⟆*~`,

            demote: `~*⟅━━━━━━━━━❮ 🛡 ❯━━━━━━━━━⟆*~
〘 ⚠️ 〙← *اعلان تخفيض*
> *تم تخفيض : ${users} •*
> *بواسطه : ${authorTag} •*
~*⟅━━━━━━━━━❮ 🕸 ❯━━━━━━━━━⟆*~`
        };

        txt = messages[eventType];
        if (!txt) return null;

        if (global.db.groups[event.chat].noWelcome === true)
            return 9999;

        const img = ["remove", "add"].includes(eventType)
            ? (event.userUrl || "")
            : "https://i.postimg.cc/VkL6HpMS/Screenshot-20260925-225017.jpg";

        await ctx.sock.sendButton(event.chat, {
            imageUrl: img,
            bodyText: txt,
            footerText: "𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕",
            buttons: [],
            mentions: author
                ? [author, ...participants]
                : participants,
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            },
            interactiveConfig: {
                buttons_limits: 0
            }
        }, event);

    } catch (e) {
        console.error(e);
    }

    return null;
};

const access = async (msg, checkType, time) => {
    const conn = await msg.client();

    const quoted = {
        key: {
            participant: `${msg.sender.split('@')[0]}@s.whatsapp.net`,
            remoteJid: 'status@broadcast',
            fromMe: false,
        },
        message: {
            contactMessage: {
                displayName: `${msg.pushName}`,
                vcard:
`BEGIN:VCARD
VERSION:3.0
FN:${msg.pushName}
item1.TEL;waid=${msg.sender.split('@')[0]}:${msg.sender.split('@')[0]}
END:VCARD`,
            },
        },
        participant: '0@s.whatsapp.net',
    };

    const messages = {
        cooldown: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`انتظر ${time || '00000'} ثانيه وكمل الأمر\`⏳
> *منعا لاي اسبام 🚫*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        owner: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر ده للمطورين فقط\` 🔱
> *مفيش مطورين غير احمد يفقير*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        group: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر ده بيشتغل بس ف الجروبات\`
> *استخدمه في جروب بس*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        admin: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر ده للادمن فقط\` 🔰
> *إلزم حدودك يعضو 🫵🏼😂*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        private: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر ده في الخاص فقط\`
> *استخدمه خاص*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        botAdmin: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`لازم اكون ادمن عشان انفذ الامر\` 🍃
> *للاسف محتاج اشراف*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        noSub: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر ده فالبوت الاساسي فقط\` 🌸
> *عايز تعمل بوت اكتب .المطور و تواصل معي*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        disabled: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر دا تحت الصيانه\` ⚙️ 
> *الامر متوقف مؤقتا*
*❍━━━══━━❪🕸❫━━══━━━❍*`,

        error: `*❍━━━══━━❪🕸❫━━══━━━❍*
\`الأمر فيه اخطاء\` 🚫 
> *اكتب .المطور و تواصل معي بلغني*
*❍━━━══━━❪🕸❫━━══━━━❍*`
    };

    if (conn && messages[checkType]) {

        await conn.sendButton(msg.chat, {
            imageUrl: "https://i.postimg.cc/7LzHR7PG/Screenshot-20260923-144956.jpg",
            bodyText: messages[checkType],
            footerText: "𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕",
            buttons: [],
            mentions: [msg.sender],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            },
            interactiveConfig: {
                buttons_limits: 0
            }
        }, quoted);

        return false;
    }

    return null;
};

export { access, group };