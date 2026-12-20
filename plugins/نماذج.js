import axios from 'axios'

const API_BASE = 'https://engez.a7a.online/api/v1'
const IMAGE_URL = 'https://i.postimg.cc/TL80qMrB/upload_1786708503609.jpg'
const CHANNEL_URL = 'https://whatsapp.com/channel/0029VbBAbpMFCCoci19FRp2x'

const MODELS = [
    {
        id: 'rewind',
        name: '🤖 نموذج ريوايند الشامل',
        aliases: ['rewind'],
        subs: [
            { id: 'qwen/qwen-2.5-7b-instruct', aliases: ['qwen'] },
            { id: 'x-ai/grok-4.20', aliases: ['grok'] },
            { id: 'meta-llama/llama-4-scout', aliases: ['llama'] },
            { id: 'anthropic/claude-haiku-4.5', aliases: ['claude'] },
            { id: 'nvidia/nemotron-3-ultra-550b-a55b', aliases: ['nemotron'] },
            { id: 'z-ai/glm-4.7-flash', aliases: ['z'] }
        ],
        default: 'qwen/qwen-2.5-7b-instruct'
    },
    {
        id: 'notrack',
        name: '🛡️ نموذج نو تراك الآمن',
        aliases: ['notrack'],
        subs: [
            { id: 'C', aliases: [] },
            { id: 'B', aliases: [] },
            { id: 'A', aliases: [] }
        ],
        default: 'C'
    },
    {
        id: 'hotbot',
        name: '🔥 نموذج هوت بوت (جي بي تي 5)',
        aliases: ['gpt', 'hotbot'],
        subs: [{ id: 'gpt-5', aliases: [] }],
        default: 'gpt-5'
    },
    {
        id: 'edubrain',
        name: '🎓 نموذج إديوبرين التعليمي',
        aliases: ['edubrain'],
        subs: [{ id: 'default', aliases: [] }],
        default: 'default'
    },
    {
        id: 'atomesus',
        name: '⚛️ نموذج أتوميسوس الذكي',
        aliases: ['atomesus'],
        subs: [{ id: 'default', aliases: [] }],
        default: 'default'
    },
    {
        id: 'originality',
        name: '🔍 نموذج فحص الأصالة والانتحال',
        aliases: ['originality'],
        subs: [
            { id: 'plagiarismchecker', aliases: [] },
            { id: 'aichecker', aliases: [] },
            { id: 'grammarchecker', aliases: [] }
        ],
        default: 'plagiarismchecker'
    },
    {
        id: 'paragraph',
        name: '📝 نموذج مولد الفقرات والنصوص',
        aliases: ['paragraph'],
        subs: [{ id: 'default', aliases: [] }],
        default: 'default'
    },
    {
        id: 'kloner',
        name: '👥 نموذج كلونر للاستنساخ',
        aliases: ['kloner'],
        subs: [{ id: 'default', aliases: [] }],
        default: 'default'
    }
]

function buildAliasIndex() {
    const index = new Map()
    for (const model of MODELS) {
        for (const alias of model.aliases) {
            index.set(alias, { model, sub: null })
        }
        for (const sub of model.subs) {
            for (const alias of sub.aliases) {
                index.set(alias, { model, sub })
            }
        }
    }
    return index
}

const ALIAS_INDEX = buildAliasIndex()

async function chatWithModel(modelId, subModelId, query, extra = {}) {
    try {
        const params = new URLSearchParams()
        params.append('action', 'chat')
        params.append('model', modelId)
        params.append('subModel', subModelId)
        params.append('q', query)
        for (const [key, value] of Object.entries(extra)) {
            if (value !== undefined && value !== null) {
                params.append(key, value)
            }
        }

        const response = await axios.get(`${API_BASE}/ai/chat-models?${params.toString()}`, {
            timeout: 30000
        })
        if (!response.data?.success) {
            throw new Error(response.data?.error || 'فشل في جلب الرد')
        }
        return response.data
    } catch (error) {
        throw new Error(error.response?.data?.message || error.message || 'فشل الاتصال بالخادم')
    }
}

async function sendModelList(conn, m, model, query) {
    const sections = [{
        title: `⚡ المصادر المتاحة لـ ${model.name}`,
        rows: model.subs.map(sub => ({
            title: `📌 ${sub.id.substring(0, 24)}`,
            description: `اضغط لبدء الدردشة مع هذا المصدر`,
            id: `.${model.aliases[0]} ${sub.id}|${query}`
        }))
    }]

    await conn.sendButton(m.chat, {
        imageUrl: IMAGE_URL,
        bodyText: `✨ *مرحباً بك في نظام الذكاء الاصطناعي*\n\n🤖 *النموذج المحدد:* ${model.name}\n💬 *سؤالك:* ${query}\n\n👇 اختر المصدر الفرعي من القائمة أدناه:`,
        footerText: "⚡ تم التطوير بواسطة خدمات الذكاء الاصطناعي",
        buttons: [
            {
                name: "single_select",
                params: {
                    title: "📋 اختر المصدر الفرعي",
                    sections
                }
            },
            {
                name: "cta_url",
                params: {
                    display_text: "📢 انضم للقناة الرسمية",
                    url: CHANNEL_URL
                }
            }
        ],
        mentions: [m.sender],
        newsletter: {
            name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
            jid: '120363429927228603@newsletter'
        },
        interactiveConfig: {
            buttons_limits: 1,
            list_title: "قائمة المصادر",
            button_title: "اضغط لاختيار المصدر",
            canonical_url: CHANNEL_URL
        }
    }, m)
}

