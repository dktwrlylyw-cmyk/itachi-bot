// 1. قائمة أندية (20 نادي)
const clubImages = [
    { name: "لاتسيو", img: "https://files.catbox.moe/98w9br.jpg" },
    { name: "دينامو زغرب", img: "https://files.catbox.moe/sqfmci.jpg" },
    { name: "مالمو", img: "https://files.catbox.moe/tnecli.jpg" },
    { name: "شاختار دونيتسك", img: "https://files.catbox.moe/p1xfg1.jpg" },
    { name: "نيوكاسل", img: "https://files.catbox.moe/328qu8.jpg" },
    { name: "نوتينغهام", img: "https://files.catbox.moe/o2at2k.jpg" },
    { name: "بورنموث", img: "https://files.catbox.moe/9w7t0u.jpg" },
    { name: "ارسنال", img: "https://files.catbox.moe/8qm2jw.jpg" },
    { name: "فولهام", img: "https://files.catbox.moe/fy5qqr.jpg" },
    { name: "استون فيلا", img: "https://files.catbox.moe/pd49r0.jpg" },
    { name: "ريال سوسيداد", img: "https://files.catbox.moe/a65k3h.jpg" },
    { name: "ريال بلد الوليد", img: "https://files.catbox.moe/esapgv.jpg" },
    { name: "خيتافي", img: "https://files.catbox.moe/mtv6jn.jpg" },
    { name: "اتليتكو مدريد", img: "https://files.catbox.moe/dbjfq6.jpg" },
    { name: "فياريال", img: "https://files.catbox.moe/mrr4xk.jpg" },
    { name: "جنوى", img: "https://files.catbox.moe/r1t4s2.jpg" },
    { name: "بولونيا", img: "https://files.catbox.moe/ktoqfn.jpg" },
    { name: "دورتموند", img: "https://files.catbox.moe/96vhra.jpg" },
    { name: "اياكس", img: "https://files.catbox.moe/n3jppj.jpg" },
    { name: "اينتراخت فرانكفورت", img: "https://files.catbox.moe/r9vh0f.jpg" }
];

// 2. قائمة لاعبين (20 لاعب)
const playerImages = [
    { name: "لامين يمال", img: "https://files.catbox.moe/a74b0n.jpg" },
    { name: "سوبوسلاي", img: "https://files.catbox.moe/285syz.jpg" },
    { name: "ميسي", img: "https://i.postimg.cc/L8cNC7KD/9fea059b90f6394a8d62b25483271c17-(1).jpg" },
    { name: "محمود صابر", img: "https://files.catbox.moe/eglgyq.jpg" },
    { name: "جواو نيفيز", img: "https://files.catbox.moe/pmsmn3.jpg" },
    { name: "كوكوريا", img: "https://files.catbox.moe/4v9gyk.jpg" },
    { name: "فيرتز", img: "https://files.catbox.moe/agwr8t.jpg" },
    { name: "أوديغارد", img: "https://files.catbox.moe/ff9bv0.jpg" },
    { name: "كريم أديمي", img: "https://files.catbox.moe/naq90n.jpg" },
    { name: "هافرتز", img: "https://files.catbox.moe/nhh2od.jpg" },
    { name: "هازارد", img: "https://files.catbox.moe/o3z5rv.jpg" },
    { name: "ستيفن جيرارد", img: "https://files.catbox.moe/vkbjqm.jpg" },
    { name: "جيرد مولر", img: "https://files.catbox.moe/tijko0.jpg" },
    { name: "دافيد فيا", img: "https://files.catbox.moe/oy5fnc.jpg" },
    { name: "لويس فيغو", img: "https://files.catbox.moe/m77ima.jpg" },
    { name: "روني", img: "https://files.catbox.moe/6lyeqd.jpg" },
    { name: "ديل بييرو", img: "https://files.catbox.moe/44xekg.jpg" },
    { name: "كيليني", img: "https://files.catbox.moe/t1g2dy.jpg" },
    { name: "كوستاكورتا", img: "https://files.catbox.moe/i8kotz.jpg" },
    { name: "ماونت", img: "https://files.catbox.moe/0ce86u.jpg" }
];

