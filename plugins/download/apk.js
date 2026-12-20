// apk.js
import axios from 'axios'

const handler = async (m, { conn, text }) => {
  try {
    if (!text?.trim()) {
      return m.reply("❗ يرجى كتابة اسم التطبيق.\n*مثال:* .apk pubg")
    }

    await m.reply("⏳ جاري البحث واستخراج الرابط...")

    const res = await axios.get(
      `https://ws75.aptoide.com/api/7/apps/search/query=${encodeURIComponent(text)}/limit=1`,
      { timeout: 30000 }
    )

    const data = res.data
    const app = data?.datalist?.list?.[0]

    if (!app?.file?.path) {
      return m.reply("❌ لم يتم العثور على نتائج.")
    }

    const appName = app.name || text
    const apkUrl = app.file.path
    const appIcon = app.icon || "https://files.catbox.moe/aokk7k.jpg"

    const appSizeMB = app.file?.filesize
      ? (app.file.filesize / 1048576).toFixed(2)
      : "غير معروف"

    const appVersion = app.file?.vername || "غير معروف"

    const caption = 
      `*📦 تفاصيل التطبيق*\n\n` +
      `*📌 الاسم:* ${appName}\n` +
      `*💾 الحجم:* ${appSizeMB} MB\n` +
      `*🔢 الإصدار:* ${appVersion}\n\n` +
      `*التحميل برابط مباشر 🚀*`

    await conn.sendButtonNormal(m.chat, {
      media: { url: appIcon },
      mediaType: 'image',
      caption: caption,
      buttons: [
        { 
          name: "cta_url", 
          params: { 
            display_text: "تـــحـــــمــــيـــل 📤", 
            url: apkUrl 
          } 
        }
      ], 
      mentions: [m.sender],
      newsletter: {
        name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
        jid: '120363429927228603@newsletter'
      }
    }, m)

  } catch (error) {
    await m.reply(`❌ حدث خطأ: ${error.message}`)
  }
}

handler.usage = ["apk"]
handler.category = "downloads"
handler.command = ["apk", "تطبيق"]
handler.group = true;
handler.noSub = true;

export default handler