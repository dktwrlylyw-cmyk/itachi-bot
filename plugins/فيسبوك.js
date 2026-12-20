import axios from 'axios';
import { generateWAMessageFromContent, proto, prepareWAMessageMedia } from '@whiskeysockets/baileys';

const API_BASE = 'https://engez.a7a.online/api/v1';

// دالة البحث في فيسبوك
async function searchFacebook(query) {
  try {
    const params = new URLSearchParams({ q: query });
    const response = await axios.get(`${API_BASE}/search/facebook?${params.toString()}`, {
      timeout: 30000
    });
    if (!response.data?.success) {
      throw new Error(response.data?.error || 'فشل البحث في فيسبوك');
    }
    return response.data.results || [];
  } catch (error) {
    if (error.response?.status === 500) {
      throw new Error('سيرفر البحث متوقف حالياً، حاول لاحقاً');
    }
    throw new Error(error.message || 'فشل الاتصال بسيرفر البحث');
  }
}

// دالة تحميل من فيسبوك
async function downloadFacebook(url) {
  try {
    const params = new URLSearchParams({ url });
    const response = await axios.get(`${API_BASE}/download/facebook?${params.toString()}`, {
      timeout: 60000
    });
    if (!response.data?.success) {
      throw new Error(response.data?.error || 'فشل تحميل الفيديو');
    }
    return response.data.response;
  } catch (error) {
    if (error.response?.status === 500) {
      throw new Error('سيرفر التحميل يواجه ضغطاً، حاول لاحقاً');
    }
    throw new Error(error.message || 'فشل الاتصال بسيرفر التحميل');
  }
}

// دالة تنسيق الأرقام
function formatNumber(num) {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

const FOOTER = '╭━━〔 ✦ 𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿 ✦ 〕━━╮';

// دالة إنشاء ميديا فيديو للكاروسيل
async function createVideo(url, conn) {
  try {
    const _media_ = await prepareWAMessageMedia({
      video: { url: url }
    }, {
      upload: conn.waUploadToServer
    });
    return _media_.videoMessage;
  } catch (e) {
    console.error('❌ فشل إعداد ميديا الفيديو:', e.message);
    return null;
  }
}

const facebook = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      '╭━━〔 ✦ 𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿 ✦ 〕━━╮\n' +
      '❌: حط الرابط أو كلمة البحث جنب الأمر\n' +
      '📌 *مثال:*\n' +
      `• ${usedPrefix}${command} https://www.facebook.com/reel/xxx\n` +
      `• ${usedPrefix}${command} غوجو ايديت\n` +
      '╰━━━━━━━━━━━━━━━━━━╯'
    );
  }

  await m.react('⏳');

  try {
    const isUrl = text.includes('facebook.com') || text.includes('fb.com') || text.includes('fb.watch');

    if (isUrl) {
      // ===== 1. معالجة التحميل المباشر من الرابط =====
      const data = await downloadFacebook(text);

      if (!data) {
        throw new Error('لم يتم العثور على بيانات الفيديو');
      }

      const videoUrl = data.hd || data.sd;
      if (videoUrl) {
        await conn.sendMessage(m.chat, {
          video: { url: videoUrl },
          caption: '📥 تم تحميل الفيديو من فيسبوك بنجاح ✅'
        }, { quoted: m });
        await m.react('✅');
      } else {
        throw new Error('لا يوجد رابط فيديو قابل للتحميل');
      }

    } else {
      // ===== 2. معالجة البحث وإرسال الكاروسيل =====
      const results = await searchFacebook(text);

      if (!results || results.length === 0) {
        throw new Error('لم يتم العثور على أي نتائج للبحث');
      }

      const topResults = results.slice(0, 3);
      let cards = [];
      let count = 1;

      for (const video of topResults) {
        try {
          const downloadData = await downloadFacebook(video.reelUrl);
          const videoUrl = downloadData?.hd || downloadData?.sd;

          if (!videoUrl) continue;

          const videoMessage = await createVideo(videoUrl, conn);
          if (!videoMessage) continue;

          const card = {
            body: proto.Message.InteractiveMessage.Body.fromObject({
              text: 
                `🎬 *فيديو ${count}*\n` +
                `👤 *الناشر:* ${video.creator || 'مجهول'}\n` +
                `👁️ *المشاهدات:* ${formatNumber(video.views)}`
            }),
            footer: proto.Message.InteractiveMessage.Footer.fromObject({
              text: FOOTER
            }),
            header: proto.Message.InteractiveMessage.Header.fromObject({
              title: `🎬 فيديو ${count}`,
              hasMediaAttachment: true,
              videoMessage: videoMessage
            }),
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
              buttons: [
                {
                  name: "cta_url",
                  buttonParamsJson: JSON.stringify({
                    display_text: "📺 مشاهدة على فيسبوك",
                    url: video.reelUrl
                  })
                }
              ]
            })
          };
          cards.push(card);
          count++;
        } catch (e) {
          console.error('❌ خطأ في معالجة عنصر البحث:', e.message);
        }
      }

      if (cards.length === 0) {
        throw new Error('فشل إعداد فيديوهات الكاروسيل، جرب رابطاً مباشراً');
      }

      const finalMessage = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage: {
              body: proto.Message.InteractiveMessage.Body.create({
                text: `🔍 *نتائج البحث عن:* ${text}`
              }),
              footer: proto.Message.InteractiveMessage.Footer.create({
                text: FOOTER
              }),
              header: proto.Message.InteractiveMessage.Header.create({
                hasMediaAttachment: false
              }),
              carouselMessage: proto.Message.InteractiveMessage.CarouselMessage.fromObject({
                cards
              })
            }
          }
        }
      }, {});

      await conn.relayMessage(m.chat, finalMessage.message, { messageId: finalMessage.key.id });
      await m.react('✅');
    }

  } catch (error) {
    console.error('❌ خطأ في الأمر:', error.message);
    await m.react('❌');
    return m.reply(`❌ *خطأ:* ${error.message}`);
  }
};

// إعدادات المنيو مطابقة تماماً لكود الانستغرام
facebook.usage = ["فيس"];
facebook.category = "downloads";
facebook.command = ["فيس", "facebook", "fb", "فيسبوك"];
facebook.admin = false;

export default facebook;