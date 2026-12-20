import { execSync } from "child_process";
import fs from "fs";

const handler = async (m, { conn }) => {
    try {
        const zipName = "plugins.zip";

        if (fs.existsSync(zipName)) fs.unlinkSync(zipName);

        execSync(`zip -r "${zipName}" plugins`);

        await conn.sendMessage(
            m.chat,
            {
                document: fs.readFileSync(zipName),
                mimetype: "application/zip",
                fileName: zipName,
            },
            { quoted: m }
        );

        fs.unlinkSync(zipName);
    } catch (error) {
        await m.reply("❌ " + error.message);
    }
};

handler.command = ["نسخه_بلاجنز"];
handler.owner = true;
handler.usePrefix = false;

export default handler;