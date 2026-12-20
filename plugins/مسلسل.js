import axios from 'axios'
import * as cheerio from 'cheerio'

const API_KEYS = [
  '522d439f0df5c091590b0030f5533987',
  '8c6d66e7454e9bcaf7f941f71dfb6389',
  '15d2ea6d0dc1d476efbca3eba2428bab',
  '4e44d9029b1270a757cddc766a1bcb63',
  'f3780c1097893a921d3f23a63ec40087',
  '216843b04c8651d6c8e31003f0b2f3d6'
]

const TMDB_BASE = 'https://api.themoviedb.org/3'
const IMG_BASE = 'https://image.tmdb.org/t/p/'
const FALLBACK_POSTER = 'https://files.catbox.moe/aokk7k.jpg'
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'

const http = axios.create({
  timeout: 20000,
  headers: { 'User-Agent': USER_AGENT }
})

function safeNum(n, digits = 1) {
  return Number.isFinite(Number(n)) ? Number(n).toFixed(digits) : 'غير متوفر'
}

function fmtMoney(value) {
  if (!value || !Number.isFinite(Number(value))) return 'غير معلن'
  const n = Number(value)
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} مليار دولار`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} مليون دولار`
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)} ألف دولار`
  return `${n} دولار`
}

function fmtDate(dateStr) {
  if (!dateStr) return 'غير معروف'
  const parts = String(dateStr).split('-')
  if (parts.length === 3) return `${parts[0]}-${parts[1]}-${parts[2]}`
  if (parts.length === 2) return `${parts[0]}-${parts[1]}`
  return String(dateStr)
}

function getYear(dateStr) {
  if (!dateStr) return 'غير معروف'
  return String(dateStr).split('-')[0] || 'غير معروف'
}

function pickPoster(data) {
  const poster = data?.poster_path
  const backdrop = data?.backdrop_path
  if (poster) return `${IMG_BASE}w500${poster}`
  if (backdrop) return `${IMG_BASE}w780${backdrop}`
  if (data?.profile_path) return `${IMG_BASE}w500${data.profile_path}`
  return FALLBACK_POSTER
}

function firstNonEmpty(...vals) {
  return vals.find(v => v !== undefined && v !== null && String(v).trim() !== '') ?? ''
}

function joinList(arr, limit = 10, sep = ' • ') {
  if (!Array.isArray(arr) || !arr.length) return 'غير متوفر'
  return arr.slice(0, limit).join(sep)
}

function getGenres(data) {
  return joinList((data?.genres || []).map(g => g.name), 12)
}

function getLanguages(data) {
  return joinList((data?.spoken_languages || []).map(l => l.english_name || l.name), 8)
}

function getCountries(data) {
  return joinList((data?.production_countries || []).map(c => c.name), 8)
}

function getCompanies(data) {
  return joinList((data?.production_companies || []).map(c => c.name), 10)
}

function getNetworks(data) {
  return joinList((data?.networks || []).map(n => n.name), 10)
}

function getKeywords(data) {
  const kw =
    data?.keywords?.keywords ||
    data?.keywords?.results ||
    data?.keywords ||
    []
  return joinList((kw || []).map(k => k.name).filter(Boolean), 12)
}

function getRuntime(data, isTV) {
  if (isTV) {
    const runtimes = data?.episode_run_time || []
    if (runtimes.length) {
      const avg = Math.round(runtimes.reduce((a, b) => a + b, 0) / runtimes.length)
      return `${avg} دقيقة للحلقة`
    }
    return 'غير معروف'
  }
  return data?.runtime ? `${data.runtime} دقيقة` : 'غير معروف'
}

function getCertification(data, isTV) {
  if (isTV) {
    const ratings = data?.content_ratings?.results || []
    const eg = ratings.find(r => r.iso_3166_1 === 'EG')
    const us = ratings.find(r => r.iso_3166_1 === 'US')
    return eg?.rating || us?.rating || ratings[0]?.rating || 'غير متوفر'
  }

  const releases = data?.release_dates?.results || []
  const eg = releases.find(r => r.iso_3166_1 === 'EG')
  const us = releases.find(r => r.iso_3166_1 === 'US')
  const src = eg || us || releases[0]
  const cert = src?.release_dates?.find(r => r.certification)?.certification
  return cert || 'غير متوفر'
}

function pickTrailer(data) {
  const vids = data?.videos?.results || []
  const yt = vids.find(v =>
    v.site === 'YouTube' &&
    ['Trailer', 'Teaser', 'Clip'].includes(v.type)
  )
  return yt ? `https://www.youtube.com/watch?v=${yt.key}` : null
}

