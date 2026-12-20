const run = async (m, { conn, bot }) => {
  const sub = global.subBots;
  if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");

  // جلب كل البوتات
  const bots = sub.list();
  
  // فلترة البوتات الفاصلة فقط
  const disconnectedBots = bots.filter(b => !b.connected);

  if (disconnectedBots.length === 0) {
    return m.reply("✨ مفيش ولا بوت فاصل حالياً، النظام نظيف تماماً!");
  }

  await m.reply(`⏳ جاري حذف *${disconnectedBots.length}* بوت فاصل...`);

  let deletedCount = 0;

  for (const b of disconnectedBots) {
    try {
      // الحذف باستخدام الرقم (بناءً على الفانكشن المتاحة في الكود بتاعك)
      const success = await sub.removeByPhone(b.phone);
      if (success) deletedCount++;
    } catch (e) {
      console.error(`❌ فشل حذف البوت ${b.phone}:`, e);
    }
  }

  await m.reply(`✅ **تـم الـتـنـظـيـف بـنـجـاح**
⊱⋅ ──────────── ⋅⊰
🗑️ البوتات المحذوفة: ${deletedCount}
🔴 الحالة السابقة: غير متصل
⊱⋅ ──────────── ⋅⊰
> *🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸*`);
};

run.command = ["افصلهم"];
run.usage = ["افصلهم"];
run.category = "sub";
//run.noSub = true;
run.owner = true;

export default run;