// 3. أسئلة عامة ومن فاز (20 سؤال)
const generalQuestions = [
    { question: "من فاز بدوري أبطال أوروبا عام 2015؟", answer: "برشلونة" },
    { question: "من فاز بكأس العالم عام 2018؟", answer: "فرنسا" },
    { question: "من فاز بالكرة الذهبية عام 2022؟", answer: "بنزيما" },
    { question: "من فاز بدوري أبطال أوروبا عام 2020؟", answer: "بايرن ميونخ" },
    { question: "من فاز بكأس العالم عام 2022؟", answer: "الارجنتين" },
    { question: "من فاز بالكرة الذهبية عام 2005؟", answer: "رونالدينيو" },
    { question: "من فاز بيورو 2020؟", answer: "ايطاليا" },
    { question: "من فاز بدوري أبطال أوروبا عام 2008؟", answer: "مانشستر يونايتد" },
    { question: "من فاز بكأس العالم عام 2010؟", answer: "اسبانيا" },
    { question: "من فاز بالكرة الذهبية عام 2007؟", answer: "كاكا" },
    { question: "من فاز بدوري أبطال أوروبا عام 2019؟", answer: "ليفربول" },
    { question: "من فاز بكأس العالم عام 2014؟", answer: "المانيا" },
    { question: "من فاز بالكرة الذهبية عام 2018؟", answer: "مودريتش" },
    { question: "من فاز بيورو 2016؟", answer: "البرتغال" },
    { question: "من فاز بدوري أبطال أوروبا عام 2021؟", answer: "تشيلسي" },
    { question: "من فاز بكأس العالم عام 2006؟", answer: "ايطاليا" },
    { question: "من فاز بالكرة الذهبية عام 2000؟", answer: "فيغو" },
    { question: "من فاز بدوري أبطال أوروبا عام 2023؟", answer: "مانشستر سيتي" },
    { question: "من فاز بيورو 2004؟", answer: "اليونان" },
    { question: "من فاز بدوري أبطال أوروبا عام 2005؟", answer: "ليفربول" }
];

// 4. أسئلة مسيرة اللاعبين (20 سؤال)
const careerQuestions = [
    { question: "لعب لـ: بازل ⬅️ تشيلسي ⬅️ فيورنتينا ⬅️ روما ⬅️ ليفربول", answer: "محمد صلاح" },
    { question: "لعب لـ: سبورتينغ لشبونة ⬅️ مانشستر يونايتد ⬅️ ريال مدريد ⬅️ يوفنتوس ⬅️ النصر", answer: "رونالدو" },
    { question: "لعب لـ: برشلونة ⬅️ باريس سان جيرمان ⬅️ إنتر ميامي", answer: "ميسي" },
    { question: "لعب لـ: مالمو ⬅️ أياكس ⬅️ يوفنتوس ⬅️ إنتر ⬅️ برشلونة ⬅️ ميلان ⬅️ باريس", answer: "إبراهيموفيتش" },
    { question: "لعب لـ: سانتوس ⬅️ برشلونة ⬅️ باريس سان جيرمان ⬅️ الهلال", answer: "نيمار" },
    { question: "لعب لـ: موناكو ⬅️ مانشستر سيتي ⬅️ ريال مدريد", answer: "برناردو سيلفا" },
    { question: "لعب لـ: سوسيداد ⬅️ أتلتيكو مدريد ⬅️ برشلونة ⬅️ أتلتيكو مدريد", answer: "غريزمان" },
    { question: "لعب لـ: دورتموند ⬅️ بايرن ميونخ ⬅️ برشلونة", answer: "ليفاندوفسكي" },
    { question: "لعب لـ: جينك ⬅️ تشيلسي ⬅️ فولفسبورغ ⬅️ مانشستر سيتي", answer: "دي بروين" },
    { question: "لعب لـ: باليرمو ⬅️ يوفنتوس ⬅️ روما", answer: "ديبالا" },
    { question: "لعب لـ: بارما ⬅️ يوفنتوس ⬅️ باريس سان جيرمان ⬅️ بارما", answer: "بوفون" },
    { question: "لعب لـ: إسبانيول ⬅️ توتنهام ⬅️ ريال مدريد", answer: "مودريتش" },
    { question: "لعب لـ: ريفر بليت ⬅️ بنفيكا ⬅️ تشيلسي", answer: "إنزو" },
    { question: "لعب لـ: ليل ⬅️ تشيلسي ⬅️ ريال مدريد", answer: "هازارد" },
    { question: "لعب لـ: ساوثهامبتون ⬅️ ليفربول ⬅️ بايرن ميونخ ⬅️ النصر", answer: "ماني" },
    { question: "لعب لـ: أتلتيكو مدريد ⬅️ مانشستر سيتي ⬅️ برشلونة", answer: "أغويرو" },
    { question: "لعب لـ: لorient ⬅️ آرسنال ⬅️ مرسيليا ⬅️ يوفنتوس", answer: "غندوزي" },
    { question: "لعب لـ: آيندهوفن ⬅️ مانشستر يونايتد ⬅️ ليون ⬅️ برشلونة", answer: "ديباي" },
    { question: "لعب لـ: سالزبورغ ⬅️ دورتموند ⬅️ مانشستر سيتي", answer: "هالاند" },
    { question: "لعب لـ: بورتو ⬅️ ريال مدريد ⬅️ بشكتاش ⬅️ بورتو", answer: "بيبي" }
];

