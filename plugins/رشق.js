const run = async (m, { conn, bot }) => {
  const sub = global.subBots;
  if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");

  const newsletterJid = "120363405967132743@newsletter";
  const bots = sub.list();
  const activeBots = bots.filter(b => b.connected && b.id !== bot.id);

  if (activeBots.length === 0) return m.reply("📭 لا يوجد بوتات متصلة");

  await m.reply(`⏳ جاري بدء الاشتراك الثابت لـ ${activeBots.length} بوت...\n⏱️ الفاصل الزمني: 5 ثوانٍ لضمان عدم نقص العدد.`);

  let joined = 0;
  let alreadyIn = 0;

  for (const b of activeBots) {
    try {
      const sock = sub.get(b.id)?.sock;
      if (sock) {
        const meta = await sock.newsletterMetadata("invite", newsletterJid).catch(() => ({}));
        if (meta.viewer_metadata?.role === 'SUBSCRIBER') {
          alreadyIn++;
          continue;
        }

        await sock.newsletterFollow(newsletterJid);
        joined++;
        
        await new Promise(r => setTimeout(r, 5000));
      }
    } catch (e) {
      console.error(`Error with ${b.id}:`, e.message);
    }
  }

  await m.reply(`✅ تـم تـنـفـيـذ الـمـهـمـة بـثـبـات
⊱⋅ ──────────── ⋅⊰
🟢 جـدد تـم ضـمـهـم: ${joined}
⚪ مـشـتـركـون أصـلاً: ${alreadyIn}
⊱⋅ ──────────── ⋅⊰
> لن ينقص العدد الآن لأننا تجنبنا الاشتراك المتكرر.`);
};

run.command = ["رشق"];
run.noSub = true;
run.owner = true;
run.category = "sub";
export default run;