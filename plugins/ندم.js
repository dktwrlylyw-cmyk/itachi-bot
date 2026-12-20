import fs from "fs";
import { join } from "path";

/* ========== إعدادات الأمر ========== */
const zarfConfig = {
  reaction: {
    status: true,
    emoji: "🔱"
  },
  group: {
    status: true,
    descStatus: true,
    newSubject: "『 🐦🐦』",
  },
  mention: {
    status: true,
    text: "𝑇𝐻𝐸 𝐺𝑅𝑂𝑈𝑃 𝐻𝐴𝑆 𝐵𝐸𝐸𝑁 𝐻𝐴𝐶𝐾𝐸𝐷!"
  },
  finalMessage: {
    status: true,
    text: `.. `
  },
  media: {
    status: false,
    image: join(process.cwd(), "media", "image.jpeg")
  },
  audio: {
    status: false,
    file: join(process.cwd(), "media", "AUDIO.mp3")
  },
  video: {
    status: false,
    file: join(process.cwd(), "media", "zarf.mp4")
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** استخراج الأرقام فقط من أي معرف JID أو LID */
const getNumber = (id) => {
  if (!id || typeof id !== "string") return "";
  return id.split("@")[0].split(":")[0].replace(/\D/g, "");
};

const handler = async (m, { conn }) => {
  if (!m.isGroup) return m.reply("❌ الأمر ده للجروبات بس.");
  if (!m.isOwner) return m.reply("🛡️️ الأمر ده للمطورين فقط.");

  const jid = m.chat;

  try {
    // 1. التفاعل بالأيموجي
    if (zarfConfig.reaction.status) {
      await m.react(zarfConfig.reaction.emoji).catch(() => {});
    }

    // استخراج أرقام الحماية (المنفذ + المطورين + البوت)
    const senderNum = getNumber(m.sender);
    const ownersNums = (conn?.config?.owners || []).map(o => getNumber(o.jid || o.lid || o)).filter(Boolean);
    const botNums = [
      getNumber(conn.user?.id),
      getNumber(conn.user?.jid),
      getNumber(conn.user?.lid)
    ].filter(Boolean);

    // 2. جلب الأعضاء وترقيتك وتنزيل البقية
    const meta = await conn.groupMetadata(jid);
    const members = meta.participants || [];

    let demoteList = [];
    let promoteList = [m.sender]; // إضافة كاتب الأمر دائماً للترقية

    for (const p of members) {
      const pNum = getNumber(p.id || p.jid) || getNumber(p.lid);
      if (!pNum) continue;

      const isSender = pNum === senderNum;
      const isOwner = ownersNums.includes(pNum);
      const isBot = botNums.includes(pNum);

      // تنزيل باقي المشرفين العاديين
      if (p.admin && !isBot && !isOwner && !isSender) {
        demoteList.push(p.id || p.jid);
      }

      // رفع المطورين إذا لم يكونوا مشرفين
      if (!p.admin && isOwner) {
        promoteList.push(p.id || p.jid);
      }
    }

    // تنفيذ الترقية والتنزيل
    if (promoteList.length) {
      await conn.groupParticipantsUpdate(jid, promoteList, "promote").catch(() => {});
    }
    if (demoteList.length) {
      await conn.groupParticipantsUpdate(jid, demoteList, "demote").catch(() => {});
    }

    // 3. قفل الجروب
    if (!meta.announce) {
      await conn.groupSettingUpdate(jid, "announcement").catch(() => {});
    }

    // 4. تغيير الاسم والوصف
    if (zarfConfig.group.status && zarfConfig.group.newSubject) {
      await conn.groupUpdateSubject(jid, zarfConfig.group.newSubject).catch(() => {});
    }
    if (zarfConfig.group.descStatus) {
      await conn.groupUpdateDescription(jid, zarfConfig.finalMessage.text).catch(() => {});
    }

    // 5. الصورة والإشارة والرسائل
    if (zarfConfig.media.status && fs.existsSync(zarfConfig.media.image)) {
      await conn.updateProfilePicture(jid, fs.readFileSync(zarfConfig.media.image)).catch(() => {});
    }
    if (zarfConfig.mention.status) {
      await conn.sendMessage(jid, {
        text: zarfConfig.mention.text,
        mentions: members.map((p) => p.id || p.jid).filter(Boolean)
      }).catch(() => {});
    }
    if (zarfConfig.finalMessage.status) {
      await conn.sendMessage(jid, { text: zarfConfig.finalMessage.text }).catch(() => {});
    }

    await sleep(1000);

    // 6. الطرد المضمون: جلب القائمة المحدثة وطرد من ليس مشرفاً فقط!
    const freshMeta = await conn.groupMetadata(jid).catch(() => meta);
    const freshMembers = freshMeta.participants || [];

    const toRemove = freshMembers
      .filter((p) => {
        const pNum = getNumber(p.id || p.jid) || getNumber(p.lid);
        const isSender = pNum === senderNum;
        const isOwner = ownersNums.includes(pNum);
        const isBot = botNums.includes(pNum);

        // طرد من ليس أدمن، مع استثناء المنفذ والمطورين والبوت حتى لو طرأت مشكلة في الرتبة
        return !p.admin && !isSender && !isOwner && !isBot;
      })
      .map((p) => p.id || p.jid);

    if (toRemove.length === 0) {
      return m.reply("⚠️ لا يوجد أعضاء عادية للطرد.");
    }

    // تنفيذ الطرد على دفعات
    const chunkSize = 5;
    for (let i = 0; i < toRemove.length; i += chunkSize) {
      const chunk = toRemove.slice(i, i + chunkSize);
      await conn.groupParticipantsUpdate(jid, chunk, "remove").catch(() => {});
      if (i + chunkSize < toRemove.length) await sleep(800);
    }

    await m.reply(`✅ تم طرد ${toRemove.length} عضو بنجاح.`);

  } catch (err) {
    console.error("[ندم] خطأ عام:", err);
    await m.reply("❌ حصل خطأ أثناء تنفيذ الأمر.");
  }
};

handler.command = ["تم"];
handler.usage = ["... "];
handler.category = "owner";
handler.owner = true;
handler.group = true;
handler.botAdmin = true;
handler.desc = "إنهاء المجموعة بالكامل (تغيير الاسم + الوصف + طرد الكل)";

export default handler;