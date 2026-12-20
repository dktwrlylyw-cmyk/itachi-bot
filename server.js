/**
 * Hosted entry point (same idea as SUDO-BOT):
 * loads .env, opens an HTTP health endpoint so the host sees the service alive,
 * then starts the bot (index.js).
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);

// Tiny .env loader (no extra package)
function loadEnvFile() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && value && process.env[key] === undefined) process.env[key] = value;
  }
}
loadEnvFile();

const port = Number.parseInt(process.env.PORT || '3000', 10);
const healthServer = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok', service: 'ITACHI-BOT', uptime: Math.round(process.uptime()) }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Not found' }));
});
healthServer.on('error', (e) => console.error('⚠️ Health server error:', e?.message || e));
healthServer.listen(port, '0.0.0.0', () => {
  console.log(`✅ ITACHI-BOT health endpoint listening on port ${port}`);
});

console.log('🚀 Starting ITACHI WhatsApp bot...');
await import('./index.js');

const shutdown = () => {
  healthServer.close();
  process.exit(0);
};
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
