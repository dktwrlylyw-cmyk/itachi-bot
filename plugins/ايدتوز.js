import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1'
const FOOTER = '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸'

// --- Youtube Helpers ---
async function runYoutubeEdit(m, conn, input) {
  await conn.sendMessage(m.chat, { text: `🔍 جاري البحث في يوتيوب عن: ${input}` }, { quoted: m })
  const searchUrl = `${API_BASE}/search/youtube?q=${encodeURIComponent(input)}`
  const { data } = await axios.get(searchUrl, { timeout: 30000 })

  if (!data?.success || !data.results?.length) throw new Error('لم يتم العثور على نتائج في يوتيوب')

  const videoId = data.results[0].id
  const videoTitle = data.results[0].title
  const dlUrl = `${API_BASE}/download/youtubev2?url=${encodeURIComponent(`https://youtube.com/watch?v=${videoId}`)}&type=video`
  
  const dlRes = await axios.get(dlUrl, { timeout: 120000 })
  if (!dlRes.data?.success || !dlRes.data?.response?.download_url) throw new Error('فشل جلب رابط التحميل')

  const mediaBuf = await axios.get(dlRes.data.response.download_url, { responseType: 'arraybuffer', timeout: 120000 })

  await conn.sendMessage(m.chat, {
    video: Buffer.from(mediaBuf.data),
    mimetype: 'video/mp4',
    caption: `🍷 *ايديت 4k من يوتيوب*\nالعنوان: ${videoTitle}\n\n${FOOTER}`
  }, { quoted: m })
}

// --- TikTok Helpers ---
async function runTikTokEdit(m, conn, input) {
  await conn.sendMessage(m.chat, { text: `🔍 جاري البحث في تيك توك عن: ${input}` }, { quoted: m })
  const searchUrl = `${API_BASE}/search/tiktok?q=${encodeURIComponent(input)}&type=videos`
  const { data } = await axios.get(searchUrl, { timeout: 30000 })

  const videos = data?.results || data?.videos || []
  if (!data?.success || !videos.length) throw new Error('لم يتم العثور على فيديوهات في تيك توك')

  const videoUrl = videos[0].videoUrl
  const mediaBuf = await axios.get(videoUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    responseType: 'arraybuffer',
    timeout: 60000
  })

  await conn.sendMessage(m.chat, {
    video: Buffer.from(mediaBuf.data),
    caption: `🖋️ *ايديت من تيك توك*\n\n${FOOTER}`
  }, { quoted: m })
}

// --- Main Handler ---
const handler = async (m, { conn, args, usedPrefix, command }) => {
  const input = args.join(' ').trim()

  if (command === 'ايدتوز') {
    if (!input) {
      return conn.sendMessage(m.chat, { text: `✧ اكتب اسم الإيديت مع الأمر:\nمثال: ${usedPrefix}ايدتوز غوجو` }, { quoted: m })
    }

    const helpMsg = `*🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸*\n\nاختر طريقة التحميل بإرسال أحد الأوامر التالية:\n\n` +
      `1️⃣ 👈 \`${usedPrefix}ايدتوز-يوت ${input}\`\n(تحميل من يوتيوب 4k)\n\n` +
      `2️⃣ 👈 \`${usedPrefix}ايدتوز-تيك ${input}\`\n(تحميل من تيك توك)\n\n` +
      `3️⃣ 👈 \`${usedPrefix}ايدتوز-بينتر ${input}\`\n(تحميل من بينتريست)`

    return conn.sendMessage(m.chat, { text: helpMsg }, { quoted: m })
  }

  if (!input) return conn.sendMessage(m.chat, { text: '❌ اكتب اسم الفيديو أو الرابط.' }, { quoted: m })

  try {
    if (command === 'ايدتوز-يوت') await runYoutubeEdit(m, conn, input)
    else if (command === 'ايدتوز-تيك') await runTikTokEdit(m, conn, input)
  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { text: `❌ حدث خطأ: ${e.message}` }, { quoted: m })
  }
}

handler.command = /^(ايدتوز|ايدتوز-يوت|ايدتوز-تيك|ايدتوز-بينتر)$/i
handler.help = ['ايدتوز <نص>']
handler.tags = ['downloader']

export default handler