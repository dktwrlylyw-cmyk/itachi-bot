import axios from 'axios';
const API_BASE = 'https://engez.a7a.online/api/v1';

const handler = async (m, { conn, text }) => {
  if (!text) return m.reply('❌ اكتب اسم الشخصية\n📌 مثال: .ايديت ليفاي|2');
  let [query, idx] = text.split('|').map(s => s.trim());
  let index = parseInt(idx) || 1;
  if (index < 1 || index > 5) return m.reply('⚠️ الحد 5 فيديوهات بس');

  await m.reply(`⚡ جاري جلب ايديت ${index}/5... 🕸`);
  try {
    const { data } = await axios.get(`${API_BASE}/search/tiktok`, { params: { query: `${query} edit`, type: 'videos' }, timeout: 30000 });
    const videos = data?.response?.results || data?.results || [];
    if (!videos[index - 1]) throw new Error('ما لقيت فيديو');

    const videoUrl = videos[index - 1].video?.download_url;
    if (!videoUrl) throw new Error('الرابط مش موجود');

    let buttons = index < 5 && videos[index] ? [{buttonId: `.ايديت ${query} | ${index + 1}`, buttonText: {displayText: "التالي ⏭️"}, type: 1}] : [];

    await conn.sendMessage(m.chat, { video: { url: videoUrl }, caption: `✨ ${query}`, footer: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸', buttons }, { quoted: m });
    await m.react('⚔️');
  } catch (e) {
    await m.react('❌');
    m.reply(`⚠️ خطأ: ${e.message}`);
  }
};
handler.command = ['فيب','فيب'];
export default handler;