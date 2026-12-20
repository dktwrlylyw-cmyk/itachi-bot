import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1'

// دالة التحميل من أي مصدر
async function downloadFromSource(source, url) {
    try {
        const params = new URLSearchParams()
        params.append('source', source)
        params.append('url', url)

        const response = await axios.get(`${API_BASE}/download/multi?${params.toString()}`, {
            timeout: 120000
        })

        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل التحميل')
        }

        return response.data.response
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

const handler = async (m, { conn, text, command, usedPrefix }) => {
    if (!text) {
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 📥 *تحميل الملفات من مصادر متعددة*
┃
┃ 📌 *الأوامر المتاحة:*
┃ • ${usedPrefix}ميديا <رابط> - تحميل من MediaFire
┃ • ${usedPrefix}درايف <رابط> - تحميل من Google Drive
┃ • ${usedPrefix}ميجا <رابط> - تحميل من Mega
┃
┃ 💡 *مثال:*
┃ > ${usedPrefix}ميديا https://www.mediafire.com/file/xxx
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }

    if (!text.match(/https?:\/\/\S+/)) {
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *رابط غير صحيح!*
┃ > يرجى إدخال رابط مباشر يتضمن http أو https
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    try {
        // تحديد المصدر حسب الأمر
        let source
        if (command === 'ميديا' || command === 'mediafire') {
            source = 'mediafire'
        } else if (command === 'درايف' || command === 'gdrive') {
            source = 'gdrive'
        } else if (command === 'ميجا' || command === 'mega') {
            source = 'mega'
        } else {
            throw new Error('مصدر غير معروف')
        }

        const result = await downloadFromSource(source, text)

        if (result?.downloadUrl) {
            const caption = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ✅ *تم التحميل بنجاح!*
┃ 📦 *المصدر:* ${result.source || source}
┃ 📁 *اسم الملف:* ${result.fileName || 'ملف'}
┃ 📂 *النوع:* ${result.mimeType || result.ext || 'غير معروف'}
┃ 📊 *الحجم:* ${result.fileSize || 'غير معروف'}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`

            await conn.sendMessage(m.chat, {
                document: { url: result.downloadUrl },
                mimetype: result.mimeType || 'application/octet-stream',
                fileName: result.fileName || `file.${result.ext || 'bin'}`,
                caption: caption
            }, { quoted: m })

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
        } else {
            throw new Error('لم يتم العثور على رابط التحميل')
        }

    } catch (error) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *حدث خطأ أثناء التحميل:*
┃ > ${error.message}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }
}

handler.usage = ['ميديا <رابط>', 'درايف <رابط>', 'ميجا <رابط>']
handler.category = "downloads"
handler.command = ['ميديا', 'mediafire', 'درايف', 'gdrive', 'ميجا', 'mega']

export default handler