const foods = [
  {
    name: "ملوخية 🥬",
    image: "https://i.postimg.cc/LXtrdL2v/a70428c620b92839af3ed107f768787f.jpg"
  },
  {
    name: "خرا 💩",
    image: "https://i.postimg.cc/yYQ2zVC8/491d63a66b8d6e38f831f2facbe5105f.jpg"
  },
  {
    name: "كبسة 🍗",
    image: "https://i.postimg.cc/50gnq3fT/25cf7644f8cd99d138d1e8c170f9aa45.jpg"
  },
  {
    name: "كسكسي 🥣",
    image: "https://i.postimg.cc/HLC2qKnH/5b8871740da41690618cc8ea75aad208.jpg"
  },
  {
    name: "محشي 🍃",
    image: "https://i.postimg.cc/SQtGSjRC/df4cee86df29ecef094278fadd4fe8b5.jpg"
  },
  {
    name: "بطاطس 🍟",
    image: "https://i.postimg.cc/fbZc292P/cb8ddc75ed3183569377fc99a0c80ac1.jpg"
  },
  {
    name: "شاورما 🌯",
    image: "https://i.postimg.cc/1RTpxT7p/34b73bf715e539f6f5e6eaf0f9e75ddf.jpg"
  },
  {
    name: "برجر 🍔",
    image: "https://i.postimg.cc/rmst3C1K/5618525bb780216cc94451301e881546.jpg"
  },
  {
    name: "منسف 🍖",
    image: "https://i.postimg.cc/PrWzmy2k/b214908b92ae2c4690b9e9eeba264415.jpg"
  },
  {
    name: "كشري 🍛",
    image: "https://i.postimg.cc/MTf1Xmv9/81631f62740ac71c864519c435b84fca.jpg"
  }
]

let handler = async (m, { conn }) => {
  const food = foods[Math.floor(Math.random() * foods.length)]

  const caption = `
╭━━━〔 🍽️ 〕━━━⬣

│ 🕸 *𝕴𝕿𝕬𝕮𝕳𝕴_𝕭𝖔𝖙* 🕸
│
│ 🍜 ⇢ *الوجبة المختارة لك اليوم*
│
│ 🍴 ⇢ *${food.name}*
│
│ 😋 ⇢ بالهنا والشفا!
│
╰━━━━━━━━━━━━━━⬣
`

  await conn.sendMessage(
    m.chat,
    {
      image: { url: food.image },
      caption
    },
    { quoted: m }
  )
}

handler.help = ['اكلني']
handler.tags = ['fun']
handler.command = ['اكلني']

export default handler