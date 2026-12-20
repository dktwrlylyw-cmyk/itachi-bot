import fs from 'fs';
import path from 'path';

const handler = async (m, { conn, bot, text, command }) => {
    try {
        if (!m.isOwner) {
            return m.reply('❌ هذا الأمر مخصص للمطور فقط.');
        }

        if (!text) {
            return m.reply(
`_🕸 طريقة الاستخدام_ — *.${command} اسم_الملف*
> مثال: .${command} menu`
            );
        }

        const base = bot?.config?.commandsPath || './plugins';
        const targetName = text.trim().replace(/\.js$/i, '');

        const findFile = (name) => {
            const search = (dir) => {
                if (!fs.existsSync(dir)) return null;

                const items = fs.readdirSync(dir);

                for (const item of items) {
                    const fullPath = path.join(dir, item);

                    if (fs.statSync(fullPath).isDirectory()) {
                        const found = search(fullPath);
                        if (found) return found;
                    } else if (item.toLowerCase() === `${name.toLowerCase()}.js`) {
                        return fullPath;
                    }
                }

                return null;
            };

            return search(base);
        };

        const filePath = findFile(targetName);

        if (!filePath) {
            return m.reply(`❌ لم يتم العثور على الملف: ${targetName}.js`);
        }

        const fileContent = fs.readFileSync(filePath, 'utf8');
        const relativePath = path.relative(base, filePath);

        if (typeof conn.sendAiMessage === 'function') {
            return await conn.sendAiMessage(m.chat, [
                {
                    type: 2,
                    text: `📄 مسار الملف:\n\`${relativePath}\``,
                    contextInfo: {
                        isForwarded: true,
                        forwardingScore: 1
                    }
                },
                {
                    type: 5,
                    codeMetadata: {
                        language: "javascript",
                        code: fileContent
                    },
                    contextInfo: {
                        isForwarded: true,
                        forwardingScore: 1
                    }
                }
            ]);
        }

        // إذا لم تكن sendAiMessage مدعومة
        return m.reply(
`📄 الملف: ${relativePath}\n\n\`\`\`javascript\n${fileContent}\n\`\`\``
        );

    } catch (error) {
        console.error(error);
        return m.reply(`❌ ${error.message}`);
    }
};

handler.category = 'owner';
handler.help = ['كود'];
handler.usage = ['كود <اسم_الملف>'];
handler.command = ['كود', 'getcode', 'cat'];
handler.owner = true;

export default handler;