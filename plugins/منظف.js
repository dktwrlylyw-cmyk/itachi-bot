import fs from 'fs';
import path from 'path';

// ينظف فقط مجلد tmp الخاص بالبوت (وليس /tmp الخاص بالنظام/الاستضافة)
// ويحذف الملفات الأقدم من 30 دقيقة فقط.
const TMP_DIR = path.join(process.cwd(), 'tmp');
const MAX_AGE_MS = 30 * 60 * 1000;

function cleanTmp() {
    try {
        if (!fs.existsSync(TMP_DIR)) return;
        const now = Date.now();
        for (const name of fs.readdirSync(TMP_DIR)) {
            const file = path.join(TMP_DIR, name);
            try {
                const st = fs.statSync(file);
                if (now - st.mtimeMs > MAX_AGE_MS) fs.rmSync(file, { recursive: true, force: true });
            } catch (e) {}
        }
    } catch (e) {}
}

if (!global.__tmpCleaner) {
    global.__tmpCleaner = setInterval(cleanTmp, 10 * 60 * 1000);
    global.__tmpCleaner.unref?.();
}

export default async function before(m) {
    return false;
}
