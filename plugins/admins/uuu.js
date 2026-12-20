async function handler(m, { conn, command, args }) {
const chatId = m.chat;
const subCmd = args[0]?.toLowerCase();

const menu = `╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸〕━━━╮

┃
┃ 🌷 ➊ ⌯ .تفعيل ايقاف_الترحيب
┃ ❯ > إيقاف رسائل الترحيب
┃
┃ 🌸 ➋ ⌯ .تفعيل تشغيل_الترحيب
┃ ❯ > تشغيل رسائل الترحيب
┃
┃ 👑 ➌ ⌯ .تفعيل تشغيل_الادمن
┃ ❯ > البوت للمشرفين فقط
┃
┃ 💫 ➍ ⌯ .تفعيل ايقاف_الادمن
┃ ❯ > البوت للجميع
┃
┃ 🛠️ ➎ ⌯ .تفعيل مطور_فقط
┃ ❯ > المطورين فقط
┃
┃ 🌍 ➏ ⌯ .تفعيل مطور_عام
┃ ❯ > السماح للجميع
┃
┃ 🔗 ➐ ⌯ .تفعيل تشغيل_مضاد_الروابط
┃ ❯ > حذف جميع الروابط
┃
┃ 🕊️ ➑ ⌯ .تفعيل ايقاف_مضاد_الروابط
┃ ❯ > السماح بالروابط
┃
┃ 🤬 ➒ ⌯ .تفعيل تشغيل_مضاد_الشتائم
┃ ❯ > حظر وحذف من يسب
┃
┃ 🕊️ ➓ ⌯ .تفعيل ايقاف_مضاد_الشتائم
┃ ❯ > إيقاف فلتر الشتائم
┃
┃ 📇 ⓫ ⌯ .تفعيل تشغيل_مضاد_الجهات
┃ ❯ > حذف جهات الاتصال المرسلة
┃
┃ 📇 ⓬ ⌯ .تفعيل ايقاف_مضاد_الجهات
┃ ❯ > السماح بجهات الاتصال
┃
┃ 🔒 ⓯ ⌯ .تفعيل ايقاف_خاص
┃ ❯ > الخاص للمطورين فقط
┃
┃ 💌 ⓰ ⌯ .تفعيل تشغيل_خاص
┃ ❯ > الخاص متاح للجميع
┃
╰━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━╯`;

if (!subCmd) {  
    await conn.sendButton(m.chat, {  
        imageUrl: "https://files.catbox.moe/w8pyq2.jpg",  
        bodyText: menu,  
        footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",  
        buttons: [  
            { name: "quick_reply", params: { display_text: "🪐 ايقاف التنصيب (البوتات الفرعي)", id: ".تفعيل ايقاف_الفرعي" } },  
            { name: "quick_reply", params: { display_text: "🚀 تشغيل التنصيب", id: ".تفعيل تشغيل_الفرعي" } },  
            { name: "quick_reply", params: { display_text: "🔇 ايقاف الترحيب", id: ".تفعيل ايقاف_الترحيب" } },  
            { name: "quick_reply", params: { display_text: "🔊 تشغيل الترحيب", id: ".تفعيل تشغيل_الترحيب" } },  
            { name: "quick_reply", params: { display_text: "👑 تشغيل الادمن", id: ".تفعيل تشغيل_الادمن" } },  
            { name: "quick_reply", params: { display_text: "👥 ايقاف الادمن", id: ".تفعيل ايقاف_الادمن" } },  
            { name: "quick_reply", params: { display_text: "⭐ مطور فقط", id: ".تفعيل مطور_فقط" } },  
            { name: "quick_reply", params: { display_text: "🌍 مطور عام", id: ".تفعيل مطور_عام" } },  
            { name: "quick_reply", params: { display_text: "🚫 تشغيل مضاد الروابط", id: ".تفعيل تشغيل_مضاد_الروابط" } },  
            { name: "quick_reply", params: { display_text: "✅ ايقاف مضاد الروابط", id: ".تفعيل ايقاف_مضاد_الروابط" } },  
            { name: "quick_reply", params: { display_text: "🤬 تشغيل مضاد الشتائم", id: ".تفعيل تشغيل_مضاد_الشتائم" } },  
            { name: "quick_reply", params: { display_text: "🕊️ ايقاف مضاد الشتائم", id: ".تفعيل ايقاف_مضاد_الشتائم" } },  
            { name: "quick_reply", params: { display_text: "📇 تشغيل مضاد الجهات", id: ".تفعيل تشغيل_مضاد_الجهات" } },  
            { name: "quick_reply", params: { display_text: "✅ ايقاف مضاد الجهات", id: ".تفعيل ايقاف_مضاد_الجهات" } },  
            { name: "quick_reply", params: { display_text: "🌟 تشغيل خاص لـ المطورين فقط", id: ".تفعيل ايقاف_خاص" } },  
            { name: "quick_reply", params: { display_text: "💔 ايقاف التشغيل خاص لـ المطورين فقط", id: ".تفعيل تشغيل_خاص" } }  
        ],  
        mentions: [m.sender],  
        newsletter: {  
            name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',  
            jid: '120363429927228603@newsletter'  
        },  
        interactiveConfig: {  
            buttons_limits: 1,  
            list_title: "Available Options",  
            button_title: "Click Here",  
            canonical_url: "https://example.com"  
        }  
    }, m);  
    return;  
}  

let result;    

switch (subCmd) {    
    case 'ايقاف_الفرعي':    
        if (!m.isOwner) {    
            result = '*❌ الأمر ده بس لـ المطور*';    
            break;    
        }    
        global.db.noSub = true;    
        result = '*✅ تم ايقاف تنصيب البوتات الفرعيه*\n> ماحدش هيعرف يستخدم امر تنصيب تاني';    
        break;    
            
    case 'تشغيل_الفرعي':    
        if (!m.isOwner) {    
            result = '*❌ الأمر ده بس لـ المطور*';    
            break;    
        }    
        global.db.noSub = false;    
        result = '*✅ تم تشغيل تنصيب البوتات الفرعيه*\n> دلوقتي الكل يقدر يستخدم البوتات الفرعيه';    
        break;    

    case 'ايقاف_الترحيب':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].noWelcome = true;    
        result = '*✅ تم تفعيل وضع عدم الترحيب*\n> البوت هيبطل يرحب بالاعضاء';    
        break;    
            
    case 'تشغيل_الترحيب':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].noWelcome = false;    
        result = '*✅ تم تفعيل وضع الترحيب*\n> البوت يرحب بالاعضاء';    
        break;    
            
    case 'تشغيل_الادمن':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].adminOnly = true;    
        result = '*✅ تم تفعيل وضع الادمن*\n> البوت سيتفاعل مع المشرفين فقط';    
        break;    
            
    case 'ايقاف_الادمن':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].adminOnly = false;    
        result = '*✅ تم فك وضع الادمن*\n> البوت سيتفاعل مع جميع الأعضاء';    
        break;    
            
    case 'مطور_فقط':    
        if (!m.isOwner) {    
            result = '*❌ هذا الأمر للمطور فقط*';    
            break;    
        }    
        global.db.ownerOnly = true;    
        result = '*✅ تم تفعيل وضع المطور فقط*\n> البوت سيتفاعل مع المطورين فقط';    
        break;    
            
    case 'مطور_عام':    
        if (!m.isOwner) {    
            result = '*❌ هذا الأمر للمطور فقط*';    
            break;    
        }    
        global.db.ownerOnly = false;    
        result = '*✅ تم تفعيل وضع المطور العام*\n> البوت سيتفاعل مع الجميع';    
        break;    
            
    case 'تشغيل_مضاد_الروابط':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].antiLink = true;    
        result = '*✅ تم تفعيل مضاد الروابط*\n> البوت هيحذف أي رابط';    
        break;    
            
    case 'ايقاف_مضاد_الروابط':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].antiLink = false;    
        result = '*✅ تم ايقاف مضاد الروابط*\n> البوت مايحذفش الروابط';    
        break;    

    // --- إضافة مضاد الشتائم هنا ---  
    case 'تشغيل_مضاد_الشتائم':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].antiBad = true;    
        result = '*✅ تم تفعيل مضاد الشتائم*\n> سيتم حذف الألفاظ النابية وطرد المرسل';    
        break;    

    case 'ايقاف_مضاد_الشتائم':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].antiBad = false;    
        result = '*✅ تم إيقاف مضاد الشتائم*\n> البوت لن يتأثر بالألفاظ النابية';    
        break;    

    case 'تشغيل_مضاد_الجهات':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].antiContact = true;    
        result = '*✅ تم تفعيل مضاد جهات الاتصال*\n> البوت هيحذف أي جهة اتصال يتم إرسالها في المجموعة';    
        break;    

    case 'ايقاف_مضاد_الجهات':    
        if (!m.isOwner && !m.isAdmin) {    
            result = '*❌ هذا الأمر للمشرفين فقط*';    
            break;    
        }    
        global.db.groups[chatId].antiContact = false;    
        result = '*✅ تم إيقاف مضاد جهات الاتصال*\n> البوت مايحذفش جهات الاتصال';    
        break;    

    case 'ايقاف_خاص':    
        if (!m.isOwner) {    
            result = '*❌ هذا الأمر للمطورين فقط*';    
            break;    
        }    
        global.db.dev = true;    
        result = '*✅ تم ايقاف الخاص للمستخدمين*\n> فقط المطورين يقدروا يستحدموه خاص';    
        break;    
          
    case 'تشغيل_خاص':    
        if (!m.isOwner) {    
            result = '*❌ هذا الأمر للمطورين فقط*';    
            break;    
        }    
        global.db.dev = false;    
        result = '*✅ تم تشغيل البوت خاص ل الكل*\n> كله دلوقت يقدر يستخدم البوت خاص';    
        break;    
          
    default:    
        return m.reply(menu);    
}    

if (result) {    
    m.reply(result);    
}

};

handler.usage = ['تفعيل'];
handler.category = 'admin';
handler.command = ['تفعيل'];

export default handler;
