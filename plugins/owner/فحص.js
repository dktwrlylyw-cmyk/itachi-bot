import pidusage from 'pidusage';
import os from 'os';
import fs from 'fs';

const handler = async (m, { conn }) => {
    try {
        const stats = await pidusage(process.pid);
        
        // جلب رام البانل (Memory Limit)
        let memoryLimitMb;
        try {
            // المحاولة الأولى: لقراءة حدود الحاوية (البانل)
            const limit = fs.readFileSync('/sys/fs/cgroup/memory/memory.limit_in_bytes', 'utf8');
            memoryLimitMb = (parseInt(limit) / 1024 / 1024).toFixed(0);
        } catch {
            try {
                // المحاولة الثانية: للأنظمة الأحدث (cgroup v2)
                const limit = fs.readFileSync('/sys/fs/cgroup/memory.max', 'utf8');
                memoryLimitMb = limit.trim() === 'max' ? (os.totalmem() / 1024 / 1024).toFixed(0) : (parseInt(limit) / 1024 / 1024).toFixed(0);
            } catch {
                // لو فشل تماماً يرجع لرام السيرفر
                memoryLimitMb = (os.totalmem() / 1024 / 1024).toFixed(0);
            }
        }

        const ramUsed = (stats.memory / 1024 / 1024).toFixed(2);
        const ramPercentage = ((ramUsed / memoryLimitMb) * 100).toFixed(2);
        const cpuUsed = stats.cpu.toFixed(2);
        
        const uptime = process.uptime();
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const seconds = Math.floor(uptime % 60);

        let diagnostic = "𝐄𝐕𝐄𝐑𝐘𝐓𝐇𝐈𝐍𝐆 𝐈𝐒 𝐎𝐊𝐄𝐘 ✅";
        if (cpuUsed > 85) diagnostic = "𝐇𝐈𝐆𝐇 𝐂𝐏𝐔 𝐋𝐎𝐀𝐃 ⚠️";
        if (parseFloat(ramPercentage) > 90) diagnostic = "𝐌𝐄𝐌𝐎𝐑𝐘 𝐀𝐋𝐌𝐎𝐒𝐓 𝐅𝐔𝐋𝐋 ⚠️";

        const statusText = `
⌬━━━❲ ❄ 𝐒𝐘𝐒𝐓𝐄𝐌 𝐒𝐓𝐀𝐓𝐔𝐒 ❄ ❳━━━⌬
┃➤ 𝐂𝐏𝐔 : ${cpuUsed}%
┃➤ 𝐑𝐀𝐌 : ${ramUsed} MB / ${memoryLimitMb} MB (${ramPercentage}%)
┃➤ 𝐔𝐏𝐓𝐈𝐌𝐄 : ${hours}h ${minutes}m ${seconds}s
┃➤ 𝐏𝐋𝐀𝐓𝐅𝐎𝐑𝐌 : ${os.platform().toUpperCase()}
┃➤ 𝐃𝐈𝐀𝐆𝐍𝐎𝐒𝐈𝐒 : ${diagnostic}
⌬━━━❲ ❄ 𝐒𝐘𝐒𝐓𝐄𝐌 𝐒𝐓𝐀𝐓𝐔𝐒 ❄ ❳━━━⌬
> *🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸*`.trim();

        await m.reply(statusText);

    } catch (error) {
        console.error(error);
        m.reply('❌ Error fetching panel stats.');
    }
};

handler.help = ['فحص'];
handler.tags = ['info'];
handler.command = ['فحص'];
handler.owner = true; 

export default handler;