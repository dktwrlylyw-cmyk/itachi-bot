import axios from 'axios';

const handler = async (m, { conn, text, args, command, bot }) => {
    try {
        const react = async (emoji) => {
            try { await conn.sendMessage(m.chat, { react: { text: emoji, key: m.key } }); } catch {}
        };

        if (!text) {
            await react('❌');
            return m.reply(`⚔️ *استخدام:*\n.${command} [رابط]`);
        }

        let url = text.trim();
        if (!url.startsWith('http')) url = 'https://' + url;

        try { 
            new URL(url); 
        } catch {
            await react('❌');
            return m.reply('❌ الرابط مش صحيح!');
        }

        await react('⏳');
        await m.reply('⏳ جاري جلب كود الموقع...');

        const response = await axios.get(url, {
            timeout: 15000,
            headers: { 'User-Agent': 'Mozilla/5.0' },
            maxRedirects: 5,
            validateStatus: (s) => s < 400,
        });

        const html = String(response.data);
        const sizeKB = (html.length / 1024).toFixed(1);

        await conn.sendMessage(m.chat, {
            document: Buffer.from(html, 'utf-8'),
            mimetype: 'text/plain',
            fileName: `source_${Date.now()}.txt`,
            caption: `✅ *كود المصدر*\n🌐 ${url}\n📦 ${sizeKB} KB\n✅ Status: ${response.status}`
        }, { quoted: m });

        await react('⚡');

    } catch (error) {
        try { await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }); } catch {}
        await m.reply("❌ " + (error.message || "حدث خطأ غير معروف"));
    }
};

handler.usage = ["سكرب"];
handler.category = "tools";
handler.command = ["سكرب", "scrape", "موقع"];

handler.admin = false;      
handler.botAdmin = false;   
handler.owner = false;      
handler.group = false;      
handler.usePrefix = true;   

export default handler;