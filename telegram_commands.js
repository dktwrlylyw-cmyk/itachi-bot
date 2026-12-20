/**
 * أوامر تيليجرام الإضافية (10 أوامر) — تستخدم نفس الـ API الذي تستخدمه إضافات واتساب.
 *
 *  1) /yt        تحميل فيديو يوتيوب (رابط أو اسم)
 *  2) /mp3       تحميل صوت يوتيوب (رابط أو اسم)
 *  3) /tiktok    تحميل فيديو تيك توك
 *  4) /fb        تحميل فيديو فيسبوك
 *  5) /dl        تحميل من انستا / تويتر / سناب / ثريدز / ساوندكلاود ...
 *  6) /spotify   تحميل أغنية من سبوتيفاي
 *  7) /lyrics    كلمات أغنية
 *  8) /ai        الذكاء الاصطناعي (GPT)
 *  9) /gemini    جيمناي (يحفظ سياق المحادثة)
 * 10) /file      تحميل ملف من MediaFire / Google Drive / Mega
 *
 * كل أمر له اسم عربي أيضاً (تيليجرام لا يعتبر الحروف العربية أمراً، لذلك نلتقطها بـ hears).
 */

const API_BASE = (process.env.ENGEZ_API_BASE || "https://engez.a7a.online/api/v1").replace(/\/+$/, "");
const MAX_FILE_BYTES = 45 * 1024 * 1024; // حد البوتات في تيليجرام 50MB — نترك هامش أمان
const API_TIMEOUT_MS = 90_000;
const DOWNLOAD_TIMEOUT_MS = 120_000;
const COOLDOWN_MS = 4_000; // لكل مستخدم
const MAX_CONCURRENT = 2; // تحميلات ثقيلة في نفس الوقت (حماية الذاكرة في الاستضافة)
const UA =
  "Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";

/* ========================== أدوات مساعدة ========================== */

class UserError extends Error {}

const geminiSessions = new Map(); // chatId -> sessionId
const cooldowns = new Map(); // userId -> timestamp
let running = 0;

function isHttpUrl(s) {
  try {
    const u = new URL(String(s).trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function extractUrl(text) {
  const m = String(text || "").match(/https?:\/\/[^\s]+/i);
  return m ? m[0] : null;
}

// لا نسمح بتحميل روابط داخلية (localhost / شبكات خاصة) حتى لو رجعها الـ API
function isSafePublicUrl(raw) {
  if (process.env.TG_ALLOW_LOCAL_MEDIA === "1") return isHttpUrl(raw); // للاختبار فقط
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return false;
    if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
    if (h === "::1" || h.startsWith("[::1") || h.startsWith("fc") || h.startsWith("fd")) return false;
    return true;
  } catch {
    return false;
  }
}

function cleanFileName(name, fallback) {
  const n = String(name || "").replace(/[\\/:*?"<>|\r\n]+/g, " ").trim().slice(0, 80);
  return n || fallback;
}

function splitText(text, size = 3900) {
  const out = [];
  let cur = "";
  for (const rawLine of String(text).split("\n")) {
    let line = rawLine;
    if (cur.length + line.length + 1 > size) {
      if (cur) out.push(cur);
      cur = "";
      while (line.length > size) {
        out.push(line.slice(0, size));
        line = line.slice(size);
      }
    }
    cur += line + "\n";
  }
  if (cur.trim()) out.push(cur);
  return out;
}

async function apiGet(path, params = {}, timeout = API_TIMEOUT_MS) {
  const url = new URL(API_BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(timeout), headers: { "User-Agent": UA, Accept: "application/json" } });
  } catch (e) {
    if (e?.name === "TimeoutError" || e?.name === "AbortError") throw new UserError("انتهت مهلة الاتصال بالسيرفر، حاول مرة ثانية.");
    throw new UserError("تعذر الاتصال بالسيرفر حالياً.");
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok || !data?.success) {
    const msg = data?.error || data?.message || data?.response?.error;
    if (res.status === 429) throw new UserError("السيرفر مشغول (طلبات كثيرة)، حاول بعد قليل.");
    throw new UserError(msg ? String(msg) : `فشل الطلب (${res.status || "؟"}).`);
  }
  return data;
}

async function downloadBuffer(url) {
  if (!isSafePublicUrl(url)) throw new UserError("رابط التحميل غير آمن.");
  let res;
  try {
    res = await fetch(url, {
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "*/*", "Accept-Language": "en-US,en;q=0.9" },
    });
  } catch {
    throw new UserError("فشل تحميل الملف من المصدر.");
  }
  if (!res.ok) throw new UserError(`المصدر رفض التحميل (${res.status}).`);
  const declared = Number(res.headers.get("content-length") || 0);
  if (declared && declared > MAX_FILE_BYTES) throw new TooBig(url, declared);

  // قراءة تدريجية مع حد أقصى للحجم (لا نحمّل ملفاً ضخماً في الذاكرة)
  const chunks = [];
  let total = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > MAX_FILE_BYTES) {
      try { await reader.cancel(); } catch {}
      throw new TooBig(url, total);
    }
    chunks.push(value);
  }
  return { buffer: Buffer.concat(chunks, total), mime: res.headers.get("content-type") || "" };
}

