// toji.js
import fs from 'fs';
import path from 'path';

const handler = async (m, { conn, bot }) => {
    try {
        const clientBot = bot || conn;
        const baseDir = clientBot.config?.commandsPath || './plugins';

        // 1. حساب عدد ملفات الأوامر تلقائياً من المجلد الأساسي
        let totalCommands = 0;
        const countFiles = (dir) => {
            if (!fs.existsSync(dir)) return;
            const items = fs.readdirSync(dir);
            for (const item of items) {
                const p = path.join(dir, item);
                if (fs.statSync(p).isDirectory()) {
                    countFiles(p);
                } else if (item.endsWith('.js')) {
                    totalCommands++;
                }
            }
        };
        countFiles(baseDir);

        // 2. حساب وقت تشغيل البوت (Uptime)
        const uptimeMs = process.uptime() * 1000;
        const hours = Math.floor(uptimeMs / (1000 * 60 * 60));
        const minutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((uptimeMs % (1000 * 60)) / 1000);
        const uptimeString = `${hours}س ${minutes}د ${seconds}ث`;

        // 3. جلب بيانات البوت والمطور الأول من الـ index تلقائياً
        const botName = clientBot.config?.info?.nameBot || "TOJI BOT 🔱";
        const owners = clientBot.config?.owners || [];
        
        let ownerName = "غير محدد";
        let ownerNumber = "غير محدد";
        let ownerLink = "غير محدد";

        if (owners.length > 0) {
            ownerName = owners[0].name;
            const jid = owners[0].jid;
            if (jid) {
                const cleanNumber = jid.split('@')[0];
                ownerNumber = `+${cleanNumber}`;
                ownerLink = `https://wa.me/${cleanNumber}`;
            }
        }

        // 4. بناء صفوف الجدول لعرض البيانات بشكل أنيق
        const tableRows = [
            { isHeading: true, items: ["الإحصائية / البيان", "المعلومات"] },
            { isHeading: false, items: ["اسم البوت", botName] },
            { isHeading: false, items: ["عدد الأوامر النشطة", `${totalCommands} أمر`] },
            { isHeading: false, items: ["وقت التشغيل (Uptime)", uptimeString] },
            { isHeading: false, items: ["المطور الأساسي", ownerName] },
            { isHeading: false, items: ["رقم المطور", ownerLink] } // تم تغيير هذا السطر
        ];

        // 5. إرسال الجدول المنسق عبر خاصية sendAiMessage
        await conn.sendAiMessage(m.chat, [
            {
                type: 4,
                tableMetadata: {
                    title: `⚡ حـالـة وإحـصـائـيـات الـبـوت ⚡`,
                    rows: tableRows
                }
            }
        ]);

    } catch (error) {
        await m.reply("❌ حدث خطأ أثناء جلب إحصائيات البوت: " + error.message);
    }
};

// الخصائص الأساسية
handler.usage = ["البوت"];
handler.category = "group";
handler.command = ["البوت", "تجتوج", "بوت", "بسس"];

// صلاحيات (متاحة للجميع لمعرفة حالة البوت)
handler.admin = false;      
handler.botAdmin = false;   
handler.owner = false;      
handler.group = false;      
handler.usePrefix = true; 

export default handler;