// قبول.js - قبول طلبات الانضمام للمجموعة
// متوافق مع ES Modules وبوتات meowsab / Baileys

const handler = async (m, { conn, isBotAdmin, isAdmin }) => {
  const chatId = m.chat;

  // 1. التحقق من أن الأمر أُرسل داخل مجموعة
  if (!m.isGroup) {
    return m.reply('❌ هذا الأمر يعمل داخل المجموعات فقط!');
  }

  // 2. التحقق من أن البوت مشرف في المجموعة
  if (!isBotAdmin) {
    return m.reply('❌ يرجى ترقية البوت إلى *مشرف (Admin)* لتنفيذ هذا الأمر!');
  }

  // 3. التحقق من أن الشخص الذي أرسل الأمر مشرف
  if (!isAdmin) {
    return m.reply('❌ هذا الأمر مخصص *للمشرفين* فقط!');
  }

  try {
    // جلب قائمة طلبات الانضمام المعلقة
    const pendingRequests = await conn.groupRequestParticipantsList(chatId);

    if (!pendingRequests || pendingRequests.length === 0) {
      return m.reply('ℹ️ لا توجد أي طلبات انضمام معلقة حاليًا.');
    }

    // استخراج معرفات (JIDs) جميع المتقدمين
    const userJids = pendingRequests.map(user => user.jid);

    // قبول جميع الطلبات
    await conn.groupRequestParticipantsUpdate(chatId, userJids, 'approve');

    return m.reply(`✅ تم قبول *${userJids.length}* من طلبات الانضمام بنجاح!`);
  } catch (error) {
    console.error('خطأ في قبول الطلبات:', error);
    return m.reply('❌ حدث خطأ أثناء محاولة قبول الطلبات. تأكد من إعدادات المجموعة وأن ميزة طلبات الانضمام مفعلة.');
  }
};

handler.help = ['قبول'];
handler.tags = ['group'];
handler.command = /^(قبول|قبول-الطلبات|approve)$/i;

handler.group = true;
handler.admin = true;
handler.botAdmin = true;

export default handler;