function normalizeText(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .trim()
}

function scoreResult(query, item) {
  const q = normalizeText(query)
  const title = normalizeText(item.title || item.name || item.original_title || item.original_name || '')
  const orig = normalizeText(item.original_title || item.original_name || '')
  let score = 0

  if (title === q) score += 100
  if (orig === q) score += 90
  if (title.includes(q) && q.length > 2) score += 60
  if (orig.includes(q) && q.length > 2) score += 50
  if (item.popularity) score += Math.min(item.popularity / 10, 20)
  if (item.vote_average) score += item.vote_average * 2

  return score
}

function pickBestResult(query, results = []) {
  if (!results.length) return null
  return results.slice().sort((a, b) => scoreResult(query, b) - scoreResult(query, a))[0]
}

async function tmdbGet(path, key, params = {}, language = 'ar') {
  const res = await http.get(`${TMDB_BASE}${path}`, {
    params: {
      api_key: key,
      language,
      ...params
    }
  })
  return res.data
}

async function searchTMDB(query) {
  const languages = ['ar', 'en-US', '']
  for (const key of API_KEYS) {
    for (const language of languages) {
      try {
        const data = await tmdbGet('/search/multi', key, {
          query,
          include_adult: false,
          page: 1
        }, language)

        const best = pickBestResult(query, data?.results || [])
        if (!best) continue

        const type =
          best.media_type === 'movie' ? 'movie' :
          best.media_type === 'tv' ? 'tv' :
          best.media_type === 'person' ? 'person' : null

        if (!type) continue
        return { key, best, type }
      } catch {
        continue
      }
    }
  }
  return null
}

function mergeData(arResult, enResult, type) {
  const ar = arResult.status === 'fulfilled' ? arResult.value : null
  const en = enResult.status === 'fulfilled' ? enResult.value : null
  const data = ar || en
  if (!data) return null

  const fallback = en || ar || {}
  const merged = { ...fallback, ...data }

  const textFields = [
    'title', 'name', 'overview', 'tagline', 'original_title', 'original_name',
    'biography', 'place_of_birth', 'homepage', 'status'
  ]

  for (const field of textFields) {
    merged[field] = firstNonEmpty(data?.[field], en?.[field], ar?.[field], fallback?.[field])
  }

  if (type === 'person') {
    merged.combined_credits = data?.combined_credits || en?.combined_credits || ar?.combined_credits || {}
  }

  return merged
}

async function fetchDetailedData(key, type, id) {
  if (type === 'person') {
    const [ar, en] = await Promise.allSettled([
      tmdbGet(`/person/${id}`, key, {
        append_to_response: 'combined_credits,external_ids,images,tagged_images,translations,changes'
      }, 'ar'),
      tmdbGet(`/person/${id}`, key, {
        append_to_response: 'combined_credits,external_ids,images,tagged_images,translations,changes'
      }, 'en-US')
    ])

    return mergeData(ar, en, 'person')
  }

  const append =
    type === 'movie'
      ? 'credits,external_ids,images,videos,recommendations,similar,keywords,release_dates,watch/providers,alternative_titles,translations,reviews'
      : 'credits,aggregate_credits,external_ids,images,videos,recommendations,similar,keywords,content_ratings,watch/providers,alternative_titles,translations,reviews'

  const [ar, en] = await Promise.allSettled([
    tmdbGet(`/${type}/${id}`, key, { append_to_response: append }, 'ar'),
    tmdbGet(`/${type}/${id}`, key, { append_to_response: append }, 'en-US')
  ])

  return mergeData(ar, en, type)
}