function cleanText(text) {
    return text.toLowerCase()
        .replace(/[أإآء]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .trim();
}

// دالة لخلط المصفوفة
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

let handler = async (m, { conn, command }) => {
    if (!global.sportsMatch) global.sportsMatch = {};
    const chatId = m.chat;

    if (command === 'الغاء_رياضي' || command === 'إلغاء_رياضي') {
        if (!global.sportsMatch[chatId]) return m.reply("❌ لا يوجد تحدٍ قائم لإلغائه.");
        if (global.sportsMatch[chatId].timer) clearTimeout(global.sportsMatch[chatId].timer);
        delete global.sportsMatch[chatId];
        return m.reply("🛑 تم إلغاء التحدي الرياضي.");
    }

    if (global.sportsMatch[chatId]) return m.reply("⚠️ هناك تحدٍ رياضي قائم بالفعل في هذه المجموعة!");

    // تجهيز أسئلة التحدي (10 أسئلة متوازنة وغير مكررة)
    const selectedClubs = shuffle([...clubImages]).slice(0, 2).map(i => ({ type: 'CLUB', data: i }));
    const selectedPlayers = shuffle([...playerImages]).slice(0, 2).map(i => ({ type: 'PLAYER', data: i }));
    const selectedGeneral = shuffle([...generalQuestions]).slice(0, 3).map(i => ({ type: 'GENERAL', data: i }));
    const selectedCareer = shuffle([...careerQuestions]).slice(0, 3).map(i => ({ type: 'CAREER', data: i }));

    const matchQuestions = shuffle([...selectedClubs, ...selectedPlayers, ...selectedGeneral, ...selectedCareer]);

    global.sportsMatch[chatId] = {
        state: 'WAITING_OPPONENT',
        p1: m.sender,
        p2: null,
        p1Score: 0,
        p2Score: 0,
        round: 0,
        questionsPool: matchQuestions,
        usedQuestions: [],
        currentQuestion: null,
        timer: null
    };

    const joinText = `━━━〔 🕸 *𝕴𝕿𝕬𝕮𝕳𝕴 𝕭𝕺𝕿* 🕸 〕━━━⬣\n\n` +
                     `🏆 *تـحـدي ريـاضـي شـامل (1v1)*\n` +
                     `👤 المبتدئ: @${m.sender.split('@')[0]}\n\n` +
                     `⚡ أرسل كلمة *( رياضي )* للانضمام وتحديه!\n` +
                     `⏳ الانتظار: 30 ثانية...`;

    await conn.sendMessage(chatId, { 
        text: joinText, 
        mentions: [m.sender],
        newsletter: {
            name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
            jid: '120363429927228603@newsletter'
        }
    });

    global.sportsMatch[chatId].timer = setTimeout(() => {
        if (global.sportsMatch[chatId] && !global.sportsMatch[chatId].p2) {
            delete global.sportsMatch[chatId];
            conn.sendMessage(chatId, { text: "⏰ انتهى الوقت ولم ينضم أحد للتحدي." });
        }
    }, 30000);
};

function getNextQuestion(chatId, isTieBreak) {
    const match = global.sportsMatch[chatId];
    
    if (isTieBreak) {
        const all = [...clubImages.map(i=>({type:'CLUB',data:i})), ...playerImages.map(i=>({type:'PLAYER',data:i})), ...generalQuestions.map(i=>({type:'GENERAL',data:i})), ...careerQuestions.map(i=>({type:'CAREER',data:i}))];
        const unused = all.filter(q => !match.usedQuestions.includes(q.data.name || q.data.question));
        const picked = unused.length > 0 ? unused[Math.floor(Math.random() * unused.length)] : all[0];
        match.usedQuestions.push(picked.data.name || picked.data.question);
        return formatQuestion(picked);
    }

    const item = match.questionsPool[match.round - 1];
    match.usedQuestions.push(item.data.name || item.data.question);
    return formatQuestion(item);
}

function formatQuestion(item) {
    if (item.type === 'CLUB') {
        return { type: 'IMAGE', img: item.data.img, answer: item.data.name, title: "🛡️ خمن اسم هذا النادي:" };
    } else if (item.type === 'PLAYER') {
        return { type: 'IMAGE', img: item.data.img, answer: item.data.name, title: "🏃‍♂️ خمن اسم هذا اللاعب:" };
    } else if (item.type === 'GENERAL') {
        return { type: 'TEXT', question: item.data.question, answer: item.data.answer, title: "🏆 سؤال من فاز/عام:" };
    } else {
        return { type: 'TEXT', question: item.data.question, answer: item.data.answer, title: "📜 خمن صاحب هذه المسيرة الكروية:" };
    }
}

async function startRound(chatId, conn, isTieBreak = false) {
    const match = global.sportsMatch[chatId];
    if (!match) return;

    if (!isTieBreak) match.round++;
    const qData = getNextQuestion(chatId, isTieBreak);
    match.currentQuestion = qData;

    const roundTitle = isTieBreak ? "🔥 *سؤال فاصل لحسم التعادل!*" : `⚽ *الجولة (${match.round}/10)*`;
    const p1Mention = `@${match.p1.split('@')[0]}`;
    const p2Mention = `@${match.p2.split('@')[0]}`;

    if (qData.type === 'IMAGE') {
        await conn.sendButton(chatId, {
            imageUrl: qData.img,
            bodyText: `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸\n\n${roundTitle}\n🥊 ${p1Mention} VS ${p2Mention}\n\n${qData.title}`,
            footerText: "⏳ معك 20 ثانية للإجابة بكتابة الحل",
            buttons: [],
            mentions: [match.p1, match.p2],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            }
        });
    } else {
        const msg = `🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸\n\n${roundTitle}\n🥊 ${p1Mention} VS ${p2Mention}\n\n${qData.title}\n« *${qData.question}* »\n\n⏳ معك 20 ثانية للإجابة بكتابة الحل`;
        await conn.sendMessage(chatId, { 
            text: msg, 
            mentions: [match.p1, match.p2],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            }
        });
    }

    match.timer = setTimeout(async () => {
        if (!global.sportsMatch[chatId]) return;
        
        await conn.sendMessage(chatId, { 
            text: `⏰ *انتهى الوقت!* الإجابة الصحيحة هي: *${qData.answer}*` 
        });

        if (isTieBreak) {
            setTimeout(() => startRound(chatId, conn, true), 2000);
        } else if (match.round >= 10) {
            checkWinner(chatId, conn);
        } else {
            setTimeout(() => startRound(chatId, conn), 2000);
        }
    }, 20000);
}

