// كود تعديل الصور بالذكاء الاصطناعي
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';

const tmpDir = path.resolve('./tmp');
if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

// دالة رفع الصور إلى خادم Uguu باستخدام axios
const uploadToUguu = async (filePath) => {
  try {
    const form = new FormData();
    form.append('files[]', fs.createReadStream(filePath));

    const response = await axios.post('https://uguu.se/upload.php', form, {
      headers: form.getHeaders(),
      timeout: 30000
    });

    if (response.data?.files && response.data.files.length > 0) {
      return response.data.files[0].url;
    }
    throw new Error('فشل الرفع إلى سيرفر التخزين.');
  } catch (err) {
    throw new Error(`مشكلة أثناء رفع الصورة: ${err.message}`);
  }
};

// دالة الاتصال بـ API التعديل
const editImageWithAPI = async (imageUrl, prompt) => {
  try {
    const response = await axios.get(`https://engez.a7a.online/api/v1/ai/ai/imgedit`, {
      params: {
        image_url: imageUrl,
        prompt: prompt
      },
      timeout: 120000
    });

    if (response.data?.success && response.data?.response?.image) {
      return response.data.response;
    }
    throw new Error('فشل السيرفر في معالجة الصورة.');
  } catch (err) {
    throw new Error(`خطأ في الـ API: ${err.message}`);
  }
};

const handler = async (m, { conn, text, usedPrefix, command }) => {
  let tempInputPath = null;
  
  try {
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || q.mediaType || '';

    // التحقق من أن الرسالة المحوّلة أو المحددة هي صورة
    if (!/image/.test(mime)) {
      return m.reply(
        `🎨 *تعديل الصور بالذكاء الاصطناعي*\n\n` +
        `📌 *طريقة الاستخدام:*\n` +
        `رد على أي صورة واكتب:\n` +
        `\`${usedPrefix + command} [الوصف المطلوب]\`\n\n` +
        `💡 *مثال:*\n` +
        `• \`${usedPrefix + command} خلي الشعر لون أسود\`\n` +
        `• \`${usedPrefix + command} حط نظارة شمسية\``
      );
    }

    const prompt = text ? text.trim() : '';
    if (!prompt) {
      return m.reply(`❌ يرجى كتابة وصف التعديل المطلوب بعد الأمر.\nمثال: \`${usedPrefix + command} اجعل الخلفية حمراء\``);
    }

    await m.reply(`⏳ *جاري تحميل الصورة ومعالجتها...*\n✏️ *التعديل المطلوبة:* "${prompt}"`);

    // 1. تحميل الصورة وحفظها في المجلد المؤقت ./tmp
    const mediaBuffer = await q.download?.();
    if (!mediaBuffer) {
      throw new Error('فشل تحميل الصورة من الرسالة، تأكد من الرد على صورة صالحة.');
    }

    tempInputPath = path.join(tmpDir, `edit_${Date.now()}.jpg`);
    fs.writeFileSync(tempInputPath, mediaBuffer);

    // 2. رفع الصورة للحصول على رابط
    const imageUrl = await uploadToUguu(tempInputPath);

    // 3. إرسال الصورة للـ API للتعديل عليها
    const result = await editImageWithAPI(imageUrl, prompt);

    // 4. إرسال النتيجة النهائية للمستخدم
    await conn.sendMessage(
      m.chat,
      {
        image: { url: result.image },
        caption: 
          `✅ *تم تعديل الصورة بنجاح!*\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `✏️ *التعديل:* ${result.prompt || prompt}\n` +
          `🔢 *رقم العملية:* \`${result.serial_no || 'بدون'}\``
      },
      { quoted: m }
    );

  } catch (error) {
    m.reply(`❌ *حدث خطأ:* ${error.message}`);
  } finally {
    // تنظيف الملفات المؤقتة دائماً لعدم استهلاك مساحة السيرفر
    if (tempInputPath && fs.existsSync(tempInputPath)) {
      try { fs.unlinkSync(tempInputPath); } catch (e) {}
    }
  }
};

handler.help = ['تعديل'];
handler.tags = ['ai', 'image'];
handler.command = ['تعديل', 'عدل', 'نانو'];

export default handler;