async function findViaIMDb(query) {
  try {
    const html = await http.get(`https://www.imdb.com/find?q=${encodeURIComponent(query)}`, {
      headers: { 'User-Agent': USER_AGENT }
    })
    const $ = cheerio.load(html.data)
    const href = $('a.ipc-metadata-list-summary-item__t').first().attr('href') || ''
    const imdbId = href.match(/\/(tt\d+)\//)?.[1] || href.match(/(tt\d+)/)?.[1]
    return imdbId || null
  } catch {
    return null
  }
}

async function fallbackIMDbToTMDB(query) {
  const imdbId = await findViaIMDb(query)
  if (!imdbId) return null

  for (const key of API_KEYS) {
    try {
      const found = await tmdbGet(`/find/${imdbId}`, key, {
        external_source: 'imdb_id'
      }, 'ar')

      const movie = found?.movie_results?.[0]
      const tv = found?.tv_results?.[0]
      const person = found?.person_results?.[0]

      if (movie) return { key, best: movie, type: 'movie' }
      if (tv) return { key, best: tv, type: 'tv' }
      if (person) return { key, best: person, type: 'person' }
    } catch {
      continue
    }
  }
  return null
}

function topCast(data, isPerson = false) {
  if (isPerson) {
    const cast = data?.combined_credits?.cast || data?.movie_credits?.cast || data?.tv_credits?.cast || []
    return cast
      .slice()
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 12)
      .map(x => `  ▫️ *${x.title || x.name || 'غير معروف'}*${x.character ? ` ⤍ (${x.character})` : ''}`)
      .join('\n') || 'غير متوفر'
  }

  const cast = data?.credits?.cast || []
  return cast
    .slice(0, 12)
    .map(c => `  ▫️ *${c.name}* ⤍ (${c.character || 'غير محدد'})`)
    .join('\n') || 'غير متوفر'
}

function topCrew(data, isTV) {
  if (isTV) {
    const creators = data?.created_by || []
    const crew = data?.aggregate_credits?.crew || data?.credits?.crew || []

    const showrunners = creators.map(c => `  ▫️ *${c.name}* ⤍ (مبتكر العمل)`)
    const staff = crew
      .filter(c => ['Director', 'Executive Producer', 'Writer', 'Producer'].includes(c.job))
      .slice(0, 8)
      .map(c => `  ▫️ *${c.name}* ⤍ (${c.job || 'فريق العمل'})`)

    return [...showrunners, ...staff].slice(0, 12).join('\n') || 'غير متوفر'
  }

  const crew = data?.credits?.crew || []
  return crew
    .filter(c => ['Director', 'Producer', 'Writer', 'Screenplay', 'Executive Producer', 'Story'].includes(c.job))
    .slice(0, 12)
    .map(c => `  ▫️ *${c.name}* ⤍ (${c.job || 'فريق العمل'})`)
    .join('\n') || 'غير متوفر'
}

function topSeasons(data) {
  const seasons = data?.seasons || []
  if (!seasons.length) return 'غير متوفر'
  return seasons
    .slice(0, 10)
    .map(s => {
      const label = s.season_number === 0 ? 'الحلقات الخاصة' : `الموسم ${s.season_number}`
      return `  ▫️ *${label}* ⤍ ${s.name || 'بدون اسم'} (${s.episode_count || 0} حلقة)`
    })
    .join('\n')
}

function linksFromExternalIds(data) {
  const ext = data?.external_ids || {}
  const links = []

  if (ext.imdb_id) links.push(`  🌐 IMDb: https://www.imdb.com/title/${ext.imdb_id}/`)
  if (ext.facebook_id) links.push(`  🌐 فيسبوك: https://www.facebook.com/${ext.facebook_id}`)
  if (ext.instagram_id) links.push(`  🌐 إنستغرام: https://www.instagram.com/${ext.instagram_id}`)
  if (ext.twitter_id) links.push(`  🌐 إكس: https://x.com/${ext.twitter_id}`)
  if (ext.wikidata_id) links.push(`  🌐 ويكي بيانات: https://www.wikidata.org/wiki/${ext.wikidata_id}`)

  return links.length ? links.join('\n') : 'غير متوفر'
}

