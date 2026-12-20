const run = async (m, { bot, conn }) => {
const res = (await bot.errors()).map(x => `\nfile: ${x.file}\ncommand: ${x.command}\nerror: ${x.error}\n==============`).join(" ")
m.reply(res)
}
run. command = ["الايرورات"]
run.usage = ["الايرورات"];
run.category = "owner";
run.owner = true;
export default run