// كود بحث عن كلمات الأغاني متوافق مع meowsab
// الحقوق والترتيب: Ahmed Abdelbaset

import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1'

async function searchLyrics(query) {
    try {
        const params = new URLSearchParams()
        params.append('query', query)

        const response = await axios.get(`${API_BASE}/tools/lyrics?${params.toString()}`, {
            timeout: 30000
        })

        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل البحث عن كلمات الأغنية')
        }

        return response.data.response
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

const handler = async (m, { conn, text }) => {
    // التأكد من إدخال اسم الأغنية
    if (!text) {
        return m.reply(
            '🎵 *البحث عن كلمات الأغاني*\n' +
            '───────────────────\n' +
            '📌 *الاستخدام:*\n' +
            '• `.كلمات <اسم الأغنية>`\n\n' +
            '📌 *مثال:*\n' +
            '• `.كلمات 505`'
        )
    }

    // تفاعل انتهاء/بدء البحث
    if (m.react) await m.react('⏳')

    try {
        const result = await searchLyrics(text)

        if (!result?.lyrics) {
            throw new Error('لم يتم العثور على كلمات لهذه الأغنية')
        }

        let msg = `🎵 *${result.title || 'بدون عنوان'}*\n`
        if (result.artist) msg += `🎤 *الفنان:* ${result.artist}\n`
        msg += `───────────────────\n\n`
        msg += `📝 *كلمات الأغنية:*\n\n${result.lyrics}`

        // تقسيم الرسائل الطويلة إذا تجاوزت الحد المسموح
        if (msg.length > 3800) {
            const parts = []
            let current = ''
            const lines = msg.split('\n')

            for (const line of lines) {
                if (current.length + line.length > 3500) {
                    parts.push(current)
                    current = ''
                }
                current += line + '\n'
            }
            if (current) parts.push(current)

            for (const part of parts) {
                await conn.sendMessage(m.chat, { text: part }, { quoted: m })
            }
        } else {
            await conn.sendMessage(m.chat, { text: msg }, { quoted: m })
        }

        if (m.react) await m.react('✅')

    } catch (error) {
        if (m.react) await m.react('❌')
        return m.reply(`❌ *خطأ:* ${error.message}`)
    }
}

handler.command = ['كلمات', 'lyrics', 'اغنية']
handler.help = ['كلمات <اسم الأغنية>']
handler.tags = ['tools']

export default handler