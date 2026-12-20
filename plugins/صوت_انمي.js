// كود اصوات مشاهير
// https://whatsapp.com/channel/0029Vb7Nq294Y9le1aAcTE0D
// تابعو القناة هننشر اكواد تانية "izana,uncel shawaza" 

import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1'

// قائمة الأصوات المتاحة
const VOICES = [
    'ميسي',
    'نيمار',
    'مبابي',
    'غوكو',
    'زونغلي',
    'ناهيدا',
    'نامي',
    'يوكي',
    'ايمينيم',
    'رابر',
    'سنوب',
    'دريك',
    'كانيه',
    'مورغان',
    'صموئيل',
    'ذاروك',
    'جوروغان',
    'اندروتيت'
]

async function generateVoice(text, voice) {
    try {
        const params = new URLSearchParams()
        params.append('text', text)
        params.append('voice', voice)

        const response = await axios.get(`${API_BASE}/tools/anime-tts?${params.toString()}`, {
            timeout: 60000
        })

        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل توليد الصوت')
        }

        return response.data.response
    } catch (error) {
        throw new Error(error.message || 'فشل الاتصال بالسيرفر')
    }
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
    // إذا لم يكتب المستخدم أي نص بعد الأمر، يتم عرض قائمة الأصوات ومثال للاستخدام
    if (!text) {
        const voicesListMsg = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 🗣️ *قائمة الأصوات المتاحة (TTS)*
┃
${VOICES.map(v => `┃ • ${v}`).join('\n')}
┃
┃ 📌 *طريقة الاستخدام:*
┃ > ${usedPrefix}${command} <اسم الصوت> <النص>
┃
┃ 💡 *مثال:*
┃ > ${usedPrefix}${command} غوكو السلام عليكم كيف حالكم
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        return m.reply(voicesListMsg)
    }

    await m.react('⏳')

    try {
        let voiceName = null
        let textToSpeak = text

        // استخراج اسم الصوت والنص
        const match = text.match(/^(\S+)\s+(.+)/)
        if (match) {
            const possibleVoice = match[1]
            if (VOICES.includes(possibleVoice)) {
                voiceName = possibleVoice
                textToSpeak = match[2]
            }
        }

        // استخدام الصوت الافتراضي عند عدم التحديد
        if (!voiceName) {
            voiceName = 'ميسي'
            textToSpeak = text
        }

        const result = await generateVoice(textToSpeak, voiceName)

        if (result?.url) {
            const captionText = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 🎙️ *تم توليد الصوت بنجاح!*
┃ 🗣️ *الشخصية:* ${voiceName}
┃ 📝 *النص:* ${textToSpeak}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`

            await conn.sendMessage(m.chat, {
                audio: { url: result.url },
                mimetype: 'audio/mpeg',
                fileName: `anime_tts_${voiceName}_${Date.now()}.mp3`,
                caption: captionText
            }, { quoted: m })

            await m.react('✅')
        } else {
            throw new Error('لم يتم العثور على رابط الصوت')
        }

    } catch (error) {
        await m.react('❌')
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *حدث خطأ أثناء التوليد:*
┃ > ${error.message}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }
}

handler.command = ['صوت_انمي', 'صوت-أنمي', 'anime-tts', 'صوت-مساعدة']
handler.help = ['صوت_انمي <اسم> <نص>']
handler.tags = ['tts', 'ai']

export default handler
