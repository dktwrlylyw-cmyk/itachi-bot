const example = async (m, { conn }) => {

conn.circular(m.chat, { 
   vid: "https://files.catbox.moe/07lv91.mp4", // video url or buffer
   sec: 200 // duration in seconds
}, m)

};

example.usage = ["تست7"]
example.category = "example";
example.command = ["تست7"]
export default example;