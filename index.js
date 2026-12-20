import { Client } from 'meowsab';

import { group, access } from "./system/control.js";

import UltraDB from "./system/UltraDB.js";

import sub from './sub.js';

import { startTelegramInstall } from './telegram_install.js';

/* =========== Client ========== */

const client = new Client({

  phoneNumber: "201146100465", // Bot number

  prefix: [".", "/", "!"],

  // يعمل مع الجميع (Public)

  owners: [

    {

      name: "itatchi",

      lid: "149920782758031@lid",

      jid: "201146100465@s.whatsapp.net"

    },

    {

      name: "itachi",

      lid: "100249418887355@lid",

      jid: "201146100465@s.whatsapp.net"

    },

    {

      name: "𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕",

      jid: "201121023077@s.whatsapp.net",

      lid: "88111673528503@lid"

    },

    {

      name: "عمر",

      jid: "249960405488@s.whatsapp.net",

      lid: "263251866693756@lid"

    },

    {

      name: "Yasin",

      jid: "33641990300@s.whatsapp.net",

      lid: "144401850482738@lid"

    },

    {

      name: "احمد",

      jid: "36308782706@s.whatsapp.net",

      lid: "26766957621407@lid"

    }

  ],

  settings: {

    noWelcome: false

  },

  commandsPath: "./plugins"

});

client.onGroupEvent(group);

client.onCommandAccess(access);

/* =========== Database ========== */

if (!global.db) {

  global.db = new UltraDB();

}

/* =========== Config ========== */

const { config } = client;

config.info = {

  nameBot: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",

  nameChannel: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",

  idChannel: "120363429927228603@newsletter",

  urls: {

    repo: "",

    api: "https://emam-api.web.id",

    channel: "https://whatsapp.com/channel/0029Vb82elIJkK7GCns06J00"

  },

  copyright: {

    pack: "🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸",

    author: "𝑰𝑻𝑨𝑪𝑯𝑰"

  },

  images: [

    "https://i.postimg.cc/zXdGH8Pd/Screenshot-20260923-144908.jpg",

    "https://i.postimg.cc/7LzHR7PG/Screenshot-20260923-144956.jpg",

    "https://i.postimg.cc/L6sHpG63/Screenshot-20260923-145054.jpg"

  ]

};

/* =========== Anti-Crash (log only, never exit) ========== */

process.on("uncaughtException", (e) => {
  if (e?.message?.includes("rate-overlimit")) return;
  console.error("💥 Uncaught Exception:", e);
});

process.on("unhandledRejection", (err) => {
  console.error("⚠️ Unhandled Rejection:", err);
});

setInterval(() => {
  const mem = process.memoryUsage();
  console.log(`📊 Memory: ${Math.round(mem.heapUsed / 1024 / 1024)}MB (RSS: ${Math.round(mem.rss / 1024 / 1024)}MB)`);
}, 5 * 60 * 1000);

/* =========== Start with Auto Restart ========== */

// SubBots + Telegram start only after the command system is ready (retries up to ~60s).
async function startExtras(tries = 0) {
  if (!client.commandSystem) {
    if (tries < 30) return setTimeout(() => startExtras(tries + 1), 2000);
    console.error("❌ commandSystem لم يجهز — SubBots/Telegram لم يبدأوا");
    return;
  }

  try {
    await sub(client);
    console.log("✅ SubBots تم تحميلها");
  } catch (err) {
    console.error("❌ خطأ في SubBots:", err?.message || err);
  }

  try {
    const tgCfg = (await import("./config.telegram.js")).default || {};
    const tgToken = String(process.env.TELEGRAM_BOT_TOKEN || tgCfg.token || "").trim();
    const tgAllowed = (process.env.TELEGRAM_ALLOWED_IDS
      ? process.env.TELEGRAM_ALLOWED_IDS.split(",")
      : tgCfg.allowedIds || []
    ).map((x) => String(x).trim()).filter(Boolean);
    if (tgToken) {
      console.log("🔄 جاري تشغيل بوت التيليجرام...");
      startTelegramInstall({ token: tgToken, allowedIds: tgAllowed });
    } else {
      console.warn("⚠️ Telegram متوقف: أضف TELEGRAM_BOT_TOKEN أو config.telegram.js");
    }
  } catch (err) {
    console.error("❌ خطأ في Telegram:", err?.message || err);
  }
}

let isStarting = false;

async function startBot() {
  if (isStarting) return;
  isStarting = true;

  try {
    console.log("🔄 جاري تشغيل البوت...");
    await client.start();
    setTimeout(() => startExtras(), 2000);
  } catch (err) {
    console.error("❌ خطأ في تشغيل البوت:", err?.message || err);
    console.log("⏳ إعادة المحاولة بعد 8 ثواني...");
    setTimeout(() => {
      isStarting = false;
      startBot();
    }, 8000);
    return;
  }

  isStarting = false;
}

startBot();