class TooBig extends Error {
  constructor(url, size) {
    super("too big");
    this.url = url;
    this.size = size;
  }
}

function mb(n) {
  return (n / 1024 / 1024).toFixed(1);
}

/** يرسل الملف؛ وإذا كان أكبر من حد تيليجرام يرسل رابط التحميل المباشر بدلاً منه */
async function sendMedia(ctx, kind, url, { caption, title, fileName } = {}) {
  try {
    const { buffer } = await downloadBuffer(url);
    const input = { source: buffer, filename: fileName };
    const extra = { caption: caption ? caption.slice(0, 1000) : undefined };
    if (kind === "video") await ctx.replyWithVideo(input, { ...extra, supports_streaming: true });
    else if (kind === "audio") await ctx.replyWithAudio(input, { ...extra, title: title ? title.slice(0, 64) : undefined });
    else await ctx.replyWithDocument(input, extra);
  } catch (e) {
    if (e instanceof TooBig) {
      await ctx.reply(`⚠️ الملف أكبر من حد تيليجرام (${mb(e.size)}MB > 50MB).\nحمّله مباشرة من هنا:\n${url}`);
      return;
    }
    throw e;
  }
}

async function typing(ctx, action = "typing") {
  try {
    await ctx.sendChatAction(action);
  } catch {
    /* ignore */
  }
}

/** غلاف موحّد: تحقق من الاستخدام + cooldown + حد التزامن + معالجة الأخطاء */
function guarded(name, { heavy = true, needsArg = true, usage }, fn) {
  return async (ctx, args) => {
    const input = String(args || "").trim();
    if (needsArg && !input) {
      return ctx.reply(`📌 الاستخدام:\n${usage}`);
    }

    const uid = String(ctx.from?.id ?? ctx.chat?.id ?? "0");
    const now = Date.now();
    const last = cooldowns.get(uid) || 0;
    if (now - last < COOLDOWN_MS) {
      return ctx.reply("⏳ انتظر ثواني قليلة قبل الأمر التالي.");
    }
    cooldowns.set(uid, now);
    if (cooldowns.size > 5000) {
      for (const [k, t] of cooldowns) if (now - t > 60_000) cooldowns.delete(k);
    }

    if (heavy && running >= MAX_CONCURRENT) {
      return ctx.reply("🚦 السيرفر مشغول بتحميلات أخرى، أعد المحاولة بعد لحظات.");
    }

    if (heavy) running++;
    try {
      await fn(ctx, input);
    } catch (e) {
      const msg = e instanceof UserError ? e.message : e?.description || e?.message || "خطأ غير معروف";
      if (!(e instanceof UserError)) console.error(`❌ [Telegram:${name}]`, e?.stack || e);
      try {
        await ctx.reply(`❌ ${String(msg).slice(0, 300)}`);
      } catch {
        /* ignore */
      }
    } finally {
      if (heavy) running--;
    }
  };
}

/* ========================== يوتيوب ========================== */

