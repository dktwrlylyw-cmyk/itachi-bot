// حقوق 𝐓𝐎𝐉𝐈 𝐁𝐎𝐓 🔱 / المطور 𝒀𝒐𝒖𝒔𝒆𝒇
const run = async (m, { conn, bot }) => {
    const sub = global.subBots;
    if (!sub) return m.reply("❌ نـظـام الـبـوتـات الـفـرعـيـه غير متاح");
    
    const bots = sub.list();
    const activeBots = bots.filter(b => b.connected && b.phone && b.id !== bot.id);
    
    if (activeBots.length === 0) return m.reply("📭 لا يوجد بوتات فرعية متصلة");

    if (!m.quoted) return m.reply("📝 قم بالرد على رسالة الاستوري لمعرفة الإحصائيات");

    await m.reply("📊 جاري جمع إحصائيات الاستوري من جميع الجروبات... ⏳");

    let totalLikes = 0;
    let totalViews = 0;
    let checkedGroups = 0;

    for (const b of activeBots) {
        try {
            const botConn = sub.get(b.id);
            const sock = botConn?.sock;
            if (!sock) continue;

            const groups = await sock.groupFetchAllParticipating();
            const groupList = Object.values(groups);

            for (const group of groupList) {
                try {
                    let msgObj = null;
                    if (global.store && global.store.messages && global.store.messages[group.id]) {
                        const messagesArray = global.store.messages[group.id].array || Object.values(global.store.messages[group.id]);
                        msgObj = messagesArray.find(msg => msg.key.id === m.quoted.id);
                    }

                    if (msgObj) {
                        checkedGroups++;
                        
                        if (msgObj.reactions && Array.isArray(msgObj.reactions)) {
                            totalLikes += msgObj.reactions.reduce((acc, r) => acc + (r.text ? 1 : 0), 0);
                        }
                        
                        if (msgObj.userReceipt && Array.isArray(msgObj.userReceipt)) {
                            totalViews += msgObj.userReceipt.filter(r => r.readTimestamp).length;
                        } else if (msgObj.reads) {
                            totalViews += Object.keys(msgObj.reads).length;
                        }
                    }
                } catch (err) {
                }
            }
        } catch (e) {
            console.error(`خطأ في البوت ${b.id}:`, e);
        }
    }

    await m.reply(`📊 حـصـائـيـات اسـتـوري الـجـروبـات 𑁍
⊱⋅ ──────────── ⋅⊰
✓❤️ إجمالي اللايكات: ${totalLikes}
✓👁️ إجمالي المشاهدات: ${totalViews}
✓🌐 الجروبات المفحوصة: ${checkedGroups}
⊱⋅ ──────────── ⋅⊰
> *𝐓𝐎𝐉𝐈 𝐁𝐎𝐓 🔱*`);
};

run.command = ["احصائيات_اذاعه_ستوري", "احصائية_اذاعه_ستوري", "احصائيات_استوري"];
run.usage = ["احصائيات_اذاعه_ستوري"];
run.category = "sub";
run.noSub = true;
run.owner = true;
export default run;