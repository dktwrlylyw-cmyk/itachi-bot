// id_group.js

const handler = async (m, { conn, text, args, command }) => {
    try {
        // التأكد من أن المستخدم أرسل الرابط
        if (!text) return await conn.sendMessage(m.chat, { text: "⚠️ يرجى إدخال رابط الجروب بعد الأمر.\nمثال:\n.id_group https://chat.whatsapp.com/L1Wv7Nu7679G77v2fH77aa" }, { quoted: m });

        // مستخرج (Regex) للحصول على كود الدعوة من الرابط
        const regex = /chat\.whatsapp\.com\/([A-Za-z0-9]{22})/;
        const match = text.match(regex);

        if (!match) return await conn.sendMessage(m.chat, { text: "❌ الرابط غير صحيح! تأكد من أنه رابط دعوة لمجموعة واتساب." }, { quoted: m });

        const inviteCode = match[1]; // كود الـ 22 حرف

        // جلب معلومات الجروب بدون الانضمام
        const groupInfo = await conn.groupGetInviteInfo(inviteCode);

        if (!groupInfo) return await conn.sendMessage(m.chat, { text: "❌ لم أتمكن من العثور على بيانات هذا الجروب، قد يكون الرابط منتهي الصلاحية." }, { quoted: m });

        // استخراج البيانات وتحويل تاريخ الإنشاء لصيغة مقروءة
        const name = groupInfo.subject;
        const id = groupInfo.id;
        const members = groupInfo.size || 'غير معروف';
        const owner = groupInfo.owner || 'غير متوفر';
        
        // تحويل الـ Timestamp الخاص بالتاريخ إلى تاريخ ووقت باللغة العربية
        const creationTime = groupInfo.creation; // بييجي بصيغة ثواني Unix
        const creationDate = creationTime 
            ? new Date(creationTime * 1000).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', dateStyle: 'long', timeStyle: 'short' }) 
            : 'غير معروف';

        // محاولة جلب صورة الجروب من الرابط (أحياناً لا تتوفر إذا كان البوت خارج الجروب، فنضع صورة افتراضية)
        let pp;
        try {
            pp = await conn.profilePictureUrl(id, 'image');
        } catch {
            pp = 'https://telegra.ph/file/24fa902ead26340f3df2c.png'; // الصورة الافتراضية من الكود الخاص بك
        }

        // تنسيق نص الرسالة
        let responseText = `⌬━━━❲ ❄️ 𝐆𝐑𝐎𝐔𝐏 𝐃𝐀𝐓𝐀 ❄️ ❳━━━⌬\n┃➤ 𝐍𝐀𝐌𝐄 : ${name}\n┃➤ 𝐎𝐖𝐍𝐄𝐑 : @${owner.split('@')[0]}\n┃➤ 𝐈𝐃 : ${id}\n┃➤ 𝐌𝐄𝐌𝐁𝐄𝐑𝐒 : ${members}\n┃➤ 𝐂𝐑𝐄𝐀𝐓𝐄𝐃 : ${creationDate}\n⌬━━━❲ ❄️ 𝐆𝐑𝐎𝐔𝐏 𝐃𝐀𝐓𝐀 ❄️ ❳━━━⌬`;

        // إرسال الرسالة التفاعلية مع زر النسخ والنيوزلتر والمنشن للمالك
        await conn.sendButton(m.chat, {
            imageUrl: pp,
            bodyText: responseText,
            footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
            buttons: [
                { 
                    // زر نسخ الـ ID بضغطة واحدة من الرابط
                    name: "cta_copy", 
                    params: { 
                        display_text: "نسخ ايدي الجروب 📋", 
                        copy_code: id 
                    } 
                }
            ],
            mentions: owner !== 'غير متوفر' ? [owner, m.sender] : [m.sender],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            },
            interactiveConfig: {
                buttons_limits: 1
            }
        }, m);
        
    } catch (error) {
        // التعامل مع الأخطاء الشائعة
        if (error.message.includes('not-authorized') || error.message.includes('410')) {
            await conn.sendMessage(m.chat, { text: "❌ فشل جلب البيانات! إما أن الرابط منتهي الصلاحية (Reset)، أو أن البوت تم طرده وحظره من هذا الجروب سابقاً." }, { quoted: m });
        } else {
            await conn.sendMessage(m.chat, { text: "❌ حدث خطأ غير متوقع: " + error.message }, { quoted: m });
        }
    }
};

// الخصائص الأساسية
handler.command = ["id_group", "idgroup", "جروب_ايدي"];
handler.usage = ["id_group"];
handler.category = "tools";

// الصلاحيات (مفتوح للكل عشان يشتغل في الخاص والجروبات بدون قيود)
handler.admin = false;      
handler.botAdmin = false;   
handler.owner = false;      
handler.group = false;      
handler.usePrefix = true; 

export default handler;