const handler = async (m, { conn }) => {
  await conn.sendMessage(m.chat, {
    audio: { url: "https://files.catbox.moe/77h42n.m4a" },
    mimetype: "audio/mp4",
    ptt: true // لو عايزه يبعت كفويس، خليها false لو عايزه كصوت عادي
  }, { quoted: m });
};

handler.help = ["جيار"];
handler.tags = ["fun"];
handler.command = ["جيار"];

export default handler;