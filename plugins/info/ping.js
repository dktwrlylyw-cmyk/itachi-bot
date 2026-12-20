import os from 'os';
import fs from 'fs';
import axios from 'axios';

const handler = async (m, { conn }) => {
    const start = Date.now();

    // 1. إرسال رسالة البداية (بدون صورة) وحفظ معلوماتها لتعديلها لاحقاً
    const { key } = await conn.sendMessage(m.chat, { 
        text: '📶 *جـاري فـحـص حـالـة الـبـوت...*' 
    }, { quoted: m });

    // ⚡ حساب وقت التنفيذ
    const end = Date.now();
    const executionTime = end - start;

    // حساب الـ Uptime
    const uptime = process.uptime();
    const h = Math.floor(uptime / 3600);
    const mnt = Math.floor((uptime % 3600) / 60);
    const s = Math.floor(uptime % 60);

    // الوقت والتاريخ (بتوقيت مصر)
    const now = new Date();
    const localTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const time = localTime.toTimeString().split(' ')[0];
    const date = localTime.toISOString().split('T')[0];

    // الرامات
    const used = process.memoryUsage();
    const ram = (used.heapUsed / 1024 / 1024).toFixed(2);
    const ramTotal = (os.totalmem() / 1024 / 1024).toFixed(2);

    // استهلاك المعالج
    const cpu = os.loadavg()[0].toFixed(2);

    // حجم ملفات البوت
    let sizeMB = 0;
    try {
        const getSize = (dir) => {
            let total = 0;
            const files = fs.readdirSync(dir);
            for (const file of files) {
                const path = `${dir}/${file}`;
                const stat = fs.statSync(path);
                if (stat.isDirectory()) total += getSize(path);
                else total += stat.size;
            }
            return total;
        };
        sizeMB = (getSize('./') / 1024 / 1024).toFixed(2);
    } catch {}

    // فحص الشبكة
    let netStatus = "🟢 Online";
    let netPing = 0;
    try {
        const netStart = Date.now();
        await axios.get('https://www.google.com');
        netPing = Date.now() - netStart;
        if (netPing > 500) netStatus = "🟡 Slow";
        if (netPing > 1000) netStatus = "🔴 Poor";
    } catch {
        netStatus = "🔴 Offline";
    }

    let emoji = '🟢';
    if (executionTime > 500) emoji = '🟡';
    if (executionTime > 1000) emoji = '🔴';

    // 📊 تجهيز النص النهائي
    const finalStats = `
*🛜  Bot Status  🛜*
*~🕸────────〘 🔱 〙────────🕸~*

⏱️ Execution Time: *${executionTime}ms* ${emoji}
📊 Status: *${executionTime < 200 ? 'Excellent' : executionTime < 500 ? 'Good' : 'Moderate'}* ✅
🌐 Network: *${netStatus}*
📡 Ping: *${netPing}ms*
🧠 CPU Load: *${cpu}*
💾 RAM: *${ram} / ${ramTotal} MB*
⚙️ Uptime: *${h}h ${mnt}m ${s}s*
📦 Bot Size: *${sizeMB} MB*
🕒 Time: *${time}*
📅 Date: *${date}*

*~🕸────────〘⚜️〙────────🕸~*
> 🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸`;

    // 2. تعديل الرسالة الأولى بدلاً من إرسال واحدة جديدة
    await conn.sendMessage(m.chat, { 
        text: finalStats, 
        edit: key 
    });
};

handler.command = ["بنج", "ping", "speed"];
handler.usage = ["بنج"];
handler.category = "info";

export default handler;