async function runChat(m, model, subModelId, query) {
    await m.react('⏳')
    try {
        const result = await chatWithModel(model.id, subModelId, query)

        let msg = `✨ ─── [ *رد الذكاء الاصطناعي* ] ─── ✨\n\n`
        msg += `🤖 *النموذج:* ${model.name}\n`
        msg += `⚙️ *المصدر الفرعي:* \`${result.subModel || subModelId}\`\n`
        msg += `─────────────────\n\n`
        msg += `${result.response}\n\n`
        msg += `─────────────────\n`
        msg += `💡 *تابع قناتنا للحصول على أحدث التحديثات والأكواد!*`

        await m.reply(msg)
        await m.react('✅')
    } catch (error) {
        await m.react('❌')
        await m.reply(`❌ *حدث خطأ أثناء معالجة الطلب:*\n\`${error.message}\``)
    }
}

const handlerModels = async (m, conn) => {
    // بناء الأقسام للقائمة التفاعلية Single Select
    const rowsMain = [
        { title: "🔥 ChatGPT (GPT-5)", description: "استخدام نموذج جي بي تي 5", id: ".gpt" },
        { title: "🧠 Qwen AI", description: "نموذج كيوان الذكي للبرمجة والنصوص", id: ".qwen" },
        { title: "⚡ Grok AI", description: "نموذج جروك المباشر والسريع", id: ".grok" },
        { title: "🦙 Llama 4 Scout", description: "نموذج ميتا للأبحاث والنصوص", id: ".llama" },
        { title: "🎭 Claude Haiku", description: "نموذج كلاود المطور للإجابات الدقيقة", id: ".claude" },
        { title: "🟢 Nemotron Ultra", description: "نموذج إنفيديا العملاق", id: ".nemotron" },
        { title: "⚡ Z-AI Flash", description: "نموذج Z الفائق للرد السريع", id: ".z" }
    ]

    const rowsOthers = [
        { title: "🤖 Rewind AI", description: "نموذج ريوايند الشامل", id: ".rewind" },
        { title: "🛡️ NoTrack AI", description: "نموذج آمن يضمن السرية", id: ".notrack" },
        { title: "🎓 EduBrain AI", description: "مخصص للحلول والمساعدات التعليمية", id: ".edubrain" },
        { title: "⚛️ Atomesus AI", description: "نموذج للتحليلات والذكاء الاصطناعي", id: ".atomesus" },
        { title: "🔍 Originality AI", description: "فحص الانتحال والنصوص المصنوعة بالذكاء", id: ".originality" },
        { title: "📝 Paragraph Gen", description: "توليد الفقرات والمقالات بضغطة زر", id: ".paragraph" },
        { title: "👥 Kloner AI", description: "نموذج استنساخ الأساليب", id: ".kloner" }
    ]

    const sections = [
        {
            title: "🌟 أشهر نماذج الذكاء الاصطناعي",
            rows: rowsMain
        },
        {
            title: "⚙️ نماذج وأدوات إضافية",
            rows: rowsOthers
        }
    ]

    let bodyText = `✨ ─── [ *قائمة نماذج الذكاء الاصطناعي* ] ─── ✨\n\n` +
                   `🤖 *اختر النموذج الذي تريد التحدث معه من القائمة بالأسفل.*`

    await conn.sendButton(m.chat, {
        imageUrl: IMAGE_URL,
        bodyText: bodyText,
        footerText: "✨ اضغط على الزر أدناه لاختيار النموذج",
        buttons: [
            {
                name: "single_select",
                params: {
                    title: "📋 اختر النموذج من هنا",
                    sections: sections
                }
            },
            {
                name: "cta_url",
                params: {
                    display_text: "📢 قناة التحديثات والأكواد",
                    url: CHANNEL_URL
                }
            }
        ],
        mentions: [m.sender],
        newsletter: {
            name: '🕸𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙🕸',
            jid: '120363429927228603@newsletter'
        },
        interactiveConfig: {
            buttons_limits: 1,
            list_title: "قائمة النماذج",
            button_title: "اضغط لاختيار النموذج",
            canonical_url: CHANNEL_URL
        }
    }, m)

    await m.react('✅')
}

const handler = async (m, { conn, text, command }) => {
    if (command === 'نماذج' || command === 'models') {
        return handlerModels(m, conn)
    }

    // التعامل مع الاختيارات التفاعلية التي تحتوي على فاصلة |
    if (text && text.includes('|')) {
        const [subId, actualQuery] = text.split('|')
        const entry = ALIAS_INDEX.get(command)
        if (entry) {
            return runChat(m, entry.model, subId.trim(), actualQuery.trim())
        }
    }

    if (!text) {
        const entry = ALIAS_INDEX.get(command)
        if (entry) {
            return m.reply(`🤖 *لقد اخترت:* ${entry.model.name}\n\n📝 *يرجى كتابة سؤالك بعد الأمر، مثال:*\n\`${m.prefix || '.'}${command} مرحبا من أنت؟\``)
        }
        return handlerModels(m, conn)
    }

    const entry = ALIAS_INDEX.get(command)

    if (!entry) {
        return m.reply(`❌ *النموذج "${command}" غير موجود*\n📋 استخدم الأمر \`.نماذج\` لعرض النماذج المتاحة.`)
    }

    const { model, sub } = entry

    if (sub) {
        return runChat(m, model, sub.id, text)
    }

    if (model.subs.length > 1) {
        await sendModelList(conn, m, model, text)
        return
    }

    return runChat(m, model, model.default, text)
}

const allAliases = []
for (const [alias] of ALIAS_INDEX) {
    allAliases.push(alias)
}

handler.command = ['نماذج', 'models', ...allAliases]

export default handler