function buildPrettyReport(data, type, sourceLabel, originalQuery) {
  const isTV = type === 'tv'
  const isPerson = type === 'person'

  if (isPerson) {
    const name = firstNonEmpty(data.name, data.original_name, 'غير معروف')
    const knownFor = data.known_for_department || 'غير معروف'
    const birthday = fmtDate(data.birthday)
    const deathday = fmtDate(data.deathday)
    const place = data.place_of_birth || 'غير معروف'
    const pop = safeNum(data.popularity, 1)
    const bio = data.biography || 'لا توجد سيرة متاحة.'
    const knownWorks = topCast(data, true)
    const links = linksFromExternalIds(data)

    const report = `
✨ ━━━━━━ ❖ ❰ *بطاقة شخصية* ❱ ❖ ━━━━━━ ✨

👤 *الاسم:* ${name}
💼 *المجال:* ${knownFor}
🎂 *تاريخ الميلاد:* ${birthday}
☠️ *تاريخ الوفاة:* ${deathday}
📍 *مكان الميلاد:* ${place}
🔥 *نسبة الشهرة:* ${pop}

📜 ━━━ ❨ *السيرة الذاتية* ❩ ━━━ 📜
${bio}

🎬 ━━━ ❨ *أبرز الأعمال* ❩ ━━━ 🎬
${knownWorks}

🔗 ━━━ ❨ *الروابط الخارجية* ❩ ━━━ 🔗
${links}

📌 *المصدر:* ${sourceLabel}
🔍 *الاستعلام:* ${originalQuery}
✨ ━━━━━━━━━━━━━━━━━━━━━━━━ ✨`.trim()

    return { report, poster: pickPoster(data) }
  }

  const title = firstNonEmpty(data.title, data.name, 'غير معروف')
  const originalTitle = firstNonEmpty(data.original_title, data.original_name, 'N/A')
  const year = getYear(data.release_date || data.first_air_date)
  const rating = safeNum(data.vote_average, 1)
  const votes = data.vote_count ?? 'N/A'
  const tagline = data.tagline || 'غير متوفر'
  const overview = data.overview || 'الوصف غير متوفر.'
  const runtime = getRuntime(data, isTV)
  const genres = getGenres(data)
  const countries = getCountries(data)
  const languages = getLanguages(data)
  const companies = getCompanies(data)
  const networks = getNetworks(data)
  const keywords = getKeywords(data)
  const certification = getCertification(data, isTV)
  const status = data.status || 'غير معروف'
  const homepage = data.homepage || 'غير متوفر'
  const trailer = pickTrailer(data) || 'غير متوفر'
  const links = linksFromExternalIds(data)
  const cast = topCast(data)
  const crew = topCrew(data, isTV)

  let sectionTwo = ''

  if (isTV) {
    const seasons = topSeasons(data)
    const eps = data.number_of_episodes ?? 'غير معروف'
    const ses = data.number_of_seasons ?? 'غير معروف'

    sectionTwo = `
📺 ━━━ ❨ *تفاصيل المسلسل* ❩ ━━━ 📺
🔹 *عدد المواسم:* ${ses}
🔹 *عدد الحلقات:* ${eps}
🔹 *الحالة:* ${status}
📡 *الشبكات:* ${networks || 'غير متوفر'}

📜 *قائمة المواسم:*
${seasons}`
  } else {
    sectionTwo = `
🎥 ━━━ ❨ *تفاصيل الفيلم* ❩ ━━━ 🎥
💰 *الميزانية:* ${fmtMoney(data.budget)}
💵 *الإيرادات:* ${fmtMoney(data.revenue)}
🔞 *التصنيف العمري:* ${certification}
⏱️ *المدة:* ${runtime}`
  }

  const providers =
    data?.['watch/providers']?.results?.EG?.flatrate?.map(x => x.provider_name).join(' • ') ||
    data?.['watch/providers']?.results?.EG?.rent?.map(x => x.provider_name).join(' • ') ||
    data?.['watch/providers']?.results?.EG?.buy?.map(x => x.provider_name).join(' • ') ||
    data?.['watch/providers']?.results?.US?.flatrate?.map(x => x.provider_name).join(' • ') ||
    'غير متوفر'

  const recs =
    (data?.recommendations?.results || data?.similar?.results || [])
      .slice(0, 6)
      .map(r => `  ▫️ *${r.title || r.name}*`)
      .join('\n') || 'غير متوفر'

  const report = `
✨ ━━━━━━ ❖ ❰ *تقرير سينمائي* ❱ ❖ ━━━━━━ ✨

🎬 *الاسم:* ${title}
🔤 *الاسم الأصلي:* ${originalTitle}
📅 *سنة الإنتاج:* ${year}
⭐ *التقييم:* ${rating} / 10 ❨${votes} صوت❩
🎭 *النوع:* ${genres || 'غير متوفر'}
🌍 *البلدان:* ${countries || 'غير متوفر'}
🗣️ *اللغات:* ${languages || 'غير متوفر'}
📌 *الحالة:* ${status}
💬 *الشعار:* _${tagline}_
🌐 *الموقع الرسمي:* ${homepage}
${sectionTwo}

📖 ━━━ ❨ *القصة* ❩ ━━━ 📖
${overview}

👥 ━━━ ❨ *طاقم التمثيل الرئيسي* ❩ ━━━ 👥
${cast}

🎬 ━━━ ❨ *فريق العمل والطاقم الفني* ❩ ━━━ 🎬
${crew}

🏢 *الشركات المنتجة:* ${companies || 'غير متوفر'}
🏷️ *الكلمات الدلالية:* ${keywords || 'غير متوفر'}
📺 *منصات العرض:* ${providers}

🔗 ━━━ ❨ *الروابط الخارجية* ❩ ━━━ 🔗
${links}

🎥 ━━━ ❨ *الإعلان التشويقي* ❩ ━━━ 🎥
🍿 *التريلر:* ${trailer}

💡 ━━━ ❨ *توصيات وأعمال مشابهة* ❩ ━━━ 💡
${recs}

📌 *المصدر:* ${sourceLabel}
🔍 *الاستعلام:* ${originalQuery}
✨ ━━━━━━━━━━━━━━━━━━━━━━━━ ✨`.trim()

  return { report, poster: pickPoster(data) }
}

