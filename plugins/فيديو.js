// كود توليد فيديو بال ai 
// https://whatsapp.com/channel/0029Vb7Nq294Y9le1aAcTE0D
// تابعو القناة هننشر اكواد تانية "izana,uncel shawaza" 

import axios from 'axios'
import fs from 'fs/promises'
import path from 'path'

const API_BASE = 'https://engez.a7a.online/api/v1'

async function generateVideo(prompt, aiSound = false) {
    try {
        const params = new URLSearchParams()
        params.append('prompt', prompt)
        if (aiSound) params.append('aiSound', 'true')

        const response = await axios.get(`${API_BASE}/ai/video-gen?${params.toString()}`, {
            timeout: 300000
        })
        if (!response.data?.success) throw new Error(response.data?.error || 'فشل توليد الفيديو')
        return response.data.response
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

async function downloadVideo(url, filename) {
    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 300000
        })
        const buffer = Buffer.from(response.data)
        const filePath = path.join(process.cwd(), filename)
        await fs.writeFile(filePath, buffer)
        return filePath
    } catch (error) {
        throw new Error(`فشل تحميل الفيديو: ${error.message}`)
    }
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) {
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 🎬 *توليد فيديو بالذكاء الاصطناعي*
┃
┃ 📌 *طريقة الاستخدام:*
┃ • ${usedPrefix}${command} <وصف الفيديو>
┃ • ${usedPrefix}${command} -صوت <وصف الفيديو> (بدون صوت)
┃
┃ 💡 *أمثلة:*
┃ • ${usedPrefix}${command} قط يرقص في الفضاء
┃ • ${usedPrefix}${command} -صوت رجل يركض في الغابة
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })
    
    await m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 🎬 *جاري توليد الفيديو بالذكاء الاصطناعي...*
┃ > قد يستغرق الأمر بعض الوقت، يرجى الانتظار!
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
    )

    try {
        let prompt = text
        let aiSound = true

        // التحقق من تعطيل الصوت
        if (prompt.includes('-صوت') || prompt.includes('-noaudio')) {
            aiSound = false
            prompt = prompt.replace(/-صوت|-noaudio/g, '').trim()
        }

        const result = await generateVideo(prompt, aiSound)

        if (result?.url) {
            await conn.sendMessage(m.chat, { react: { text: '📥', key: m.key } })

            const filename = `ai_video_${Date.now()}.mp4`
            const filePath = await downloadVideo(result.url, filename)

            const buffer = await fs.readFile(filePath)
            
            const captionText = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ✅ *تم توليد الفيديو بنجاح!*
┃ 📝 *الوصف:* ${prompt}
┃ 🔊 *الصوت:* ${aiSound ? 'مفعل' : 'معطل'}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`

            await conn.sendMessage(m.chat, {
                video: buffer,
                caption: captionText,
                mimetype: 'video/mp4'
            }, { quoted: m })

            await fs.unlink(filePath).catch(() => {})
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
        } else {
            throw new Error('لم يتم العثور على رابط الفيديو')
        }

    } catch (error) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *حدث خطأ أثناء توليد الفيديو:*
┃ > ${error.message}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }
}

handler.command = ['فيديو-ذكاء', 'ai-video', 'فيديو-ai']
handler.help = ['فيديو-ذكاء <وصف>']
handler.tags = ['downloader']
handler.category = "downloads"

export default handler