/**
 * تنصيب البوتات الفرعية عبر تيليجرام
 * يستخدم نفس نظام SubBots الموجود في واتساب
 *
 * الأوامر:
 *   /start          — رسالة الترحيب
 *   /تنصيب          — بدء التنصيب (أو /install)
 *   /رقم 201234567890 — إرسال الرقم مباشرة
 *   /إلغاء          — إلغاء العملية الجارية
 */

import { Telegraf, Markup } from "telegraf";
import { registerExtraCommands, telegramMenu, helpText } from "./telegram_commands.js";

const BOT_NAME = "🕸 𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿 🕸";
const PAIR_TIMEOUT_MS = 120_000;

/** جلسات المستخدمين على تيليجرام: chatId -> state */
const sessions = new Map();

function cleanPhone(raw) {
  return String(raw || "")
    .replace(/[+\s\-()]/g, "")
    .replace(/^00/, "");
}

function isValidPhone(num) {
  return /^\d{8,15}$/.test(num);
}

function clearSession(chatId) {
  const s = sessions.get(chatId);
  if (s?.timeout) clearTimeout(s.timeout);
  if (s?.cleanup) s.cleanup();
  sessions.delete(chatId);
}

/**
 * @param {object} options
 * @param {string} options.token - توكن بوت تيليجرام من BotFather
 * @param {string[]} [options.allowedIds] - اختياري: قائمة chat id المسموح لهم (فارغ = الجميع)
 */
