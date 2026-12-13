import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { AppError, createStore } from './store.mjs';
import { createAI } from './ai/advice.mjs';
import { knowledge, reasonFor } from './ai/knowledge.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self' https://cdn.jsdelivr.net; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
async function readJson(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new AppError(415, 'CONTENT_TYPE', '請使用 JSON 格式。');
  let body = '';
  for await (const chunk of req) { body += chunk; if (body.length > 16000) throw new AppError(413, 'TOO_LARGE', '內容太長了。'); }
  try { const v = JSON.parse(body || '{}'); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch { /* fall through */ }
  throw new AppError(400, 'INVALID_JSON', '內容格式有誤。');
}

export function createApp({ now = Date.now, dbPath = process.env.SQLITE_PATH || path.join(ROOT, 'data', 'sugarless.sqlite'), apiKey = process.env.GEMINI_API_KEY, model = process.env.GEMINI_MODEL, themeOverride = process.env.SUGARLESS_THEME || null, trustProxy = process.env.TRUST_PROXY === '1' } = {}) {
  const store = createStore({ filename: dbPath, now, themeOverride });
  // Behind a hosting proxy (Render, Fly, Cloud Run) the client IP comes from X-Forwarded-For.
  const clientIp = req => (trustProxy && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress;
  const ai = createAI({ apiKey, model: model || undefined });
  const limits = new Map();
  const timer = setInterval(() => { for (const [k, v] of limits) if (now() - v.started > 15 * 60000) limits.delete(k); }, 60000).unref();
  function limit(key, max) {
    const l = limits.get(key) || { started: now(), count: 0 };
    if (++l.count > max) throw new AppError(429, 'RATE_LIMIT', '操作有點頻繁，稍後再試。');
    limits.set(key, l);
  }

  const POST = {
    '/api/onboarding': (u, d) => store.onboard(u.id, d),
    '/api/logs': (u, d) => store.addLog(u.id, d),
    '/api/logs/delete': (u, d) => store.deleteLog(u.id, d),
    '/api/logs/preview': (u, d) => { const r = store.previewTip(u.id, d); return r.tip ? { ...r, tip: { ...r.tip, reason: reasonFor(r.tip.id) } } : r; },
    '/api/tips/snooze': (u, d) => store.snoozeTip(u.id, d),
    '/api/weekly-cup/accept': u => store.acceptWeeklyCup(u.id),
    '/api/weekly-cup/skip': u => store.skipWeeklyCup(u.id),
    '/api/pet/pet': u => store.petPet(u.id),
    '/api/pet/switch': (u, d) => store.switchPet(u.id, d),
    '/api/pet/unlock': (u, d) => store.unlockPet(u.id, d),
    '/api/shop/buy': (u, d) => store.buy(u.id, d),
    '/api/shop/place': (u, d) => store.place(u.id, d),
    '/api/shop/move': (u, d) => store.move(u.id, d),
    '/api/settings': (u, d) => store.settings(u.id, d),
    '/api/friends/add': (u, d) => store.addFriend(u.id, d),
    '/api/friends/remove': (u, d) => store.removeFriend(u.id, d),
  };

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', CSP);
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        if (req.headers.origin) { let ok = false; try { ok = new URL(req.headers.origin).host === req.headers.host; } catch { /* bad origin */ } if (!ok) throw new AppError(403, 'ORIGIN', '請從 Sugarless 頁面操作。'); }
        if (req.headers['sec-fetch-site'] === 'cross-site') throw new AppError(403, 'ORIGIN', '請從 Sugarless 頁面操作。');
        const p = url.pathname;
        if (req.method === 'GET') {
          if (p === '/api/health') return send(res, 200, { ok: true, ai: Boolean(apiKey?.trim()), retrieval: ai.retriever.mode });
          if (p === '/api/knowledge') return send(res, 200, { sources: knowledge });
          if (p === '/api/session') return send(res, 200, { user: store.currentUser(req) });
          const user = store.requireUser(req);
          if (p === '/api/state') return send(res, 200, store.state(user.id));
          if (p === '/api/race') return send(res, 200, store.race(user.id, url.searchParams.get('mode') === 'friends' ? 'friends' : 'self'));
          if (p === '/api/friends') return send(res, 200, store.friends(user.id));
          if (p === '/api/report') return send(res, 200, store.report(user.id));
          if (p === '/api/advice') { limit('advice:' + user.id, 20); return send(res, 200, await ai.advise(store.adviceFacts(user.id))); }
          if (p === '/api/review') { limit('review:' + user.id, 20); return send(res, 200, await ai.review(store.reviewFacts(user.id))); }
          throw new AppError(404, 'NOT_FOUND', '找不到這個操作。');
        }
        if (req.method !== 'POST') throw new AppError(405, 'METHOD', '不支援這個方法。');
        const data = await readJson(req);
        limit('ip:' + clientIp(req), 300);
        if (p === '/api/auth/register' || p === '/api/auth/login') {
          limit('auth:' + clientIp(req), 20);
          const r = await store[p.endsWith('register') ? 'register' : 'login'](data);
          store.logout(req);
          res.setHeader('Set-Cookie', store.cookie(req, r.token));
          return send(res, p.endsWith('register') ? 201 : 200, { user: r.user });
        }
        if (p === '/api/auth/logout') { store.logout(req); res.setHeader('Set-Cookie', store.cookie(req)); return send(res, 200, { ok: true }); }
        if (p === '/api/ask') {
          const user = store.requireUser(req);
          limit('ask:' + user.id, 30);
          if (typeof data.question !== 'string' || !data.question.trim()) throw new AppError(400, 'BAD_REQUEST', '想問什麼呢？');
          return send(res, 200, await ai.ask(data.question));
        }
        const handler = POST[p];
        if (!handler) throw new AppError(404, 'NOT_FOUND', '找不到這個操作。');
        return send(res, 200, handler(store.requireUser(req), data));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new AppError(405, 'METHOD', '不支援這個操作。');
      const file = path.resolve(PUBLIC, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
      if (!file.startsWith(PUBLIC + path.sep) || !TYPES[path.extname(file)] || !(await stat(file)).isFile()) throw new AppError(404, 'NOT_FOUND', '找不到頁面。');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-store', 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (error instanceof AppError) return send(res, error.status, { code: error.code, error: error.message });
      if (error.code === 'ENOENT' || error instanceof URIError) return send(res, 404, { error: '找不到頁面。' });
      console.error('Request failed:', error.name, error.message);
      send(res, 500, { code: 'INTERNAL', error: '剛剛有個小問題，請再試一次。' });
    }
  });
  server.on('close', () => { clearInterval(timer); store.close(); });
  server.store = store;
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const envPath = path.join(ROOT, '.env');
  if (existsSync(envPath)) process.loadEnvFile(envPath);
  const port = Number(process.env.PORT || 3100), host = process.env.HOST || '127.0.0.1';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Sugarless: http://${host}:${port}`);
    console.log(`Gemini: ${process.env.GEMINI_API_KEY?.trim() ? 'configured' : 'not configured (今日建議 uses built-in tips)'}`);
  });
  app.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. Change PORT in .env.` : `Server error: ${e.code}`); process.exitCode = 1; });
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => app.close(() => process.exit(0)));
}