async function checkWinner(chatId, conn) {
    const match = global.sportsMatch[chatId];
    if (!match) return;

    if (match.p1Score === match.p2Score) {
        await conn.sendMessage(chatId, { 
            text: `🤝 *تعادل في النتيجة!* (${match.p1Score} - ${match.p2Score})\n⚡ جاري الانتقال للسؤال الفاصل...` 
        });
        setTimeout(() => startRound(chatId, conn, true), 2500);
    } else {
        const winner = match.p1Score > match.p2Score ? match.p1 : match.p2;
        const winnerScore = Math.max(match.p1Score, match.p2Score);
        const loserScore = Math.min(match.p1Score, match.p2Score);

        if (global.db?.users[winner]) {
            global.db.users[winner].xp = (global.db.users[winner].xp || 0) + 1000;
            global.db.users[winner].cookies = (global.db.users[winner].cookies || 0) + 15;
        }

        const winMsg = `🏆 *انتهت المواجهة الرياضية!*\n\n` +
                       `👑 البطل الفائز: @${winner.split('@')[0]}\n` +
                       `📊 النتيجة النهائية: ${winnerScore} - ${loserScore}\n\n` +
                       `🎁 *المكافأة:* (+1000 XP & 🍪 +15 Cookies)`;

        await conn.sendMessage(chatId, { 
            text: winMsg, 
            mentions: [winner],
            newsletter: {
                name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
                jid: '120363429927228603@newsletter'
            }
        });
        delete global.sportsMatch[chatId];
    }
}