function youtubeIdFromUrl(u) {
  const m = String(u).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([0-9A-Za-z_-]{11})/);
  return m ? m[1] : null;
}

async function resolveYoutube(input) {
  const url = extractUrl(input);
  if (url) {
    const id = youtubeIdFromUrl(url);
    if (!id) throw new UserError("رابط يوتيوب غير صحيح.");
    return { id, url: `https://youtube.com/watch?v=${id}`, title: null };
  }
  const data = await apiGet("/search/youtube", { q: input }, 30_000);
  const first = (data.results || [])[0];
  if (!first?.id) throw new UserError("ما لقيت نتائج لهذا البحث.");
  return { id: first.id, url: `https://youtube.com/watch?v=${first.id}`, title: first.title || null };
}

function pickDownload(payload) {
  const r = payload?.response || payload?.data || {};
  const dl = r.download_url || r.downloadUrl || r.url;
  if (!dl || !isHttpUrl(dl)) return null;
  return { url: dl, title: r.title || null };
}

async function fetchYoutubeFile(url, type) {
  const attempts = [
    () => apiGet("/download/youtubev2", { url, type }),
    () => apiGet("/download/ytdl", { url, type, quality: type === "audio" ? "128" : "360" }),
    () => apiGet("/download/youtube", { url, type, quality: type === "audio" ? "128" : "360" }),
  ];
  let lastErr = null;
  for (const run of attempts) {
    try {
      const picked = pickDownload(await run());
      if (picked) return picked;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr instanceof UserError ? lastErr : new UserError("تعذر تحميل هذا الفيديو الآن.");
}

async function cmdYoutube(ctx, input, type) {
  await typing(ctx, type === "audio" ? "upload_voice" : "upload_video");
  const info = await resolveYoutube(input);
  const wait = await ctx.reply(`⏳ جاري التحميل${info.title ? `: ${info.title}` : "..."}`);
  const file = await fetchYoutubeFile(info.url, type);
  const title = file.title || info.title || "YouTube";
  await sendMedia(ctx, type === "audio" ? "audio" : "video", file.url, {
    caption: `🎬 ${title}`,
    title,
    fileName: cleanFileName(title, "youtube") + (type === "audio" ? ".mp3" : ".mp4"),
  });
  try { await ctx.deleteMessage(wait?.message_id); } catch {}
}

/* ========================== باقي الأوامر ========================== */

async function cmdTikTok(ctx, input) {
  const url = extractUrl(input);
  if (!url || !/tiktok\.com|vt\.tiktok/i.test(url)) throw new UserError("أرسل رابط تيك توك صحيح.");
  await typing(ctx, "upload_video");
  const data = await apiGet("/download/tiktok", { url });
  if (!data.videoUrl || !isHttpUrl(data.videoUrl)) throw new UserError("ما لقيت فيديو في هذا الرابط.");
  const info = data.info || {};
  const caption = [
    "🎵 TikTok",
    info.author?.username ? `👤 @${info.author.username}` : null,
    info.desc ? `📝 ${String(info.desc).slice(0, 200)}` : null,
  ].filter(Boolean).join("\n");
  await sendMedia(ctx, "video", data.videoUrl, { caption, fileName: "tiktok.mp4" });
}

async function cmdFacebook(ctx, input) {
  const url = extractUrl(input);
  if (!url || !/facebook\.com|fb\.com|fb\.watch/i.test(url)) throw new UserError("أرسل رابط فيديو فيسبوك صحيح.");
  await typing(ctx, "upload_video");
  const data = await apiGet("/download/facebook", { url });
  const videoUrl = data.response?.hd || data.response?.sd;
  if (!videoUrl || !isHttpUrl(videoUrl)) throw new UserError("لا يوجد رابط فيديو قابل للتحميل.");
  await sendMedia(ctx, "video", videoUrl, { caption: "📥 Facebook", fileName: "facebook.mp4" });
}

async function cmdUniversal(ctx, input) {
  const url = extractUrl(input);
  if (!url) throw new UserError("أرسل رابطاً صحيحاً (انستا، تويتر، سناب، ثريدز، ساوندكلاود...).");
  if (/youtube\.com|youtu\.be/i.test(url)) throw new UserError("لروابط يوتيوب استخدم /yt أو /mp3.");
  await typing(ctx, "upload_video");
  const data = await apiGet("/download/all", { url });
  const medias = Array.isArray(data.response?.medias) ? data.response.medias : [];
  const media = medias.find((m) => m?.type === "video" && isHttpUrl(m.url)) || medias.find((m) => isHttpUrl(m?.url));
  if (!media) throw new UserError("لا توجد ميديا متاحة لهذا الرابط.");
  const title = data.response?.title || "تم التحميل";
  const kind = media.type === "video" ? "video" : media.type === "audio" ? "audio" : "document";
  await sendMedia(ctx, kind, media.url, {
    caption: `✅ ${title}${media.quality ? `\n📊 ${media.quality}` : ""}`,
    title,
    fileName: cleanFileName(title, "media") + (kind === "video" ? ".mp4" : kind === "audio" ? ".mp3" : ""),
  });
}

async function cmdSpotify(ctx, input) {
  const url = extractUrl(input);
  if (!url || !/spotify\.com/i.test(url)) throw new UserError("أرسل رابط أغنية من سبوتيفاي.");
  await typing(ctx, "upload_voice");
  const data = await apiGet("/download/spotify", { url });
  const r = data.response || {};
  if (!r.downloadUrl || !isHttpUrl(r.downloadUrl)) throw new UserError("فشل تحميل الأغنية.");
  const title = r.title || "Spotify";
  await sendMedia(ctx, "audio", r.downloadUrl, {
    caption: `🎧 ${title}${r.artist ? `\n🎤 ${r.artist}` : ""}`,
    title,
    fileName: cleanFileName(title, "spotify") + ".mp3",
  });
}

async function cmdLyrics(ctx, input) {
  await typing(ctx);
  const data = await apiGet("/tools/lyrics", { query: input }, 30_000);
  const r = data.response || {};
  if (!r.lyrics) throw new UserError("لم أجد كلمات لهذه الأغنية.");
  const head = `🎵 ${r.title || input}${r.artist ? `\n🎤 ${r.artist}` : ""}\n──────────\n\n`;
  for (const part of splitText(head + r.lyrics)) await ctx.reply(part);
}

async function cmdAi(ctx, input) {
  await typing(ctx);
  const data = await apiGet("/ai/gpt", { q: input }, 120_000);
  const r = data.response || {};
  if (r.success === false) throw new UserError(r.error || "فشل الحصول على الرد.");
  const text = r.result?.message || r.raw || "لا يوجد رد.";
  for (const part of splitText(String(text))) await ctx.reply(part);
}

async function cmdGemini(ctx, input) {
  await typing(ctx);
  const chatId = String(ctx.chat?.id ?? "0");
  const data = await apiGet("/ai/gemini", { q: input, sessionId: geminiSessions.get(chatId) }, 90_000);
  const r = data.response || {};
  if (r.sessionId) {
    geminiSessions.set(chatId, r.sessionId);
    if (geminiSessions.size > 2000) geminiSessions.delete(geminiSessions.keys().next().value);
  }
  const text = r.reply || "لا يوجد رد.";
  for (const part of splitText(`🤖 ${text}`)) await ctx.reply(part);
}

async function cmdFile(ctx, input) {
  const url = extractUrl(input);
  if (!url) throw new UserError("أرسل رابط MediaFire أو Google Drive أو Mega.");
  let source;
  if (/mediafire\.com/i.test(url)) source = "mediafire";
  else if (/drive\.google\.com|docs\.google\.com/i.test(url)) source = "gdrive";
  else if (/mega\.nz|mega\.io/i.test(url)) source = "mega";
  else throw new UserError("المصادر المدعومة: MediaFire / Google Drive / Mega.");
  await typing(ctx, "upload_document");
  const data = await apiGet("/download/multi", { source, url }, 120_000);
  const r = data.response || {};
  if (!r.downloadUrl || !isHttpUrl(r.downloadUrl)) throw new UserError("فشل جلب رابط التحميل.");
  const name = cleanFileName(r.fileName, `file.${r.ext || "bin"}`);
  await sendMedia(ctx, "document", r.downloadUrl, {
    caption: `📁 ${name}${r.fileSize ? `\n📊 ${r.fileSize}` : ""}`,
    fileName: name,
  });
}

/* ========================== التسجيل ========================== */

export const EXTRA_COMMANDS = [
  { names: ["yt", "يوتيوب", "فيديو"], description: "تحميل فيديو يوتيوب (رابط أو اسم)", usage: "/yt <رابط أو اسم الفيديو>", run: (c, i) => cmdYoutube(c, i, "video") },
  { names: ["mp3", "اغنية", "صوت"], description: "تحميل صوت يوتيوب (رابط أو اسم)", usage: "/mp3 <رابط أو اسم الأغنية>", run: (c, i) => cmdYoutube(c, i, "audio") },
  { names: ["tiktok", "tt", "تيك"], description: "تحميل فيديو تيك توك", usage: "/tiktok <رابط تيك توك>", run: cmdTikTok },
  { names: ["fb", "فيسبوك"], description: "تحميل فيديو فيسبوك", usage: "/fb <رابط فيسبوك>", run: cmdFacebook },
  { names: ["dl", "تحميل"], description: "تحميل من انستا/تويتر/سناب/ثريدز/ساوندكلاود", usage: "/dl <رابط>", run: cmdUniversal },
  { names: ["spotify", "سبوتيفاي"], description: "تحميل أغنية من سبوتيفاي", usage: "/spotify <رابط الأغنية>", run: cmdSpotify },
  { names: ["lyrics", "كلمات"], description: "كلمات أغنية", usage: "/lyrics <اسم الأغنية>", run: cmdLyrics, heavy: false },
  { names: ["ai", "gpt", "ذكاء"], description: "اسأل الذكاء الاصطناعي", usage: "/ai <سؤالك>", run: cmdAi, heavy: false },
  { names: ["gemini", "جيمناي"], description: "جيمناي (يتذكر المحادثة)", usage: "/gemini <سؤالك>", run: cmdGemini, heavy: false },
  { names: ["file", "ملف"], description: "تحميل ملف من MediaFire/Drive/Mega", usage: "/file <رابط الملف>", run: cmdFile },
];

const isLatin = (s) => /^[a-z0-9_]{1,32}$/i.test(s);

/** يلتقط نص الأمر: "/cmd@bot args" → args */
export function parseArgs(text) {
  const m = String(text || "").match(/^\/[^\s@]+(?:@\w+)?\s*([\s\S]*)$/u);
  return m ? m[1].trim() : "";
}

/**
 * يسجّل الأوامر العشرة على بوت Telegraf.
 * الأسماء اللاتينية عبر bot.command، والعربية عبر bot.hears لأن تيليجرام لا يعرّفها كأمر.
 */
export function registerExtraCommands(bot) {
  for (const def of EXTRA_COMMANDS) {
    const handler = guarded(def.names[0], { heavy: def.heavy !== false, usage: def.usage }, def.run);
    const latin = def.names.filter(isLatin);
    const other = def.names.filter((n) => !isLatin(n));
    if (latin.length) bot.command(latin, (ctx) => handler(ctx, parseArgs(ctx.message?.text)));
    if (other.length) {
      const re = new RegExp(`^/(?:${other.join("|")})(?:@\\w+)?(?:\\s|$)`, "u");
      bot.hears(re, (ctx) => handler(ctx, parseArgs(ctx.message?.text)));
    }
  }
  return EXTRA_COMMANDS.length;
}

/** قائمة الأوامر الظاهرة في تيليجرام (أسماء لاتينية فقط) */
export function telegramMenu() {
  return EXTRA_COMMANDS.map((d) => ({ command: d.names.find(isLatin), description: d.description.slice(0, 256) }));
}

export function helpText() {
  return EXTRA_COMMANDS.map((d, i) => `${i + 1}. ${d.usage}\n   ${d.description}`).join("\n");
}

export default registerExtraCommands;
