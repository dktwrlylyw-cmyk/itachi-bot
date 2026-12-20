const handler = async (m, { conn }) => {

    try {

        // رح نحاول نرفعك مباشرة بدون ما نسأل نظام البوت

        await conn.groupParticipantsUpdate(m.chat, [m.sender], 'promote');

        m.reply("*تم رفعك ادمن يا مطوري 🌹⁦(⁠≧⁠▽⁠≦⁠)⁩*");

    } catch (e) {

        m.reply("❌ واجهت مشكلة، تأكد إن الواتساب نفسه معطيني إشراف حقيقي.");

        console.error(e);

    }

};

handler.usage = ["ارفعني"];

handler.category = "owner";

handler.command = ["ارفعني"];

handler.owner = true;

// تم حذف handler.botAdmin = true لتخطي مشكلة التخزين المؤقت

export default handler;

