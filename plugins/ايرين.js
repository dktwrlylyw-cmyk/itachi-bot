let handler = async (m, { conn }) => {
    await conn.circular(m.chat, { vid: "https://files.catbox.moe/fofzsq.mp4", sec: 200 }, m);
}

handler.command = ["ايرن"];
handler.usePrefix = false;

export default handler;