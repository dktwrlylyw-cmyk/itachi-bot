const punishments = [
"يتزوج أول شخص يرد بعد هذه الرسالة 💍",
"يعزم الجروب على أكلة 🍕",
"يقول سر من أسراره 🤫",
"يرسل نكتة للجروب 😂",
"يقول كلمة حلوة لأول شخص يرد ❤️",
"يكتب اعتراف صريح للجروب 😶",
"يرسل كلمه بحبك لاول فتاه ترد بعد هذه الرساله🌟",
"يختار شخص ويقول له كلمة سيئه 💙",
"يكتب أكثر شيء يحبه في نفسه ✨",
" يخش لي اول بنت يشوفها خاص ويكتب لها بحبك",
"يحط بروفايل حمار لمده ساعه",
"يرسل آخر صورة في الاستوديو 📸",
"يكتب اسم أكتر شخص يكره هنا 👑",
"يحكي موقف مضحك حصل له 😂",
"يكتب حلم نفسه يحققه 🚀",
"يقول أكثر شيء يخاف منه 😨",
"يختار شخص ويعمل له شتميه 👏",
"يرسل اخر ملصق عنده",
"يرسل اموال لي صديقه 😎",
"يقول أكتر أكلة يحبها 🍔",
"يعترف بأكثر عادة غريبة عنده 🤔",
"يختار تحدي من الجروب 🎯",
"يختار شخص يقوله كلمه خاص",
"يقول مين أقرب  فتاه شخص له في الجروب 🤝",
"يصور نفسه وهو ياكل بصل",
"يرسل صوره لملابسه",
"يقول أكثر موقف خزوقه",
"يحكي عن موقف لا ينساه 📝",
"يقول انا زنجي 20 مره",
"يقعد ساكت5 دقايق"
];

const handler = async (m, { conn }) => {
if (!m.isGroup) return m.reply("❌ هذا الأمر للمجموعات فقط.");

if (!m.mentionedJid || m.mentionedJid.length < 3)
return m.reply("⚠️ يجب عمل منشن لـ 3 أشخاص على الأقل.");

if (m.mentionedJid.length > 5)
return m.reply("⚠️ الحد الأقصى 5 أشخاص فقط.");

let users = [...m.mentionedJid];

const survivor = users[Math.floor(Math.random() * users.length)];

const victims = users.filter(u => u !== survivor);

let text = `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸

╭━━━〔 ⚖️ الـمـحـكـمـة 〕━━━⬣

👨‍⚖️ تم إصدار الأحكام...

`;

for (let user of victims) {
const punishment = punishments[Math.floor(Math.random() * punishments.length)];

text += `⚖️ @${user.split("@")[0]}

الحكم: ${punishment}

`;
}

text += `🏆 @${survivor.split("@")[0]}

الناجي الوحيد من المحكمة 🥇

╰━━━〔 🔥 انتهت المحاكمة 🔥 〕━━━⬣`;

await conn.sendMessage(
m.chat,
{
text,
mentions: users
},
{ quoted: m }
);
};

handler.help = ["محكمه"];
handler.tags = ["fun"];
handler.command = ["محكمه"];

export default handler;