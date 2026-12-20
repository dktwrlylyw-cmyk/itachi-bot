import axios from 'axios'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'
import crypto from 'crypto'

class IdentityGenerator {
    static userAgents = {
        chrome_windows: [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.{b}.{p} Safari/537.36'
        ],
        chrome_mac: [
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.{b}.{p} Safari/537.36'
        ],
        chrome_android: [
            'Mozilla/5.0 (Linux; Android 14; {device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.{b}.{p} Mobile Safari/537.36',
            'Mozilla/5.0 (Linux; Android 13; {device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.{b}.{p} Mobile Safari/537.36',
            'Mozilla/5.0 (Linux; Android 12; {device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.{b}.{p} Mobile Safari/537.36'
        ],
        chrome_ios: [
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_{v} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/{v}.0.{b}.{p} Mobile/15E148 Safari/604.1',
            'Mozilla/5.0 (iPad; CPU OS 17_{v} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/{v}.0.{b}.{p} Mobile/15E148 Safari/604.1'
        ],
        firefox_windows: [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:{v}.0) Gecko/20100101 Firefox/{v}.0'
        ],
        firefox_mac: [
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:{v}.0) Gecko/20100101 Firefox/{v}.0'
        ],
        safari_mac: [
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.{v} Safari/605.1.15'
        ],
        safari_ios: [
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_{v} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.{v} Mobile/15E148 Safari/604.1'
        ],
        edge_windows: [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v}.0.0.0 Safari/537.36 Edg/{v}.0.0.0'
        ]
    }

    static androidDevices = [
        'SM-S918B', 'SM-S918U', 'SM-S911B', 'SM-S911U',
        'SM-S928B', 'SM-S928U', 'SM-S921B', 'SM-S921U',
        'Pixel 8 Pro', 'Pixel 8', 'Pixel 7 Pro', 'Pixel 7', 'Pixel 7a', 'Pixel 6 Pro', 'Pixel 6', 'Pixel 6a',
        '2210132G', '2210132C', '22081212C',
        'RMX3700', 'RMX3701', 'CPH2449',
        'IN2023', 'IN2025', 'LE2123',
        'V2254', 'V2250', 'V2241',
        '2201116TG', '2112123G', '2201117TG'
    ]

    static getRandomVersion() {
        const major = Math.floor(Math.random() * 30) + 100
        const minor = Math.floor(Math.random() * 10)
        const build = Math.floor(Math.random() * 9999)
        const patch = Math.floor(Math.random() * 200)
        return { major, minor, build, patch }
    }

    static generateUserAgent() {
        const platforms = Object.keys(this.userAgents)
        const platform = platforms[Math.floor(Math.random() * platforms.length)]
        const templates = this.userAgents[platform]
        const template = templates[Math.floor(Math.random() * templates.length)]

        const version = this.getRandomVersion()
        const device = this.androidDevices[Math.floor(Math.random() * this.androidDevices.length)]

        return template
            .replace(/{v}/g, version.major)
            .replace(/{b}/g, version.build)
            .replace(/{p}/g, version.patch)
            .replace(/{device}/g, device)
    }

    static generateResidentialIP() {
        const residentialRanges = [
            [73, 0, 0, 0, 73, 255, 255, 255],
            [76, 0, 0, 0, 76, 255, 255, 255],
            [98, 0, 0, 0, 98, 255, 255, 255],
            [174, 192, 0, 0, 174, 255, 255, 255],
            [85, 0, 0, 0, 85, 255, 255, 255],
            [88, 0, 0, 0, 88, 255, 255, 255],
            [92, 0, 0, 0, 92, 255, 255, 255],
            [119, 0, 0, 0, 119, 255, 255, 255],
            [122, 0, 0, 0, 122, 255, 255, 255],
            [41, 0, 0, 0, 41, 255, 255, 255],
            [197, 0, 0, 0, 197, 255, 255, 255]
        ]

        const range = residentialRanges[Math.floor(Math.random() * residentialRanges.length)]
        const ip = []

        for (let i = 0; i < 4; i++) {
            const min = range[i]
            const max = range[i + 4]
            ip.push(min + Math.floor(Math.random() * (max - min + 1)))
        }

        return ip.join('.')
    }

    static generateDeviceId() {
        const patterns = [
            () => crypto.randomUUID(),
            () => crypto.randomBytes(8).toString('hex'),
            () => `${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
            () => crypto.randomBytes(16).toString('hex'),
            () => `${Math.random().toString(36).substring(2, 10)}-${Math.random().toString(36).substring(2, 10)}`
        ]

        const pattern = patterns[Math.floor(Math.random() * patterns.length)]
        return pattern()
    }

    static generateSessionId() {
        return crypto.randomBytes(32).toString('hex')
    }

    static generateFingerprint() {
        return {
            sessionId: this.generateSessionId(),
            deviceId: this.generateDeviceId(),
            clientId: crypto.randomBytes(16).toString('hex'),
            visitorId: crypto.randomBytes(8).toString('hex'),
            requestId: crypto.randomUUID()
        }
    }

    static generateFullIdentity() {
        return {
            userAgent: this.generateUserAgent(),
            ip: this.generateResidentialIP(),
            fingerprint: this.generateFingerprint(),
            timestamp: Date.now()
        }
    }
}

class RetryManager {
    static async executeWithRetry(fn, maxRetries = 3, context = '') {
        let lastError = null

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const identity = IdentityGenerator.generateFullIdentity()
                console.log(`🔄 ${context} - المحاولة ${attempt}/${maxRetries} - IP: ${identity.ip}`)

                const result = await fn(identity)
                return result
            } catch (error) {
                lastError = error
                console.log(`⚠️ ${context} - المحاولة ${attempt} فشلت: ${error.message}`)

                if (error.message.includes('usage limit') || error.message.includes('limit reached')) {
                    const waitTime = Math.random() * 5000 + 5000
                    console.log(`⏳ انتظار ${Math.round(waitTime)}ms قبل المحاولة التالية...`)
                    await new Promise(resolve => setTimeout(resolve, waitTime))
                } else if (attempt < maxRetries) {
                    const waitTime = Math.random() * 2000 + 1000
                    await new Promise(resolve => setTimeout(resolve, waitTime))
                }
            }
        }

        throw lastError || new Error('فشلت جميع المحاولات')
    }
}

async function uploadImage(imageBuffer, filename, mimeType) {
    return RetryManager.executeWithRetry(async (identity) => {
        const form = new FormData()
        form.append('image', imageBuffer, {
            filename: filename || `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`,
            contentType: mimeType || 'image/jpeg'
        })

        const response = await axios.post(
            'https://api.longhair.ai/api/v2/image/upload',
            form,
            {
                headers: {
                    ...form.getHeaders(),
                    'x-product-id': '3',
                    'x-session-id': identity.fingerprint.sessionId,
                    'x-device-id': identity.fingerprint.deviceId,
                    'x-client-id': identity.fingerprint.clientId,
                    'x-visitor-id': identity.fingerprint.visitorId,
                    'x-request-id': identity.fingerprint.requestId,
                    'x-forwarded-for': identity.ip,
                    'x-real-ip': identity.ip,
                    'x-original-forwarded-for': identity.ip,
                    'access-control-allow-origin': '*',
                    'User-Agent': identity.userAgent,
                    'Accept': 'application/json',
                    'Accept-Language': `${getRandomLocale()},en-US;q=0.9,en;q=0.8`,
                    'Origin': 'https://buzz-cut.ai',
                    'Referer': 'https://buzz-cut.ai/',
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                    'Sec-Fetch-Dest': 'empty',
                    'Sec-Fetch-Mode': 'cors',
                    'Sec-Fetch-Site': 'cross-site'
                },
                timeout: 60000,
                maxContentLength: 100 * 1024 * 1024,
                maxBodyLength: 100 * 1024 * 1024
            }
        )

        if (response.data?.code === 200 && response.data?.data?.img_name) {
            return {
                imgUrl: response.data.data.img_url,
                imgName: response.data.data.img_name
            }
        }
        throw new Error(`فشل الرفع: ${response.data?.msg || 'استجابة غير صحيحة'}`)
    }, 3, 'رفع الصورة')
}

async function createTanTask(imgName) {
    return RetryManager.executeWithRetry(async (identity) => {
        const response = await axios.post(
            'https://api.longhair.ai/api/v2/skin-tone-filter/create',
            {
                skin_tone_type: 'bronze',
                img_name: imgName,
                timestamp: Date.now(),
                nonce: crypto.randomBytes(8).toString('hex')
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-product-id': '3',
                    'x-session-id': identity.fingerprint.sessionId,
                    'x-device-id': identity.fingerprint.deviceId,
                    'x-client-id': identity.fingerprint.clientId,
                    'x-visitor-id': identity.fingerprint.visitorId,
                    'x-request-id': identity.fingerprint.requestId,
                    'x-forwarded-for': identity.ip,
                    'x-real-ip': identity.ip,
                    'x-original-forwarded-for': identity.ip,
                    'authorization': 'null',
                    'access-control-allow-origin': '*',
                    'User-Agent': identity.userAgent,
                    'Accept': 'application/json',
                    'Accept-Language': `${getRandomLocale()},en-US;q=0.9,en;q=0.8`,
                    'Origin': 'https://buzz-cut.ai',
                    'Referer': 'https://buzz-cut.ai/',
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                    'Sec-Fetch-Dest': 'empty',
                    'Sec-Fetch-Mode': 'cors',
                    'Sec-Fetch-Site': 'cross-site'
                },
                timeout: 30000
            }
        )

        if (response.data?.code === 200 && response.data?.data?.job_id) {
            return response.data.data.job_id
        }
        const errorMsg = response.data?.msg || ''
        if (errorMsg.includes('limit') || errorMsg.includes('usage')) {
            throw new Error(`حد الاستخدام: ${errorMsg}`)
        }

        throw new Error(`فشل إنشاء المهمة: ${errorMsg || 'استجابة غير صحيحة'}`)
    }, 5, 'إنشاء مهمة التزنيج')
}

async function pollForResult(jobId, maxAttempts = 30, delayMs = 3000) {
    for (let i = 0; i < maxAttempts; i++) {
        const identity = IdentityGenerator.generateFullIdentity()

        try {
            const response = await axios.get(
                'https://api.longhair.ai/api/v2/task/result',
                {
                    params: {
                        job_id: jobId,
                        _: Date.now()
                    },
                    headers: {
                        'x-product-id': '3',
                        'x-session-id': identity.fingerprint.sessionId,
                        'x-device-id': identity.fingerprint.deviceId,
                        'x-client-id': identity.fingerprint.clientId,
                        'x-visitor-id': identity.fingerprint.visitorId,
                        'x-request-id': identity.fingerprint.requestId,
                        'x-forwarded-for': identity.ip,
                        'x-real-ip': identity.ip,
                        'authorization': 'null',
                        'access-control-allow-origin': '*',
                        'User-Agent': identity.userAgent,
                        'Accept': 'application/json',
                        'Accept-Language': `${getRandomLocale()},en-US;q=0.9,en;q=0.8`,
                        'Origin': 'https://buzz-cut.ai',
                        'Referer': 'https://buzz-cut.ai/',
                        'Cache-Control': 'no-cache',
                        'Pragma': 'no-cache',
                        'Sec-Fetch-Dest': 'empty',
                        'Sec-Fetch-Mode': 'cors',
                        'Sec-Fetch-Site': 'cross-site'
                    },
                    timeout: 30000
                }
            )

            if (response.data?.code === 200 && response.data?.data) {
                const status = response.data.data.status

                if (status === 'success' && response.data.data.task_result) {
                    return response.data.data.task_result
                }

                if (status === 'failed' || status === 'error') {
                    throw new Error(`فشلت المعالجة: ${response.data.data.error || 'خطأ غير معروف'}`)
                }

                console.log(`⏳ المحاولة ${i + 1}/${maxAttempts} - الحالة: ${status}`)
            }
        } catch (error) {
            console.log(`⚠️ Polling محاولة ${i + 1} فشلت: ${error.message}`)
        }

        const jitter = Math.random() * 1000
        await new Promise(resolve => setTimeout(resolve, delayMs + jitter))
    }

    throw new Error('انتهت المهلة - لم يتم الحصول على النتيجة')
}

async function downloadResultImage(resultUrl) {
    return RetryManager.executeWithRetry(async (identity) => {
        const response = await axios.get(resultUrl, {
            responseType: 'arraybuffer',
            headers: {
                'User-Agent': identity.userAgent,
                'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
                'Accept-Language': `${getRandomLocale()},en-US;q=0.9,en;q=0.8`,
                'Referer': 'https://buzz-cut.ai/',
                'Origin': 'https://buzz-cut.ai',
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            },
            timeout: 60000
        })

        return Buffer.from(response.data)
    }, 3, 'تحميل الصورة')
}

function getRandomLocale() {
    const locales = [
        'en-US', 'en-GB', 'en-CA', 'en-AU', 'en-IN',
        'es-ES', 'es-MX', 'es-AR', 'es-CO',
        'fr-FR', 'fr-CA', 'fr-BE',
        'de-DE', 'de-AT', 'de-CH',
        'it-IT', 'it-CH',
        'pt-BR', 'pt-PT',
        'ar-EG', 'ar-SA', 'ar-AE', 'ar-MA',
        'ja-JP', 'ko-KR', 'zh-CN', 'zh-TW',
        'ru-RU', 'uk-UA', 'pl-PL', 'nl-NL'
    ]
    return locales[Math.floor(Math.random() * locales.length)]
}

const handler = async (m, { conn, command }) => {
    const q = m.quoted || m
    const mime = (q.msg || q).mimetype || ''

    if (!mime || !mime.startsWith('image/')) {
        return m.reply(
            `─── ❖ ☀️ *تَسْمِيرُ / تَزْنِيجُ الصُّوَرِ* ☀️ ❖ ───\n\n` +
            `✨ *طَـرِيقَةُ اَلِاسْتِخْدَامِ:* \n` +
            `قم بالرد على صورة مكتوباً عليها الأمر.\n\n` +
            `📌 *اَلْأَمْرُ:* \`.تزنيج\`\n` +
            `📌 *اَلْبَدِيلُ:* \`.tan\`\n\n` +
            `───────────────`
        )
    }

    await m.react('⏳')
    await m.reply('☀️ ｢ *جَارِي تَزْنِيجُ الصُّورَةِ وَتَسْمِيرِهَا.. اِنْتَظِرْ قَلِيلًا* ｣ 🎨')

    try {
        const buffer = await q.download()
        if (!buffer || buffer.length === 0) throw new Error('فشل تحميل الصورة')

        const fileInfo = await fileTypeFromBuffer(buffer)
        const ext = fileInfo?.ext || 'jpg'
        const mimeType = fileInfo?.mime || 'image/jpeg'

        await m.react('📤')
        const uploadResult = await uploadImage(
            buffer,
            `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`,
            mimeType
        )

        await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 1000))

        await m.react('🎨')
        const jobId = await createTanTask(uploadResult.imgName)

        await m.react('⏳')
        const resultUrl = await pollForResult(jobId, 30, 3000)

        await m.react('📥')
        const resultBuffer = await downloadResultImage(resultUrl)

        await conn.sendMessage(m.chat, {
            image: resultBuffer,
            caption: `✨ ｢ *تَمَّتْ مَعَالَجَةُ الصُّورَةِ بِنَجَاحٍ* ｣ ☀️\n\n` +
                `📊 *حَجْمُ الصُّورَةِ:* ${(resultBuffer.length / 1024).toFixed(2)} KB\n` +
                `🔥 *اَلتَّأْثِيرُ:* Bronze Skin Tone\n\n` +
                `•━━━━━━━ ⚡ ━━━━━━━•`
        }, { quoted: m })

        await m.react('✅')

    } catch (error) {
        console.error('خطأ في تزنيج الصورة:', error)
        await m.react('❌')

        let errorMessage = error.message
        let solution = ''

        if (errorMessage.includes('usage limit') || errorMessage.includes('limit reached')) {
            solution = '💡 *جرب مرة أخرى بعد دقائق قليلة*'
        } else if (errorMessage.includes('timeout')) {
            solution = '💡 *الخادم مشغول حالياً، جرب لاحقاً*'
        } else {
            solution = '💡 *تأكد من جودة الصورة وحجمها ثم حاول مجدداً*'
        }

        return m.reply(
            `❌ ⚠️ *حَدَثَ خَطَأٌ أَلْثَنَاءَ اَلْمَعَالَجَةِ*\n\n` +
            `📝 *اَلـسَّـبَـبُ:* ${errorMessage}\n` +
            `${solution}`
        )
    }
}

handler.command = ['تزنيج', 'tan', 'تسمير']
handler.help = ['تزنيج <بالرد على صورة>']
handler.tags = ['tools', 'ai']
handler.category = 'tools'
handler.limit = true

export default handler