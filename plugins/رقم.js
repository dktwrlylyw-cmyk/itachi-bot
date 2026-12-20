import axios from 'axios';

const API_BASE = 'https://engez.a7a.online/api/v1';

async function checkNumber(number) {
    try {
        const params = new URLSearchParams();
        params.append('num', number);

        const response = await axios.get(`${API_BASE}/tools/checknum?${params.toString()}`, {
            timeout: 30000
        });

        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل التحقق من الرقم');
        }

        return response.data.response;
    } catch (error) {
        throw new Error(error.response?.data?.error || error.message || 'فشل الاتصال بخادم التحقق');
    }
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
    const jid = m.chat || m.jid || m.key?.remoteJid;

    const reply = (txt) => {
        if (typeof m.reply === 'function') return m.reply(txt);
        return conn.sendMessage(jid, { text: txt }, { quoted: m });
    };

    if (!text) {
        return reply(
            '📱 *التحقق من رقم واتساب*\n\n' +
            '📌 *الاستخدام:*\n' +
            `• \`${usedPrefix || '.'}${command} 201222784295\`\n` +
            `• \`${usedPrefix || '.'}${command} 01222784295\`\n\n` +
            '📌 *مثال:*\n' +
            `\`${usedPrefix || '.'}${command} 201234567890\``
        );
    }

    // تنظيف الرقم من أي رموز أو أحرف
    const cleanNumber = text.replace(/[^0-9]/g, '');

    if (!cleanNumber || cleanNumber.length < 10) {
        return reply('❌ *رقم غير صحيح*\nيرجى إدخال رقم صحيح مكون من 10 أرقام على الأقل مع كود الدولة.');
    }

    if (typeof m.react === 'function') await m.react('⏳');

    try {
        const result = await checkNumber(cleanNumber);

        let message = '📱 *نتيجة التحقق من الرقم*\n\n';
        message += `📞 *الرقم:* ${result.e164 || result.phone || cleanNumber}\n`;
        message += `🌍 *الدولة:* ${result.country || 'غير معروف'}\n`;
        message += `🗣️ *اللغة:* ${result.language || 'غير معروف'}\n`;
        message += `📊 *الحالة:* ${result.status === 'registered' ? '🟢 مسجل على واتساب' : '🔴 غير مسجل على واتساب'}\n`;

        if (result.message) {
            message += `\n📝 *ملاحظة:*\n${result.message}`;
        }

        if (result.raw?.summary?.fallback_methods) {
            const methods = result.raw.summary.fallback_methods;
            message += `\n\n🔐 *طرق التحقق المتاحة:*\n`;
            methods.forEach(method => {
                const methodNames = {
                    'passkey': '🔑 مفتاح مرور',
                    'wa_old': '📱 واتساب قديم',
                    'email_otp': '📧 كود البريد الإلكتروني',
                    'flash': '⚡ فلاش',
                    'sms': '📨 رسالة نصية',
                    'voice': '🎤 مكالمة صوتية'
                };
                message += `• ${methodNames[method] || method}\n`;
            });
        }

        await reply(message);
        if (typeof m.react === 'function') await m.react('✅');

    } catch (error) {
        if (typeof m.react === 'function') await m.react('❌');
        return reply(`❌ *خطأ:* ${error.message}`);
    }
};

handler.usage = ["رقم <الرقم>"];
handler.category = "tools";
handler.command = ["رقم", "checknum", "تحقق-رقم"];

export default handler;