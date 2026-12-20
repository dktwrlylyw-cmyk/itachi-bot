function num(jid = "") {
  return String(jid).replace(/@.*$/, "").split(":")[0].replace(/\D/g, "")
}

function isAdminIn(meta, jid) {
  if (!meta?.participants) return false
  const n = num(jid)
  const p = meta.participants.find(u =>
    num(u.id) === n ||
    num(u.jid) === n ||
    num(u.phoneNumber) === n ||
    num(u.lid) === n
  )
  return !!(p && (p.admin === "admin" || p.admin === "superadmin" || p.admin === true))
}

const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ هذا الأمر يعمل في المجموعات فقط.")
  if (!m.quoted) return m.reply("❌ قم بالرد على الرسالة التي تريد حذفها.")

  let meta
  try {
    meta = await conn.groupMetadata(m.chat)
  } catch {
    return m.reply("❌ ما قدرت أقرأ بيانات الجروب. جرّب تاني.")
  }

  const botJid = conn.user?.id || conn.user?.jid
  if (!isAdminIn(meta, m.sender)) return m.reply("❌ هذا الأمر للأدمن فقط.")
  if (!isAdminIn(meta, botJid)) {
    return m.reply("❌ البوت مش متعرّف كأدمن من الـ ID. انزله من الإشراف وارجعه أدمن، وبعدين اكتب .حذف مرة ثانية.")
  }

  try {
    await m.react("🗑️")

    const key = m.quoted.key || m.quoted.vM?.key || {
      remoteJid: m.chat,
      fromMe: Boolean(m.quoted.fromMe),
      id: m.quoted.id || m.quoted.stanzaId,
      participant: m.quoted.sender || m.quoted.participant
    }

    if (!key.remoteJid) key.remoteJid = m.chat
    if (String(key.remoteJid).endsWith("@g.us") && !key.participant) {
      key.participant = m.quoted.sender
    }

    await conn.sendMessage(m.chat, { delete: key })
  } catch (e) {
    console.error(e)
    m.reply("❌ فشل حذف الرسالة: " + (e?.message || e))
  }
}

handler.help = ["حذف"]
handler.tags = ["admin"]
handler.command = ["حذف", "del", "delete"]
handler.group = true
handler.admin = false
handler.botAdmin = false

export default handler