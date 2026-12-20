import axios from 'axios'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36'
const MAX = 15 * 1024 * 1024 // حد واتساب تقريباً

function cleanUrl(text = '') {
  const raw = String(text).trim()
  const m = raw.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/)
  return m ? `https://www.youtube.com/watch?v=${m[1]}` : null
}

async function getDownload(url) {
  const start = await axios.get('https://loader.to/ajax/download.php', {
    params: { format: '360', url },
    timeout: 60000,
    headers: { 'User-Agent': UA }
  })

  if (!start.data?.progress_url) throw new Error('ما قدر يبدأ التحميل')

  const progressUrl = start.data.progress_url
  let title = start.data.title || 'YouTube'

  for (let i = 0; i < 25; i++) {
    await new Promise(r => setTimeout(r, 2000))
    const { data } = await axios.get(progressUrl, {
      timeout: 60000,
      headers: { 'User-Agent': UA }
    })
    if (data?.download_url) {
      return { title: data.title || title, downloadUrl: data.download_url }
    }
  }
  throw new Error('التحميل أخد وقت طويل')
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
  const url = cleanUrl(text || m.quoted?.text || '')
  if (!url) {
    return m.reply(`*📥 يوتيوب*\n\nحط الرابط جنب الأمر\nمثال:\n\( {usedPrefix || '.'} \){command} https://youtu.be/xxxx`)
  }

  try {
    await m.react('📥')
    await m.reply('⏳ جاري التحميل... استنى شوية')

    const res = await getDownload(url)

    const file = await axios.get(res.downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 120000,
      maxContentLength: MAX,
      maxBodyLength: MAX,
      headers: { 'User-Agent': UA, Accept: '*/*' }
    })

    const buffer = Buffer.from(file.data)
    if (!buffer.length) throw new Error('الملف فاضي')

    await conn.sendMessage(m.chat, {
      video: buffer,
      mimetype: 'video/mp4',
      fileName: `${res.title}.mp4`,
      caption: `*✅ تم*\n🎬 ${res.title}`
    }, { quoted: m })

    await m.react('✅')
  } catch (e) {
    console.error('YT', e?.message || e)
    await m.react('❌').catch(() => {})
    const msg = String(e.message || e)
    if (/maxcontentlength|maxbodylength/i.test(msg)) {
      return m.reply('❌ الفيديو كبير على واتساب. جرب فيديو أقصر')
    }
    await m.reply(`❌ فشل التحميل\n⚠️ ${msg}`)
  }
}

handler.usage = ['يوتيوب <رابط>']
handler.category = 'downloads'
handler.command = ['يوتيوب', 'youtube', 'yt', 'يوت']
export default handler