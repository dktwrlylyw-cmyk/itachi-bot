// كود deepseek يدعم شات وتفكير وبحث ورفع ملفات وصور
// https://whatsapp.com/channel/0029Vb7Nq294Y9le1aAcTE0D
// تابعو القناة هننشر اكواد تانية "izana,uncel shawaza" 

import axios from 'axios'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'

const API_BASE = 'https://engez.a7a.online/api/v1/ai/deepseek'

// رفع الملف إلى Uguu
async function uploadToUguu(buffer, ext) {
    const form = new FormData()
    form.append('files[]', buffer, `file.${ext}`)

    try {
        const response = await axios.post('https://uguu.se/upload.php', form, {
            headers: {
                ...form.getHeaders()
            },
            timeout: 30000
        })

        if (!response.data?.files?.[0]?.url) {
            throw new Error('فشل في رفع الملف إلى Uguu.se')
        }

        return response.data.files[0].url
    } catch (error) {
        throw new Error(`فشل رفع الملف: ${error.message}`)
    }
}

async function callDeepSeekAPI({ query, search = false, thinking = false, fileUrl = null }) {
    try {
        const params = new URLSearchParams()
        params.append('q', query)
        if (search) params.append('search', 'true')
        if (thinking) params.append('thinking', 'true')
        if (fileUrl) params.append('fileUrl', fileUrl)

        const response = await axios.get(`${API_BASE}?${params.toString()}`, {
            timeout: 120000
        })

        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل الاتصال بـ API')
        }

        return response.data.response
    } catch (error) {
        if (error.response) {
            throw new Error(`خطأ من السيرفر: ${error.response.status}`)
        }
        throw new Error(error.message || 'فشل الاتصال بـ DeepSeek API')
    }
}

function buildReply(reply, thinkText) {
    let out = `╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓\n┃\n`
    
    if (thinkText) {
        out += `┃ 🧠 *التفكير:* \n`
        const quoted = thinkText
            .split('\n')
            .map(line => line.trim() === '' ? '┃ >' : `┃ > ${line}`)
            .join('\n')
        out += quoted + '\n┃\n'
    }

    out += `┃ 🤖 *الرد:*\n`
    const replyFormatted = reply
        .split('\n')
        .map(line => line.trim() === '' ? '┃' : `┃ ${line}`)
        .join('\n')

    out += replyFormatted + `\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━┛`
    return out
}

async function runDeepSeek(m, { prompt, thinking, search, usedPrefix, command }) {
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''

    if (!prompt && !mime) {
        const helpMsg = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *يرجى كتابة سؤال أو إرفاق ملف/صورة!*
┃
┃ 📌 *طريقة الاستخدام:*
┃ > ${usedPrefix}ديب <سؤالك>
┃ > ${usedPrefix}ديب-تفكير <سؤالك مع إظهار التفكير>
┃ > ${usedPrefix}ديب-بحث <سؤالك مع البحث بالويب>
┃ > ${usedPrefix}ديب-ts <بحث وتفكير معاً>
┃
┃ 💡 *للصور والملفات:*
┃ > قم بالرد على الصورة/الملف باستخدام الأمر
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        return m.reply(helpMsg)
    }

    await m.react('🧠')

    try {
        let fileUrl = null

        if (mime) {
            await m.react('📎')
            
            try {
                // تحميل وسائط الميديا بحسب المكاتب المتاحة
                const mediaBuffer = await q.download?.() || await m.conn.downloadMediaMessage(q)
                if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer) || mediaBuffer.length === 0) {
                    throw new Error('تعذر تحميل الميديا (الملف منتهي الصلاحية أو غير متاح)')
                }

                // استخراج نوع الملف
                const fileInfo = await fileTypeFromBuffer(mediaBuffer)
                const ext = fileInfo?.ext || 'bin'

                // رفع الملف إلى Uguu
                await m.react('⏫')
                fileUrl = await uploadToUguu(mediaBuffer, ext)
                
                if (!fileUrl) {
                    throw new Error('فشل الحصول على رابط الملف')
                }

                await m.react('✅')
            } catch (uploadError) {
                throw new Error(`فشل رفع الملف: ${uploadError.message}`)
            }
        }

        const result = await callDeepSeekAPI({
            query: prompt || 'اشرح محتوى الملف',
            search,
            thinking,
            fileUrl
        })

        if (!result?.reply) {
            return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *لم يتم استلام رد من DeepSeek!*
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
            )
        }

        const replyText = buildReply(result.reply, result.thinking)
        await m.reply(replyText)
        await m.react('✅')

    } catch (e) {
        await m.react('❌')
        return m.reply(
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *حدث خطأ:*
┃ > ${e.message}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
        )
    }
}

const test = async (m, { conn, text, command, usedPrefix }) => {
    const prompt = text?.trim()

    if (command === 'ديب-تفكير') {
        return runDeepSeek(m, { prompt, thinking: true, search: false, usedPrefix, command })
    }
    if (command === 'ديب-بحث') {
        return runDeepSeek(m, { prompt, thinking: false, search: true, usedPrefix, command })
    }
    if (command === 'ديب-ts') {
        return runDeepSeek(m, { prompt, thinking: true, search: true, usedPrefix, command })
    }

    return runDeepSeek(m, { prompt, thinking: false, search: false, usedPrefix, command })
}

test.category = "search";
test.usage = ['ديب <سؤال>', 'ديب-تفكير <سؤال>', 'ديب-بحث <سؤال>', 'ديب-ts <سؤال>'];
test.command = ['ديب', 'deep', 'ديب-تفكير', 'ديب-بحث', 'ديب-ts'];

export default test;