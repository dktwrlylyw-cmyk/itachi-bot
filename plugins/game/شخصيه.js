const handler = async (m, { conn }) => {
    try {
        const user = m.mentionedJid?.[0] || m.quoted?.sender;

        if (!user) {
            return m.reply("🤨 اعمل منشن أو رد على شخص");
        }

        const rand = () => Math.floor(Math.random() * 101);
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

        const bar = (n) => {
            const full = "█".repeat(Math.floor(n / 10));
            const empty = "░".repeat(10 - Math.floor(n / 10));
            return `${full}${empty}`;
        };

        // 📸 صورة المستخدم
        let pp = "https://files.catbox.moe/kaq8dn.jpg";
        try {
            pp = await conn.profilePictureUrl(user, 'image');
        } catch {}

        const data = {
            الذكاء: rand(),
            الخبث: rand(),
            القوه: rand(),
            الاخلاق: rand(),
            الانحراف: rand(),
            الشجاعه: rand(),
            الشهره: rand(),
            الجاذبيه: rand(),
            الغموض: rand(),
            الحظ: rand(),
            العصبيه: rand(),
            البرود: rand(),
            الكاريزما: rand(),
            الطاقه: rand(),
            الهيبه: rand(),
        };

        const types = [
            "طيب القلب 😇","متكبر 😏","غامض 🌑","قائد 👑",
            "شرس 🔥","مجنون 🤪","هادئ 🌿","فضولي 👀",
            "محبوب 💖","ذكي 🧠","بارد ❄️","خطير ☠️"
        ];

        const type = pick(types);

        const vibes = [
            "شخصيته مش سهلة… محتاج وقت تفهمه 🧠",
            "واضح إنه لو دخل مشكلة… هو اللي هيكسب 😏",
            "فيه هدوء بس وراه طاقة مرعبة ⚡",
            "يضحك قدامك… ويفكر في 100 حاجة تانية 💀",
            "مش بيتكرر بسهولة 👑",
            "ممكن يبقى صاحبك أو أسوأ كابوس 😈"
        ];

        let result = "شخصية متوازنة";
        if (data.الخبث > 85 && data.الذكاء > 70) result = "عقل مدبر وخطير 😈";
        else if (data.الاخلاق > 85) result = "نضيف ونادر 🤍";
        else if (data.الشجاعه > 90) result = "وحش قتالي 🔥";
        else if (data.الغموض > 85) result = "لغز مش مفهوم 🌑";
        else if (data.الجاذبيه > 85) result = "جاذبية غير طبيعية ✨";
        else if (data.الانحراف > 85) result = "محتاج إعادة تأهيل 💀";

        const overall = Math.floor(
            Object.values(data).reduce((a, b) => a + b) / Object.keys(data).length
        );

        const msg = `
╭━━━〔 *تحليل شخصيه* 〕━━━╮
│ 👤 @${user.split("@")[0]}
│ 🏷️ النوع: ${type}
│ 🎯 التقييم: ${overall}%
├────────────────
│ 🧠 ذكاء: ${data.الذكاء}% ${bar(data.الذكاء)}
│ 😈 خبث: ${data.الخبث}% ${bar(data.الخبث)}
│ 💪 قوة: ${data.القوه}% ${bar(data.القوه)}
│ 🤍 أخلاق: ${data.الاخلاق}% ${bar(data.الاخلاق)}
│ 💀 انحراف: ${data.الانحراف}% ${bar(data.الانحراف)}
│ 🦁 شجاعة: ${data.الشجاعه}% ${bar(data.الشجاعه)}
│ 🌟 شهرة: ${data.الشهره}% ${bar(data.الشهره)}
│ 💎 جاذبية: ${data.الجاذبيه}% ${bar(data.الجاذبيه)}
│ 🌑 غموض: ${data.الغموض}% ${bar(data.الغموض)}
│ 🍀 حظ: ${data.الحظ}% ${bar(data.الحظ)}
│ 😡 عصبية: ${data.العصبيه}% ${bar(data.العصبيه)}
│ ❄️ برود: ${data.البرود}% ${bar(data.البرود)}
│ 🎭 كاريزما: ${data.الكاريزما}% ${bar(data.الكاريزما)}
│ ⚡ طاقة: ${data.الطاقه}% ${bar(data.الطاقه)}
│ 👑 هيبة: ${data.الهيبه}% ${bar(data.الهيبه)}
├────────────────
│ 🧾 النتيجة: ${result}
│ 💬 ${pick(vibes)}
╰━━━━━━━━━━━━━━━━━━╯
`;

        // هنا تم استخدام الدالة التفاعلية وتمرير متغير الصورة pp ديناميكياً
        await conn.sendButton(m.chat, {
            imageUrl: pp, 
            bodyText: msg,
            footerText: "𝑨𝒉𝒎𝒆𝒅 𝑨𝒃𝒅𝒆𝒍𝒃𝒂𝒔𝒆𝒕",
            buttons: [], // مصفوفة فارغة لتعرض الصورة والنص كرسالة تفاعلية بدون أزرار
            mentions: [user, m.sender],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            },
            interactiveConfig: {
                buttons_limits: 10
            }
        }, m);

    } catch (error) {
        await m.reply("❌ " + error.message);
    }
};

handler.usage = ["شخصيه"];
handler.category = "games";
handler.command = ["شخصيه"];
handler.group = true;

export default handler;