const handler = async (m, { conn, text }) => {
  const query = text?.trim()
  if (!query) {
    return m.reply('❗ يرجى كتابة اسم فيلم، مسلسل، أو شخصية بعد الأمر.')
  }

  await m.reply('🔎 *جاري البحث واستخراج التقرير...*')

  let picked = await searchTMDB(query)
  let sourceLabel = 'TMDB'

  if (!picked) {
    picked = await fallbackIMDbToTMDB(query)
    if (picked) sourceLabel = 'IMDb → TMDB'
  }

  if (!picked) {
    return m.reply('❌ لم يتم العثور على أي نتيجة مطابقة.')
  }

  try {
    const data = await fetchDetailedData(picked.key, picked.type, picked.best.id)
    if (!data) return m.reply('❌ حدث خطأ أثناء جلب تفاصيل البيانات.')

    const { report, poster } = buildPrettyReport(data, picked.type, sourceLabel, query)

    await conn.sendMessage(
      m.chat,
      {
        image: { url: poster },
        caption: report
      },
      { quoted: m }
    )
  } catch (err) {
    console.error(err)
    return m.reply('❌ حدث خطأ أثناء إعداد وتنسيق التقرير.')
  }
}

// إضافة أمر "فيلم" ضمن قائمة الأوامر
handler.command = ['بحث', 'معلومات', 'فيلم', 'مسلسل', 'مجلة', 'movie', 'tv', 'person']
export default handler