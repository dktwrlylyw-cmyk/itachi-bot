import axios from 'axios'

const API = 'https://engez.a7a.online/api/v1/download/spotify'
const TIMEOUT = 120000

async function downloadSpotify(url) {
  const { data } = await axios.get(API, {
    params: { url },
    timeout: TIMEOUT
  })

  if (!data?.success || !data?.response?.downloadUrl) {
    throw new Error(
      data?.error ||
      data?.response?.error ||
      'فشل تحميل الأغنية'
    )
  }

  return data.response
}

const handler = async (m, { conn, text, usedPrefix, command }) => {

  if (!text) {
    return conn.sendMessage(
      m.chat,
      {
        text:
`╭━━━〔 𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 〕━━━╮
┃
┃ 🎵 *سبوتيفاي Downloader*
┃
┃ 📌 أرسل رابط أغنية من Spotify
┃
┃ ✦ *مثال:*
┃ ${usedPrefix}${command} https://open.spotify.com/track/xxxx
┃
╰━━━━━━━━━━━━━━━━━━━━╯`
      },
      { quoted: m }
    )
  }

  if (!text.includes('spotify.com')) {
    await m.react('❌')

    return conn.sendMessage(
      m.chat,
      {
        text:
`╭━━━〔 𝑮𝑶𝑱𝑶 𝑺𝑨𝑻𝑶𝑹𝑼 〕━━━╮
┃
┃ ❌ *الرابط غير صالح*
┃
┃ أرسل رابط أغنية من Spotify.
┃
╰━━━━━━━━━━━━━━━━━━━━╯`
      },
      { quoted: m }
    )
  }

  // رياكت التحميل
  await m.react('📥')

  await conn.sendMessage(
    m.chat,
    {
      text:
`╭━━━〔 𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 〕━━━╮
┃
┃ ⚡ *جاري تحميل الأغنية...*
┃
┃ 📥 انتظر قليلاً يا ساحر الجوجوتسو
┃
╰━━━━━━━━━━━━━━━━━━━━╯`
    },
    { quoted: m }
  )

  try {
    const res = await downloadSpotify(text)

    const title = res.title || 'Unknown'
    const author = res.author || 'Unknown'
    const album = res.album || 'غير محدد'
    const duration = res.duration || 'غير معروفة'

    const caption =
`╭━━━〔 𝑺𝑨𝑻𝑶𝑹𝑼 𝑮𝑶𝑱𝑶 〕━━━╮
┃
┃ 🎵 *${title}*
┃
┃ 👤 *الفنان:* ${author}
┃ 💿 *الألبوم:* ${album}
┃ ⏱️ *المدة:* ${duration}
┃
┃ ⚡ *تم التحميل بنجاح*
┃
╰━━━━━━━━━━━━━━━━━━━━╯`

    await conn.sendMessage(
      m.chat,
      {
        audio: { url: res.downloadUrl },
        mimetype: 'audio/mpeg',
        fileName: `${title} - ${author}.mp3`,
        ptt: false
      },
      { quoted: m }
    )

    await m.react('✅')

    await conn.sendMessage(
      m.chat,
      {
        text: caption
      },
      { quoted: m }
    )

  } catch (e) {
    console.error('Spotify Error:', e)

    await m.react('❌')

    const error =
      e.response?.data?.error ||
      e.response?.data?.message ||
      e.message ||
      'حدث خطأ أثناء تحميل الأغنية.'

    await conn.sendMessage(
      m.chat,
      {
        text:
`╭━━━〔 𝑮𝑶𝑱𝑶 𝑺𝑨𝑻𝑶𝑹𝑼 〕━━━╮
┃
┃ ❌ *فشل التحميل*
┃
┃ ⚠️ ${error}
┃
╰━━━━━━━━━━━━━━━━━━━━╯`
      },
      { quoted: m }
    )
  }
}

handler.usage = ['سبوت <رابط Spotify>']
handler.category = 'downloads'
handler.command = /^(سبوت|spotify|سبوتيفاي)$/i

export default handler