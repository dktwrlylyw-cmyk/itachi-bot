let handler = async (m, { conn }) => {
    await conn.circular(m.chat, { vid: "https://files.catbox.moe/4b2hc7.mp4", sec: 200 }, m);
}

handler.command = ["غوجو"];
handler.usePrefix = false;

export default handler;