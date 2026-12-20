import fs from 'node:fs';
import process from 'node:process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const currentMajor = Number(process.versions.node.split('.')[0]);
console.log(`[ITACHI] auto-start: Node.js ${process.version}`);

if (!Number.isFinite(currentMajor) || currentMajor < 20) {
  console.error(`[ITACHI] Node.js 20+ is required; found ${process.version}.`);
  process.exit(1);
}

for (const file of ['server.js', 'index.js', 'sub.js', 'telegram_install.js', 'telegram_commands.js', 'config.telegram.js', 'system/control.js', 'system/UltraDB.js']) {
  if (!fs.existsSync(path.join(root, file))) {
    console.error(`[ITACHI] Required file is missing: ${file}`);
    process.exit(1);
  }
}

// Never die on a stray error: log it and keep running.
process.on('uncaughtException', (e) => console.error('[ITACHI] Uncaught exception:', e?.stack || e));
process.on('unhandledRejection', (e) => console.error('[ITACHI] Unhandled rejection:', e?.stack || e));

try {
  await import('./server.js');
} catch (error) {
  console.error('[ITACHI] Startup failed:', error?.stack || error);
  process.exit(1);
}
