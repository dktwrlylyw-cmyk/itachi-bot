// ميزه ميتا في واتساب . حقوق توجي . لا تسرق

const handler = async (m, { conn }) => {
    try {
        await conn.groupParticipantsUpdate(
            m.chat,
            ["867051314767696@bot"],
            "add"
        );

        await m.reply("تم اضافه Meta AI / حقوق توجي بوت 🔱");
    } catch (error) {
        await m.reply("❌ " + error.message);
    }
};

// الخصائص الأساسية
handler.usage = ["addmetaai"];
handler.category = "group";
handler.command = ["addmetaai"];

// الأمر متاح لأي عضو داخل المجموعة
handler.group = true;

export default handler;