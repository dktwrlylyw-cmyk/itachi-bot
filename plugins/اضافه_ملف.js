import axios from 'axios';
const API_BASE = 'https://engez.a7a.online/api/v1';

const handler = async (m, { conn, text }) => {
  if (!text) return m.reply('❌ اكتب اسم الاغنية\n📌 مثال: .تمام خيبت توقعاتك');
  await m.reply(`⚡ جاري تحميل: ${text}... 🎵`);
  try {
    const { data } = await axios.get(`${API_BASE}/search/tiktok`, { params: { q: text, query: text, type: 'music' }, timeout: 30000 });
    const results = data?.response?.results || data?.results || [];
    const first = Array.isArray(results) ? results[0] : results;
    if (!first) throw new Error('ما لقيت الاغنية');
    const audioUrl = first.audio?.download_url || first.music?.play_url || first.audioUrl || first.play_url;
    if (!audioUrl) throw new Error('رابط الصوت مش موجود');
    await conn.sendMessage(m.chat, { audio: { url: audioUrl }, mimetype: 'audio/mpeg', ptt: false }, { quoted: m });
    await m.react('🎧');
  } catch (e) {
    await m.react('❌');
    m.reply(`⚠️ خطأ: ${e.message}`);
  }
};
handler.command = ['تمام'];
export default handler;
