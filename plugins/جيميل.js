// كود مولد البريد المؤقت (Temp Mail)
// متوافق مع مكتبة meowsab
// الحقوق والتطوير: Ahmed Abdelbaset

import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1'

// تخزين الجلسات للمستخدمين في الذاكرة
const sessions = new Map()

async function generateEmail() {
    try {
        const response = await axios.get(`${API_BASE}/tools/email-generator?action=generate`, {
            timeout: 30000
        })
        if (!response.data?.success) throw new Error(response.data?.error || 'فشل توليد البريد')
        return response.data.response
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

async function readMessage(email, messageId, session) {
    try {
        const params = new URLSearchParams()
        params.append('action', 'read')
        params.append('email', email)
        params.append('messageId', messageId)
        params.append('session', session)

        const response = await axios.get(`${API_BASE}/tools/email-generator?${params.toString()}`, {
            timeout: 30000
        })
        if (!response.data?.success) throw new Error(response.data?.error || 'فشل قراءة الرسالة')
        return response.data
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

async function refreshMessages(email, session) {
    try {
        const params = new URLSearchParams()
        params.append('action', 'refresh')
        params.append('email', email)
        params.append('session', session)

        const response = await axios.get(`${API_BASE}/tools/email-generator?${params.toString()}`, {
            timeout: 30000
        })
        if (!response.data?.success) throw new Error(response.data?.error || 'فشل تحديث الرسائل')
        return response.data
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

const handler = async (m, { conn, text, command }) => {
    const userId = m.sender

    // 1. أمر توليد البريد
    if (command === 'توليد-بريد' || command === 'gen-email' || command === 'بريد') {
        if (m.react) await m.react('⏳')

        try {
            const result = await generateEmail()

            let message = '*❍━━━══━━❪🕸❫━━══━━━❍*\n'
            message += '📧 *تم توليد البريد الإلكتروني المؤقت*\n'
            message += '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n'
            message += `📫 *البريد:* \`${result.email}\`\n`
            message += `📊 *عدد الرسائل:* ${result.messages?.length || 0}\n\n`

            if (result.messages && result.messages.length > 0) {
                message += '📨 *الرسائل الواردة:*\n'
                result.messages.forEach((msg, i) => {
                    message += `\n${i + 1}. *من:* ${msg.from || 'غير معروف'}\n`
                    message += `   *الموضوع:* ${msg.subject || 'بدون موضوع'}\n`
                    message += `   *الوقت:* ${msg.time || 'غير معروف'}\n`
                    message += `   *المعرف:* \`${msg.messageID || 'N/A'}\`\n`
                })
            } else {
                message += '📭 *لا توجد رسائل حتى الآن*\n'
                message += '💡 استخدم `.تحديث-بريد` للتحقق من الرسائل الجديدة.'
            }

            message += '\n\n> 🌸 𝑨𝒍𝒚𝒂 𝑩𝑶𝑻 🌸'

            // حفظ الجلسة
            sessions.set(userId, {
                email: result.email,
                session: encodeURIComponent(JSON.stringify(result.session)),
                messages: result.messages || []
            })

            await conn.sendMessage(m.chat, { text: message }, { quoted: m })
            if (m.react) await m.react('✅')

        } catch (error) {
            if (m.react) await m.react('❌')
            return m.reply(`*❌ | خطأ:* ${error.message}`)
        }
        return
    }

    // 2. أمر قراءة رسالة معينة
    if (command === 'قراءة-بريد' || command === 'read-email') {
        if (!text) {
            return m.reply(
                '*❍━━━══━━❪🕸❫━━══━━━❍*\n' +
                '📨 *قراءة رسالة بريدية*\n' +
                '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n' +
                '📌 *الاستخدام:*\n' +
                '• `.قراءة-بريد <معرف الرسالة>`\n\n' +
                '📌 *مثال:*\n' +
                '• `.قراءة-بريد ADSVPN`'
            )
        }

        const sessionData = sessions.get(userId)
        if (!sessionData) {
            return m.reply('*❌ | لا توجد جلسة بريد نشطة*\nيرجى توليد بريد أولاً باستخدام: `.توليد-بريد`')
        }

        if (m.react) await m.react('⏳')

        try {
            const messageId = text.trim()
            const result = await readMessage(
                sessionData.email,
                messageId,
                sessionData.session
            )

            if (result?.message) {
                let msg = '*❍━━━══━━❪🕸❫━━══━━━❍*\n'
                msg += '📨 *محتوى الرسالة البريدية*\n'
                msg += '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n'
                msg += `📫 *البريد:* ${sessionData.email}\n\n`
                msg += `📝 *المحتوى:*\n${result.message}\n\n`
                msg += '> 🌸 𝑨𝒍𝒚𝒂 𝑩𝑶𝑻 🌸'

                await conn.sendMessage(m.chat, { text: msg }, { quoted: m })
                if (m.react) await m.react('✅')
            } else {
                throw new Error('لم يتم العثور على محتوى الرسالة')
            }

        } catch (error) {
            if (m.react) await m.react('❌')
            return m.reply(`*❌ | خطأ:* ${error.message}`)
        }
        return
    }

    // 3. أمر تحديث الصندوق
    if (command === 'تحديث-بريد' || command === 'refresh-email') {
        const sessionData = sessions.get(userId)
        if (!sessionData) {
            return m.reply('*❌ | لا توجد جلسة بريد نشطة*\nيرجى توليد بريد أولاً باستخدام: `.توليد-بريد`')
        }

        if (m.react) await m.react('⏳')

        try {
            const result = await refreshMessages(
                sessionData.email,
                sessionData.session
            )

            if (result?.messages) {
                sessionData.messages = result.messages
                sessions.set(userId, sessionData)

                let msg = '*❍━━━══━━❪🕸❫━━══━━━❍*\n'
                msg += '📨 *تحديث صندوق الرسائل*\n'
                msg += '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n'
                msg += `📫 *البريد:* ${sessionData.email}\n`
                msg += `📊 *عدد الرسائل:* ${result.messages.length}\n`

                if (result.messages.length > 0) {
                    msg += '\n📨 *الرسائل الواردة:*\n'
                    result.messages.forEach((msgItem, i) => {
                        msg += `\n${i + 1}. *من:* ${msgItem.from || 'غير معروف'}\n`
                        msg += `   *الموضوع:* ${msgItem.subject || 'بدون موضوع'}\n`
                        msg += `   *الوقت:* ${msgItem.time || 'غير معروف'}\n`
                        msg += `   *المعرف:* \`${msgItem.messageID || 'N/A'}\`\n`
                    })
                } else {
                    msg += '\n📭 *لا توجد رسائل جديدة*'
                }

                msg += '\n\n> 🌸 𝑨𝒍𝒚𝒂 𝑩𝑶𝑻 🌸'

                await conn.sendMessage(m.chat, { text: msg }, { quoted: m })
                if (m.react) await m.react('✅')
            } else {
                throw new Error('فشل تحديث الرسائل')
            }

        } catch (error) {
            if (m.react) await m.react('❌')
            return m.reply(`*❌ | خطأ:* ${error.message}`)
        }
        return
    }

    // 4. أمر المساعدة
    if (command === 'بريد-مساعدة' || command === 'email-help') {
        return m.reply(
            '*❍━━━══━━❪🕸❫━━══━━━❍*\n' +
            '📧 *دليل استخدام البريد المؤقت*\n' +
            '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n' +
            '📌 *الأوامر المتاحة:*\n' +
            '• `.توليد-بريد` - إنشاء بريد إلكتروني مؤقت جديد\n' +
            '• `.تحديث-بريد` - فحص الرسائل الجديدة الواردة\n' +
            '• `.قراءة-بريد <معرف>` - قراءة رسالة محددة\n' +
            '• `.بريد-مساعدة` - عرض قائمة التعليمات\n\n' +
            '💡 *طريقة الاستخدام:*\n' +
            '1. اكتب `.توليد-بريد` للحصول على ايميل.\n' +
            '2. استخدم البريد في المواقع، ثم اكتب `.تحديث-بريد` لرؤية الأكواد والرسائل.\n' +
            '3. اقرأ الرسالة عبر نسخ المعرف وكتابة `.قراءة-بريد <المعرف>`.\n\n' +
            '> 🌸 𝑨𝒍𝒚𝒂 𝑩𝑶𝑻 🌸'
        )
    }
}

handler.command = ['توليد-بريد', 'gen-email', 'بريد', 'قراءة-بريد', 'read-email', 'تحديث-بريد', 'refresh-email', 'بريد-مساعدة', 'email-help']
handler.help = ['توليد-بريد', 'قراءة-بريد <معرف>', 'تحديث-بريد', 'بريد-مساعدة']
handler.tags = ['tools']

export default handler