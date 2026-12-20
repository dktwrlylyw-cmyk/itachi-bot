// تحميل من انستا تيك فيس تويتر سناب شات ثيرد ساوند كلاود واستوري انستا  
// https://whatsapp.com/channel/0029Vb7Nq294Y9le1aAcTE0D
// تابعو القناة هننشر اكواد تانية ("izana","uncel shawaza") 

import { generateWAMessageFromContent } from '@whiskeysockets/baileys'
import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1/download/all'
const SELECT_SEPARATOR = '|'
const CACHE_TTL_MS = 3 * 60 * 1000

const mediaCache = new Map()

function isYouTubeUrl(url) {
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\//i.test(url)
}

function describeMedia(media, index) {
  const isVideo = media.type === 'video'
  const icon = isVideo ? '🎬' : '🎵'
  const typeLabel = isVideo ? 'فيديو' : 'صوت'
  const quality = media.quality || 'غير معروف'
  return {
    header: `${typeLabel} #${index + 1}`,
    title: `${icon} ${quality}`,
    description: `تحميل ${typeLabel} بجودة ${quality}`
  }
}

async function fetchMediaData(url) {
  const cached = mediaCache.get(url)
  if (cached) {
    if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached
    }
    mediaCache.delete(url)
  }

  const apiUrl = `${API_BASE}?url=${encodeURIComponent(url)}`
  const { data } = await axios.get(apiUrl, { timeout: 30000 })

  if (!data || data.success !== true) {
    throw new Error('لم يتم العثور على نتائج لهذا الرابط')
  }

  const medias = data?.response?.medias
  if (!Array.isArray(medias) || medias.length === 0) {
    throw new Error('لا توجد ميديا متاحة لهذا الرابط')
  }

  const result = {
    title: data.response.title || 'بدون عنوان',
    source: data.response.source || 'غير معروف',
    medias,
    timestamp: Date.now()
  }

  mediaCache.set(url, result)
  return result
}

async function sendSingleMedia(conn, chat, media, title, quoted) {
  const isVideo = media.type === 'video'

  try {
    const fileResponse = await axios.get(media.url, {
      responseType: 'arraybuffer',
      timeout: 60000,
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
        Accept: '*/*',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    })

    const buffer = Buffer.from(fileResponse.data)

    const captionText = 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ✅ *تم التحميل بنجاح!*
┃ 📝 *العنوان:* ${title}
┃ 📊 *الجودة:* ${media.quality || 'غير معروف'}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`

    if (isVideo) {
      await conn.sendMessage(
        chat,
        {
          video: buffer,
          mimetype: 'video/mp4',
          caption: captionText
        },
        { quoted }
      )
    } else {
      await conn.sendMessage(
        chat,
        {
          audio: buffer,
          mimetype: 'audio/mpeg',
          ptt: false
        },
        { quoted }
      )
      await conn.sendMessage(
        chat,
        { text: captionText },
        { quoted }
      )
    }
  } catch (e) {
    console.error('sendSingleMedia error:', e)
    const status = e?.response?.status
    const statusText = e?.response?.statusText
    const reason = status
      ? `الخادم رفض الطلب (${status}${statusText ? ' - ' + statusText : ''})`
      : (e?.code || e?.message || 'سبب غير معروف')
    
    await conn.sendMessage(
      chat,
      { 
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *فشل تحميل الملف!*
┃ 📄 *السبب:* ${reason}
┃
┃ > قد يكون الرابط منتهي الصلاحية، يرجى المحاولة لاحقاً
╰━━━━━━━━━━━━━━━━━━━━━━━┛` 
      },
      { quoted }
    )
  }
}

async function sendQualityList(conn, chat, quoted, usedPrefix, command, url, title, source, medias) {
  const rows = medias.map((media, index) => {
    const info = describeMedia(media, index)
    return {
      header: info.header,
      title: info.title,
      description: info.description,
      id: `${usedPrefix}${command} ${url}${SELECT_SEPARATOR}${index}`
    }
  })

  const contentMsg = {
    contentText: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 🔍 *اختر الجودة أو نوع الميديا:*
┃ 📝 *العنوان:* ${title}
┃ 📡 *المصدر:* ${source}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`,
    footerText: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
    buttons: [
      {
        buttonId: `${usedPrefix}تحميل_قايمة`,
        buttonText: { displayText: '📋 قائمة الجودات' },
        type: 1,
        nativeFlowInfo: {
          name: 'single_select',
          paramsJson: JSON.stringify({
            title: '📥 اختر جودة التحميل',
            sections: [
              {
                title: '📥 الخيارات المتاحة',
                highlight_label: `📥 ${medias.length} خيار`,
                rows
              }
            ]
          })
        }
      }
    ],
    headerType: 1
  }

  const waMsg = generateWAMessageFromContent(chat, { buttonsMessage: contentMsg }, { quoted })
  await conn.relayMessage(chat, waMsg.message, { messageId: waMsg.key.id })
}

const handler = async (m, { conn, args, usedPrefix, command }) => {
  const rawInput = args.join(' ').trim()

  if (!rawInput) {
    return conn.sendMessage(
      m.chat,
      {
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ 📥 *تحميل الميديا من جميع التواصل*
┃
┃ 📌 *الاستخدام:*
┃ > ${usedPrefix}${command} <الرابط>
┃
┃ 💡 *مثال:*
┃ > ${usedPrefix}${command} https://www.instagram.com/p/xxx
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛`
      },
      { quoted: m }
    )
  }

  const separatorIndex = rawInput.lastIndexOf(SELECT_SEPARATOR)
  const isSelection = separatorIndex !== -1

  const url = isSelection ? rawInput.slice(0, separatorIndex).trim() : rawInput
  const selectedIndex = isSelection ? parseInt(rawInput.slice(separatorIndex + 1).trim(), 10) : null

  if (isYouTubeUrl(url)) {
    return conn.sendMessage(
      m.chat,
      { 
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *روابط يوتيوب غير مدعومة هنا!*
┃ > استخدم أوامر اليوتيوب المخصصة (.يوتيوب / .يوت_اغنيه)
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛` 
      },
      { quoted: m }
    )
  }

  try {
    if (!isSelection) {
      await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })
    } else {
      await conn.sendMessage(m.chat, { react: { text: '📥', key: m.key } })
    }

    const { title, source, medias } = await fetchMediaData(url)

    if (isSelection) {
      const media = medias[selectedIndex]
      if (!media) {
        return conn.sendMessage(
          m.chat,
          { text: '❌ الاختيار غير موجود، يرجى إعادة إرسال الرابط.' },
          { quoted: m }
        )
      }
      await sendSingleMedia(conn, m.chat, media, title, m)
      await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
      return
    }

    if (medias.length === 1) {
      await sendSingleMedia(conn, m.chat, medias[0], title, m)
      await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
    } else {
      await sendQualityList(conn, m.chat, m, usedPrefix, command, url, title, source, medias)
      await conn.sendMessage(m.chat, { react: { text: '📋', key: m.key } })
    }
  } catch (e) {
    console.error('تحميل handler error:', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    const msg = e?.message || 'حدث خطأ غير متوقع'
    await conn.sendMessage(
      m.chat,
      { 
        text: 
`╭━━━〔 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸 〕━━━┓
┃
┃ ❌ *حدث خطأ:*
┃ > ${msg}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━┛` 
      },
      { quoted: m }
    )
  }
}

handler.usage = ['تحميل <رابط>']
handler.category = "downloads"
handler.command = /^(تحميل|حمل|dl)$/i

export default handler