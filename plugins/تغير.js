// كود تعديل الصور بالذكاء الاصطناعي
// https://whatsapp.com/channel/0029Vb7Nq294Y9le1aAcTE0D
// تابعو القناة هننشر اكواد تانية "izana,uncel shawaza" 

import axios from 'axios'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'

const IMAGE_API = 'https://engez.a7a.online/api/v1/ai/gpt-image'
const TIMEOUT = 120000

// دالة تعديل الصورة عبر السيرفر
async function editImage(prompt, imageUrl) {
  const { data } = await axios.get(IMAGE_API, {
    params: {
      action: 'edit',
      prompt,
      imageUrl
    },
    timeout: TIMEOUT
  })

  if (!data?.success || !data?.response?.url) {
    throw new Error(data?.error || 'فشل تعديل الصورة من السيرفر')
  }

  return data.response
}

// دالة رفع الصورة إلى سيرفر Uguu
async function uploadToUguu(buffer, ext = 'jpg') {
  const form = new FormData()
  form.append('files[]', buffer, `image.${ext}`)

  const response = await axios.post('https://uguu.se/upload.php', form, {
    headers: {
      ...form.getHeaders()
    },
    timeout: 30000
  })

  if (!response.data?.files?.[0]?.url) {
    throw new Error('فشل رفع الصورة إلى سيرفر Uguu')
  }

  return response.data.files[0].url
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = String(text || '').trim()

  // 1. التحقق من كتابة وصف التعديل
  if (!prompt) {
    return conn.sendMessage(
      m.chat,
      {
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 🎨 *تغيير وتعديل الصور بالذكاء الاصطناعي*
┃
┃ 📌 *طريقة الاستخدام:*
┃ > قم بالرد على الصورة وأرسل:
┃ > ${usedPrefix}${command} <وصف التعديل المطلوب>
┃
┃ 💡 *مثال:*
┃ > ${usedPrefix}${command} اجعل الخلفية باللون الأزرق
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
      },
      { quoted: m }
    )
  }

  // 2. التحقق من الرد على صورة
  const quoted = m.quoted ? m.quoted : m
  const mime = (quoted.msg || quoted).mimetype || ''

  if (!/image/i.test(mime)) {
    return conn.sendMessage(
      m.chat,
      {
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *يرجى الرد على صورة أولاً!*
┃ > أرسل الأمر متبوعاً بالتغيير المطلوب عند الرد على صورة.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
      },
      { quoted: m }
    )
  }

  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    // 3. تحميل وسائط الصورة واستخراج النوع
    const media = await quoted.download?.() || await conn.downloadMediaMessage(quoted)
    if (!media) throw new Error('تعذر تحميل الصورة، قد تكون منتهية الصلاحية')

    const buffer = Buffer.isBuffer(media) ? media : Buffer.from(media)
    const fileInfo = await fileTypeFromBuffer(buffer)
    const ext = fileInfo?.ext || 'jpg'

    // 4. رفع الصورة وتعديلها
    const imageUrl = await uploadToUguu(buffer, ext)
    const img = await editImage(prompt, imageUrl)

    const captionText = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ✅ *تم تغيير الصورة بنجاح!*
┃ 🎨 *التعديل:* ${img.prompt || prompt}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`

    // 5. إرسال الصورة المعدلة
    await conn.sendMessage(
      m.chat,
      { image: { url: img.url }, caption: captionText },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error('Edit Image Error:', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })

    const errorMsg =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      e?.message ||
      'حدث خطأ غير متوقع أثناء تغيير الصورة'

    return conn.sendMessage(
      m.chat,
      {
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *حدث خطأ:*
┃ > ${errorMsg}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
      },
      { quoted: m }
    )
  }
}

handler.command = /^تغير$/i
handler.help = ['تغير <التعديل المطلوب>']
handler.tags = ['downloader']
handler.category = "downloads"

export default handler