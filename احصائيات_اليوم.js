/**
 * .احصائيات → قائمة أزرار بالجروبات
 * اختيار جروب → التفاصيل + ترتيب الأعضاء
 * متاح للجميع
 */

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function ensureStats() {
  const today = getTodayKey();
  if (!global.dailyStats || global.dailyStats.date !== today) {
    global.dailyStats = { date: today, groups: {}, listCache: [] };
  }
  if (!Array.isArray(global.dailyStats.listCache)) {
    global.dailyStats.listCache = [];
  }
  return global.dailyStats;
}

function formatUser(jid) {
  return (jid || "").split("@")[0] || "؟";
}

function sortedGroups(stats) {
  return Object.entries(stats.groups || {})
    .filter(([, d]) => (d?.total || 0) > 0)
    .sort((a, b) => (b[1].total || 0) - (a[1].total || 0));
}

async function resolveGroupName(conn, gid) {
  try {
    const meta = await conn.groupMetadata(gid).catch(() => null);
    if (meta?.subject) return meta.subject;
  } catch {}
  return gid.split("@")[0];
}

async function sendGroupDetails(m, conn, gid, stats) {
  const data = stats.groups[gid];
  if (!data || !data.total) {
    return m.reply(`📭 لا توجد رسائل مسجّلة لهذا الجروب اليوم\n📅 ${stats.date}`);
  }

  const name = await resolveGroupName(conn, gid);
  const users = Object.entries(data.users || {}).sort((a, b) => b[1] - a[1]);
  const top = users.slice(0, 30);
  const medals = ["🥇", "🥈", "🥉"];
  const mentions = [];

  let text = `📊 *إحصائيات الجروب*\n`;
  text += `📍 ${name}\n`;
  text += `📅 من 12:00 ص — ${stats.date}\n`;
  text += `╭──────────────╮\n`;
  text += `│ 💬 الرسائل: *${data.total}*\n`;
  text += `│ 👥 المرسلين: *${users.length}*\n`;
  text += `╰──────────────╯\n\n`;
  text += `🏆 *ترتيب الأعضاء:*\n`;

  top.forEach(([jid, count], i) => {
    const medal = medals[i] || `*${i + 1}.*`;
    text += `${medal} @${formatUser(jid)} — *${count}*\n`;
    mentions.push(jid);
  });

  if (users.length > 30) text += `\n… و ${users.length - 30} عضو آخر`;
  text += `\n\n> 🕸 𝕴𝕿𝕬𝕮𝕳𝕴`;

  try {
    await conn.sendButton(
      m.chat,
      {
        bodyText: text,
        footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
        buttons: [
          {
            name: "quick_reply",
            params: { display_text: "🔙 قائمة الجروبات", id: ".احصائيات" },
          },
        ],
        mentions,
        newsletter: {
          name: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
          jid: "120363429927228603@newsletter",
        },
      },
      m
    );
  } catch {
    await conn.sendMessage(m.chat, { text, mentions }, { quoted: m });
  }
}

const run = async (m, { conn, args }) => {
  const stats = ensureStats();
  const a0 = (args?.[0] || "").toLowerCase();
  const a1 = args?.[1];

  if (a0 === "اختر" || a0 === "g" || a0 === "group") {
    const idx = parseInt(a1, 10);
    const cache = stats.listCache || [];
    if (Number.isNaN(idx) || idx < 0 || idx >= cache.length) {
      return m.reply("❌ اختيار غير صالح. أعد فتح القائمة:\n.احصائيات");
    }
    return sendGroupDetails(m, conn, cache[idx], stats);
  }

  if (a0 === "هنا" || a0 === "here" || a0 === "هذا") {
    if (!m.chat?.endsWith("@g.us")) {
      return m.reply("❌ هذا الخيار يعمل داخل الجروب فقط.");
    }
    return sendGroupDetails(m, conn, m.chat, stats);
  }

  const entries = sortedGroups(stats);
  if (!entries.length) {
    return m.reply(
      `📭 *لا توجد رسائل مسجّلة اليوم*\n📅 ${stats.date}\n\n` +
        `العدّ يبدأ بعد تشغيل البوت من أول رسالة في الجروبات.`
    );
  }

  stats.listCache = entries.map(([gid]) => gid);

  const named = [];
  for (let i = 0; i < entries.length && i < 50; i++) {
    const [gid, data] = entries[i];
    const name = await resolveGroupName(conn, gid);
    named.push({
      idx: i,
      name: String(name).slice(0, 40),
      total: data.total || 0,
      users: Object.keys(data.users || {}).length,
    });
  }

  const sections = [];
  for (let i = 0; i < named.length; i += 10) {
    const slice = named.slice(i, i + 10);
    sections.push({
      title: i === 0 ? "💬 الجروبات النشطة اليوم" : `💬 المزيد (${i + 1}–${i + slice.length})`,
      rows: slice.map((g) => ({
        title: `${g.name}`,
        description: `${g.total} رسالة — ${g.users} عضو`,
        id: `.احصائيات اختر ${g.idx}`,
      })),
    });
  }

  const buttons = [
    { name: "single_select", params: { title: "📋 اختر جروب", sections } },
  ];

  if (m.chat?.endsWith("@g.us") && stats.groups[m.chat]?.total) {
    buttons.unshift({
      name: "quick_reply",
      params: { display_text: "📍 إحصائيات هذا الجروب", id: ".احصائيات هنا" },
    });
  }

  const grand = entries.reduce((s, [, d]) => s + (d.total || 0), 0);
  const bodyText =
    `📊 *إحصائيات الرسائل اليوم*\n` +
    `📅 من 12:00 ص — *${stats.date}*\n` +
    `╭─────────────╮\n` +
    `│ 💬 المجموع: *${grand}* رسالة\n` +
    `│ 📍 الجروبات: *${entries.length}*\n` +
    `╰─────────────╯\n\n` +
    `⬇️ اختر جروباً من القائمة لعرض التفاصيل`;

  try {
    await conn.sendButton(
      m.chat,
      {
        bodyText,
        footerText: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
        buttons,
        mentions: [m.sender],
        newsletter: {
          name: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",
          jid: "120363429927228603@newsletter",
        },
      },
      m
    );
  } catch {
    let text = bodyText + `\n\n*الجروبات:*\n`;
    named.slice(0, 20).forEach((g) => {
      text += `• ${g.name} — ${g.total}\n  ↳ .احصائيات اختر ${g.idx}\n`;
    });
    await m.reply(text);
  }
};

run.command = ["احصائيات", "احصائيات_اليوم", "ستاتس", "stats", "daily"];
run.usage = ["احصائيات", "احصائيات هنا"];
run.category = "group";
run.desc = "إحصائيات رسائل الجروبات من 12 ص";

export default run;