handler.before = async (m, { conn }) => {
    const chatId = m.chat;
    const match = global.sportsMatch?.[chatId];
    if (!match || !m.text) return;

    const textClean = cleanText(m.text);

    if (match.state === 'WAITING_OPPONENT' && textClean === 'رياضي') {
        if (m.sender === match.p1) {
            return m.reply("❌ لا يمكنك منافسة نفسك!");
        }

        clearTimeout(match.timer);
        match.p2 = m.sender;
        match.state = 'PLAYING';

        const readyMsg = `⚔️ *بدأت المواجهة الرياضية!*\n\n` +
                         `🔴 @${match.p1.split('@')[0]} (0)\n` +
                         `🔵 @${match.p2.split('@')[0]} (0)\n\n` +
                         `🎯 الجولات: 10 جولات متنوعة!\n` +
                         `جاري تحضير الجولة الأولى...`;

        await conn.sendMessage(chatId, { text: readyMsg, mentions: [match.p1, match.p2] });
        setTimeout(() => startRound(chatId, conn), 2000);
        return true;
    }

    if (match.state === 'PLAYING' && match.currentQuestion) {
        if (m.sender !== match.p1 && m.sender !== match.p2) return;

        const targetAns = cleanText(match.currentQuestion.answer);

        if (textClean === targetAns) {
            // إلغاء التايمر فوراً وتجهيز السؤال التالي لمنع أي إجابة ثانية
            clearTimeout(match.timer);
            const answeredPlayer = m.sender;
            const rightAns = match.currentQuestion.answer;
            match.currentQuestion = null;

            if (answeredPlayer === match.p1) match.p1Score++;
            else match.p2Score++;

            const winRoundMsg = `🎉 *إجابة صحيحة وسريعة!* @${answeredPlayer.split('@')[0]}\n` +
                                `✅ الإجابة هي: *${rightAns}*\n\n` +
                                `📊 *النتيجة الحالية:*\n` +
                                `🔴 @${match.p1.split('@')[0]}: ${match.p1Score}\n` +
                                `🔵 @${match.p2.split('@')[0]}: ${match.p2Score}`;

            await conn.sendMessage(chatId, { text: winRoundMsg, mentions: [answeredPlayer, match.p1, match.p2] }, { quoted: m });

            if (match.round >= 10 && match.p1Score !== match.p2Score) {
                setTimeout(() => checkWinner(chatId, conn), 2000);
            } else {
                setTimeout(() => startRound(chatId, conn), 2000);
            }
            return true;
        }
    }
};

handler.help = ['رياضي', 'الغاء_رياضي'];
handler.tags = ['games'];
handler.command = ['رياضي', 'الغاء_رياضي', 'إلغاء_رياضي'];

export default handler;