export function startTelegramInstall({ token, allowedIds = [] }) {
  const t = String(token || "").trim();
  if (!t || t === "ضع_التوكن_هنا" || t.includes("YOUR_TOKEN")) {
    console.warn("⚠️ [Telegram] لم يُضبط TELEGRAM_BOT_TOKEN — تم تخطي بوت التيليجرام");
    return null;
  }

  const bot = new Telegraf(t);
  const allowSet = new Set(allowedIds.map(String).filter(Boolean));

  const guard = async (ctx, next) => {
    if (allowSet.size && !allowSet.has(String(ctx.from?.id))) {
      return ctx.reply("🚫 غير مصرح لك باستخدام هذا البوت.");
    }
    return next();
  };

  bot.use(guard);

  bot.start(async (ctx) => {
    await ctx.reply(
      `مرحباً 👋\n\n` +
        `أنت في نظام تنصيب *${BOT_NAME}*\n\n` +
        `من هنا تطلب كود ربط واتساب، ثم تدخله في هاتفك.\n\n` +
        `الأوامر:\n` +
        `• /install — بدء التنصيب\n` +
        `• /number 201234567890 — تنصيب برقمك مباشرة\n` +
        `• /cancel — إلغاء العملية\n\n` +
        `الرقم يجب أن يكون بكود الدولة بدون + أو أصفار زائدة.\n` +
        `مثال مصر: 2010xxxxxxxx`,
      { parse_mode: "Markdown" }
    );
    await ctx.reply("🎯 أوامر إضافية:\n\n" + helpText());
  });

  const onInstall = async (ctx) => {
    if (global.db?.noSub) {
      return ctx.reply("المطور قافل التنصيب حالياً.");
    }
    if (!global.subBots) {
      return ctx.reply("❌ نظام البوتات الفرعية غير جاهز بعد. حاول بعد لحظات.");
    }

    sessions.set(ctx.chat.id, { step: "await_phone" });
    await ctx.reply(
      "📱 أرسل رقم الواتساب الذي تريد تنصيب البوت عليه.\n\n" +
        "مثال:\n`201012345678`\n\n" +
        "بدون + أو مسافات، مع كود الدولة.",
      { parse_mode: "Markdown", ...Markup.forceReply() }
    );
  };
  bot.command(["install", "pair"], onInstall);
  bot.hears(/^\/(?:تنصيب)(?:@\w+)?(?:\s|$)/u, onInstall);

  const onNumber = async (ctx) => {
    const text = ctx.message?.text || "";
    const parts = text.trim().split(/\s+/);
    const raw = parts[1];
    if (!raw) {
      return ctx.reply("مثال:\n/رقم 201012345678");
    }
    return beginInstall(ctx, raw);
  };
  bot.command(["number"], onNumber);
  bot.hears(/^\/(?:رقم)(?:@\w+)?(?:\s|$)/u, onNumber);

  const onCancel = async (ctx) => {
    if (!sessions.has(ctx.chat.id)) {
      return ctx.reply("لا توجد عملية جارية.");
    }
    clearSession(ctx.chat.id);
    await ctx.reply("✅ تم إلغاء العملية.");
  };
  bot.command(["cancel"], onCancel);
  bot.hears(/^\/(?:إلغاء|الغاء)(?:@\w+)?(?:\s|$)/u, onCancel);

  // الأوامر العشرة الإضافية (تحميل/ذكاء اصطناعي...) — لازم قبل bot.on("text")
  registerExtraCommands(bot);

  bot.on("text", async (ctx) => {
    const chatId = ctx.chat.id;
    const session = sessions.get(chatId);
    if (!session || session.step !== "await_phone") return;

    const raw = ctx.message.text.trim();
    if (raw.startsWith("/")) return;
    return beginInstall(ctx, raw);
  });

  async function beginInstall(ctx, rawPhone) {
    if (global.db?.noSub) {
      return ctx.reply("المطور قافل التنصيب حالياً.");
    }

    const sub = global.subBots;
    if (!sub) {
      return ctx.reply("❌ نظام البوتات الفرعية غير متاح حالياً.");
    }

    const num = cleanPhone(rawPhone);
    if (!isValidPhone(num)) {
      return ctx.reply(
        "⚠️ رقم غير صالح.\nأرسل الرقم مع كود الدولة بدون +.\nمثال: `201012345678`",
        { parse_mode: "Markdown" }
      );
    }

    clearSession(ctx.chat.id);

    const statusMsg = await ctx.reply(`⏳ جاري تجهيز التنصيب للرقم *${num}*...`, {
      parse_mode: "Markdown",
    });

    const state = {
      step: "pairing",
      uid: null,
      pairDone: false,
      resolved: false,
      pending: null,
      cleanup: null,
      timeout: null,
    };

    const cleanup = () => {
      sub.off("pair", handlers.pair);
      sub.off("ready", handlers.ready);
      sub.off("error", handlers.error);
    };
    state.cleanup = cleanup;

    const handlers = {
      pair: async (id, code) => {
        if (state.pairDone) return;
        if (!state.uid) {
          state.pending = { id, code };
          return;
        }
        if (id !== state.uid) return;
        state.pairDone = true;
        await sendPairCode(ctx, num, code, statusMsg.message_id);
      },
      ready: async (id) => {
        if (id !== state.uid || state.resolved) return;
        state.resolved = true;
        clearSession(ctx.chat.id);
        await ctx.reply(
          `✅ *تم الاتصال بنجاح*\n\n📱 الرقم: \`${num}\`\nالبوت جاهز للاستخدام على واتساب.`,
          { parse_mode: "Markdown" }
        );
      },
      error: async (id, err) => {
        if (id !== state.uid || state.resolved) return;
        state.resolved = true;
        clearSession(ctx.chat.id);
        await ctx.reply(
          `❌ فشل الاقتران\n\n📱 ${num}\n⚠️ ${err?.message || "خطأ غير معروف"}`
        );
      },
    };

    sub.on("pair", handlers.pair);
    sub.on("ready", handlers.ready);
    sub.on("error", handlers.error);

    sessions.set(ctx.chat.id, state);

    try {
      state.uid = await sub.add(num);

      if (state.pending?.id === state.uid && !state.pairDone) {
        state.pairDone = true;
        await sendPairCode(ctx, num, state.pending.code, statusMsg.message_id);
      }

      state.timeout = setTimeout(async () => {
        if (state.resolved) return;
        state.resolved = true;
        clearSession(ctx.chat.id);
        await ctx.reply(
          state.pairDone
            ? `⏰ تم إرسال الكود لكن لم يتم تأكيد الاتصال خلال دقيقتين.\nتأكد من إدخال الكود في واتساب ثم حاول مرة أخرى إن لزم.`
            : `⏰ لم يصل كود الاقتران خلال دقيقتين.\nجرّب /تنصيب مرة أخرى.`
        );
      }, PAIR_TIMEOUT_MS);
    } catch (error) {
      clearSession(ctx.chat.id);
      await ctx.reply(`❌ ${error?.message || error}`);
    }
  }

  async function sendPairCode(ctx, num, code, statusMsgId) {
    const text =
      `🔐 *كود الربط جاهز*\n\n` +
      `📱 الرقم: \`${num}\`\n` +
      `🔑 الكود: \`${code}\`\n\n` +
      `*طريقة الربط:*\n` +
      `① افتح واتساب على هاتفك\n` +
      `② الإعدادات ← الأجهزة المرتبطة\n` +
      `③ ربط جهاز ← ربط برقم الهاتف\n` +
      `④ أدخل الكود أعلاه\n\n` +
      `سيصل إشعار هنا عند نجاح الاتصال.`;

    try {
      if (statusMsgId) {
        await ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, undefined, text, {
          parse_mode: "Markdown",
          ...Markup.inlineKeyboard([
            [Markup.button.copyText("📋 نسخ الكود", code)],
          ]),
        });
      } else {
        await ctx.reply(text, {
          parse_mode: "Markdown",
          ...Markup.inlineKeyboard([
            [Markup.button.copyText("📋 نسخ الكود", code)],
          ]),
        });
      }
    } catch {
      // بعض إصدارات تيليجرام لا تدعم copyText — أرسل بدون زر
      await ctx.reply(text, { parse_mode: "Markdown" });
    }
  }

  bot.catch((err) => {
    console.error("❌ [Telegram]", err?.message || err);
  });

  let stopped = false;
  const launchWithRetry = async (attempt = 1) => {
    try {
      // In Telegraf 4 launch() only resolves when the bot stops, so the "running" log goes in onLaunch.
      await bot.launch({ dropPendingUpdates: true }, () => {
        console.log("✅ [Telegram] بوت التنصيب يعمل");
        bot.telegram
          .setMyCommands([
            { command: "start", description: "رسالة الترحيب" },
            { command: "install", description: "تنصيب بوت واتساب برقمك" },
            { command: "number", description: "تنصيب مباشر: /number 2010xxxxxxx" },
            { command: "cancel", description: "إلغاء العملية" },
            ...telegramMenu(),
          ])
          .catch((e) => console.warn("⚠️ [Telegram] setMyCommands:", e?.message || e));
      });
    } catch (err) {
      if (stopped) return;
      const msg = err?.message || String(err);
      console.error("❌ [Telegram] فشل التشغيل:", msg);
      if (/401|Unauthorized/i.test(msg)) {
        console.error("⚠️ [Telegram] التوكن غير صالح — اعمل توكن جديد من @BotFather");
        return;
      }
      const delay = Math.min(60_000, 5_000 * attempt);
      console.log(`⏳ [Telegram] إعادة المحاولة بعد ${delay / 1000} ثانية...`);
      setTimeout(() => launchWithRetry(attempt + 1), delay);
    }
  };
  launchWithRetry();

  const stop = () => {
    stopped = true;
    try { bot.stop("shutdown"); } catch {}
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);

  return bot;
}

export default startTelegramInstall;
