// كود الإبلاغ الجماعي عن الأرقام من البوت الرئيسي وجميع البوتات الفرعية (Sub-Bots)
// متوافق مع مكتبة meowsab
// الحقوق والتطوير: Ahmed Abdelbaset

const handler = async (m, { conn, text }) => {
    if (!text) {
        return m.reply(
            '*❍━━━══━━❪🕸❫━━══━━━❍*\n' +
            '🚨 *نظام الإبلاغ الجماعي*\n' +
            '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n' +
            '📌 *الاستخدام:*\n' +
            '• `.ابلاغ <رقم>` - الإبلاغ عن رقم من الرئيسي وجميع البوتات الفرعية\n\n' +
            '📌 *مثال:*\n' +
            '• `.ابلاغ 201234567890`\n\n' +
            '> 🌸 𝑨𝒍𝒚𝒂 𝑩𝑶𝑻 🌸'
        )
    }

    const phone = text.replace(/[^0-9]/g, '')
    if (phone.length < 10) {
        return m.reply('*❌ | رقم غير صحيح*\nيرجى إدخال رقم هاتف صحيح مع الكود الدولي.')
    }

    const jid = `${phone}@s.whatsapp.net`
    if (m.react) await m.react('⏳')

    await conn.sendMessage(m.chat, { 
        text: `🚨 *جاري الإبلاغ عن الرقم:* \`${phone}\` *من جميع البوتات...*` 
    }, { quoted: m })

    try {
        let results = []
        let success = 0
        let failed = 0

        // 1. الإبلاغ من البوت الرئيسي
        try {
            const mainResult = await conn.query({
                tag: 'iq',
                attrs: {
                    id: conn.generateMessageTag(),
                    type: 'set',
                    to: 's.whatsapp.net',
                    xmlns: 'spam'
                },
                content: [
                    {
                        tag: 'spam_list',
                        attrs: {
                            jid: jid,
                            spam_flow: 'account_info_report'
                        }
                    }
                ]
            })

            if (mainResult) {
                results.push({ bot: 'الرئيسي', success: true })
                success++
            } else {
                results.push({ bot: 'الرئيسي', success: false, error: 'فشل الإبلاغ' })
                failed++
            }
        } catch (error) {
            results.push({ bot: 'الرئيسي', success: false, error: error.message })
            failed++
        }

        // 2. الإبلاغ من البوتات الفرعية (Sub-Bots) إن وجدت
        if (Array.isArray(global.conns)) {
            let botCount = 0
            for (const bot of global.conns) {
                if (!bot || !bot.user) continue
                botCount++

                try {
                    const result = await bot.query({
                        tag: 'iq',
                        attrs: {
                            id: bot.generateMessageTag ? bot.generateMessageTag() : conn.generateMessageTag(),
                            type: 'set',
                            to: 's.whatsapp.net',
                            xmlns: 'spam'
                        },
                        content: [
                            {
                                tag: 'spam_list',
                                attrs: {
                                    jid: jid,
                                    spam_flow: 'account_info_report'
                                }
                            }
                        ]
                    })

                    const botId = bot.user?.id?.split(':')[0] || `فرعي ${botCount}`
                    if (result) {
                        results.push({ bot: botId, success: true })
                        success++
                    } else {
                        results.push({ bot: botId, success: false, error: 'فشل الإبلاغ' })
                        failed++
                    }
                } catch (error) {
                    const botId = bot.user?.id?.split(':')[0] || `فرعي ${botCount}`
                    results.push({ bot: botId, success: false, error: error.message })
                    failed++
                }
            }
        }

        // 3. بناء وتنسيق رسالة التقرير النهائى
        let msg = '*❍━━━══━━❪🕸❫━━══━━━❍*\n'
        msg += '🚨 *نتائج الإبلاغ الجماعي*\n'
        msg += '*❍━━━══━━❪🕸❫━━══━━━❍*\n\n'
        msg += `📞 *الرقم المُبلغ عنه:* \`${phone}\`\n`
        msg += `📊 *إجمالي البوتات:* ${results.length}\n`
        msg += `✅ *ناجحة:* ${success}\n`
        msg += `❌ *فاشلة:* ${failed}\n\n`
        msg += `📋 *التفاصيل:*\n`

        results.forEach((res, i) => {
            const status = res.success ? '✅' : '❌'
            msg += `${status} *البوت ${i + 1}:* ${res.bot}\n`
        })

        msg += '\n> 🌸 𝑨𝒍𝒚𝒂 𝑩𝑶𝑻 🌸'

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m })
        if (m.react) await m.react(success > 0 ? '✅' : '❌')

    } catch (error) {
        if (m.react) await m.react('❌')
        return m.reply(`*❌ | فشل الإبلاغ:* ${error.message}`)
    }
}

handler.command = ['ابلاغ', 'report']
handler.help = ['ابلاغ <رقم>']
handler.tags = ['tools']

export default handler