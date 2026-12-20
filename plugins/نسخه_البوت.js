import { execSync } from "child_process";
import fs from "fs";

const handler = async (m, { conn }) => {
  try {
    const zipName = "gojobot.zip";
    if (fs.existsSync(zipName)) fs.unlinkSync(zipName);
    execSync(`zip -r "${zipName}" LICENSE index.js package.json plugins sub.js system -x "node_modules/*" "package-lock.json" "tmp/*"`);
    await conn.sendMessage(m.chat, { document: fs.readFileSync(zipName), mimetype: "application/zip", fileName: zipName }, { quoted: m });
    fs.unlinkSync(zipName);
    m.reply("✅ تم إرسال نسخة gojobot");
  } catch (error) {
    await m.reply("❌ " + error.message);
  }
};

handler.command = ["نسخه_البوت"];
handler.owner = true;
handler.usePrefix = false;
export default handler;