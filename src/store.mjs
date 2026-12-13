import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import {
  COINS, DRINKS, ITEMS, STATUS_NAME, bmiStatus, cleanBody, dailyKcal, sugarGoal, PETS, SIZES, SWEETS, WEEKDAYS, addDays, dayKey, dayTotals, intimacyLevel,
  metGoal, normaliseEntry, sameItem, savedShare, streakEnding, themeFor, tipFor, weekDistances, weekStart, weekdayIndex,
} from '../public/js/core.js';

export class AppError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}
const bad = message => { throw new AppError(400, 'INPUT', message); };

// Password hashing and sessions follow the Night Harbor account module.
const derive = promisify(scrypt);
const HASH_OPTIONS = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const SESSION_MS = 30 * 86400000;
const COOKIE = 'sugarless_session';
const tokenHash = t => createHash('sha256').update(t).digest('hex');
const TIP_SNOOZE_MS = 14 * 86400000;
export const BACKFILL_DAYS = 30;

// themeOverride is for demos only (env SUGARLESS_THEME); players always get the theme of the real date.
export function createStore({ filename, now = Date.now, themeOverride = null }) {
  if (filename !== ':memory:') mkdirSync(path.dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL, friend_code TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS profiles(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, onboarding TEXT, goal INTEGER NOT NULL DEFAULT 50,
      active_pet TEXT NOT NULL DEFAULT 'tangwan', intimacy INTEGER NOT NULL DEFAULT 0, best_streak INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS logs(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL, at INTEGER NOT NULL,
      kind TEXT NOT NULL, name TEXT NOT NULL, label TEXT NOT NULL, detail TEXT NOT NULL, sugar REAL NOT NULL, own_cup INTEGER NOT NULL DEFAULT 0, price INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS logs_user_day ON logs(user_id, day);
    CREATE TABLE IF NOT EXISTS coins(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, ref TEXT NOT NULL, at INTEGER NOT NULL, amount INTEGER NOT NULL,
      reason TEXT NOT NULL, seen INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id, ref));
    CREATE TABLE IF NOT EXISTS owned(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, item TEXT NOT NULL, placed INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL, PRIMARY KEY(user_id, item));
    CREATE TABLE IF NOT EXISTS pets(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, pet TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(user_id, pet));
    CREATE TABLE IF NOT EXISTS friends(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, friend_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, at INTEGER NOT NULL, PRIMARY KEY(user_id, friend_id));
    CREATE TABLE IF NOT EXISTS tip_snooze(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, tip TEXT NOT NULL, until INTEGER NOT NULL, PRIMARY KEY(user_id, tip));
    CREATE TABLE IF NOT EXISTS weekly_cup(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, week_start TEXT NOT NULL, drink TEXT NOT NULL,
      size TEXT NOT NULL, sweet TEXT NOT NULL, ice TEXT NOT NULL, toppings TEXT NOT NULL, from_sugar REAL NOT NULL, target_size TEXT NOT NULL,
      target_sweet TEXT NOT NULL, target_sugar REAL NOT NULL, occurrences INTEGER NOT NULL, status TEXT NOT NULL, accepted_at INTEGER,
      tracked_log_id TEXT, PRIMARY KEY(user_id, week_start));
    CREATE TABLE IF NOT EXISTS pet_days(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(user_id, day));`);

  try { db.exec('ALTER TABLE profiles ADD COLUMN body TEXT'); } catch { /* already there */ }
  try { db.exec('ALTER TABLE owned ADD COLUMN pos TEXT'); } catch { /* already there */ }
  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);
  function tx(fn) {
    db.exec('BEGIN IMMEDIATE');
    try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
  }

  // ---------- accounts ----------
  let hashing = 0;
  async function hash(password, salt) {
    if (hashing >= 2) throw new AppError(503, 'AUTH_BUSY', '目前登入人數較多，請稍後再試。');
    hashing++;
    try { return await derive(password, salt, 32, HASH_OPTIONS); } finally { hashing--; }
  }
  function credentials(data) {
    const username = typeof data.username === 'string' ? data.username.trim().toLowerCase() : '';
    if (!/^[a-z0-9_]{3,24}$/.test(username)) bad('帳號請使用 3 到 24 個英文字母、數字或底線。');
    if (typeof data.password !== 'string' || data.password.length < 8 || data.password.length > 128) bad('密碼請使用 8 到 128 個字元。');
    return { username, password: data.password };
  }
  const publicUser = r => ({ id: r.id, username: r.username, displayName: r.display_name, friendCode: r.friend_code });
  function session(userId) {
    const token = randomBytes(32).toString('base64url');
    run('DELETE FROM sessions WHERE expires_at <= ?', now());
    run('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)', tokenHash(token), userId, now() + SESSION_MS);
    return token;
  }
  function newFriendCode() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (;;) {
      const code = Array.from(randomBytes(6), b => abc[b % abc.length]).join('');
      if (!one('SELECT 1 FROM users WHERE friend_code=?', code)) return code;
    }
  }
  async function register(data) {
    const { username, password } = credentials(data);
    const name = typeof data.displayName === 'string' && data.displayName.trim() ? data.displayName.trim() : username;
    if (name.length > 16) bad('暱稱請填 1 到 16 個字。');
    if (one('SELECT 1 FROM users WHERE username=?', username)) throw new AppError(409, 'ACCOUNT_EXISTS', '這個帳號已被使用，請換一個。');
    const salt = randomBytes(16).toString('hex');
    const passwordHash = `scrypt$${salt}$${(await hash(password, salt)).toString('hex')}`;
    const id = randomUUID();
    tx(() => {
      run('INSERT INTO users(id,username,display_name,password_hash,friend_code,created_at) VALUES(?,?,?,?,?,?)', id, username, name, passwordHash, newFriendCode(), now());
      run('INSERT INTO profiles(user_id) VALUES(?)', id);
      run('INSERT INTO pets(user_id,pet,at) VALUES(?,?,?)', id, 'tangwan', now());
    });
    return { user: publicUser(one('SELECT * FROM users WHERE id=?', id)), token: session(id) };
  }
  async function login(data) {
    const { username, password } = credentials(data);
    const row = one('SELECT * FROM users WHERE username=?', username);
    const [, salt = '0'.repeat(32), hex = ''] = row?.password_hash.split('$') || [];
    const actual = await hash(password, salt);
    const expected = Buffer.from(hex, 'hex');
    if (!row || expected.length !== actual.length || !timingSafeEqual(actual, expected)) throw new AppError(401, 'INVALID_CREDENTIALS', '帳號或密碼不正確。');
    return { user: publicUser(row), token: session(row.id) };
  }
  function tokenFrom(req) {
    const raw = req.headers.cookie?.split(';').map(p => p.trim()).find(p => p.startsWith(COOKIE + '='))?.split('=')[1];
    return raw && /^[A-Za-z0-9_-]{43}$/.test(raw) ? raw : null;
  }
  function currentUser(req) {
    const t = tokenFrom(req);
    const row = t && one('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?', tokenHash(t), now());
    return row ? publicUser(row) : null;
  }
  function requireUser(req) {
    const u = currentUser(req);
    if (!u) throw new AppError(401, 'LOGIN_REQUIRED', '請先登入。');
    return u;
  }
  const cookie = (req, token = '') => `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${token ? SESSION_MS / 1000 : 0}${req.socket.encrypted || process.env.SECURE_COOKIES === '1' || (process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https') ? '; Secure' : ''}`;
  function logout(req) { const t = tokenFrom(req); if (t) run('DELETE FROM sessions WHERE token_hash=?', tokenHash(t)); }

  // ---------- helpers ----------
  const profileRow = uid => one('SELECT * FROM profiles WHERE user_id=?', uid);
  const balance = uid => one('SELECT COALESCE(SUM(amount),0) AS n FROM coins WHERE user_id=?', uid).n;
  function award(uid, ref, amount, reason) {
    return run('INSERT OR IGNORE INTO coins(user_id,ref,at,amount,reason) VALUES(?,?,?,?,?)', uid, ref, now(), amount, reason).changes > 0;
  }
  const logsBetween = (uid, from, to) => all('SELECT * FROM logs WHERE user_id=? AND day>=? AND day<=? ORDER BY at', uid, from, to);
  const totalsFor = (uid, from, to) => dayTotals(logsBetween(uid, from, to));
  const today = () => dayKey(now());
  const toLog = r => ({ id: r.id, day: r.day, at: r.at, kind: r.kind, name: r.name, label: r.label, detail: JSON.parse(r.detail), sugar: r.sugar, ownCup: Boolean(r.own_cup), price: r.price });
  const weeklyCupView = row => {
    const fixed = Boolean(DRINKS.find(d => d.id === row.drink)?.fixed);
    const from = { size: SIZES.find(s => s.id === row.size)?.name || row.size, sweet: fixed ? '固定糖' : SWEETS.find(s => s.id === row.sweet)?.name || row.sweet };
    const to = { size: SIZES.find(s => s.id === row.target_size)?.name || row.target_size, sweet: fixed ? '固定糖' : SWEETS.find(s => s.id === row.target_sweet)?.name || row.target_sweet };
    return {
      name: DRINKS.find(d => d.id === row.drink)?.name || row.drink,
      occurrences: row.occurrences, from, to,
      change: row.size !== row.target_size ? `改成${to.size}` : `改成${to.sweet}`,
      fromSugar: Math.round(row.from_sugar), targetSugar: Math.round(row.target_sugar),
      saved: Math.round(row.from_sugar - row.target_sugar), status: row.status,
    };
  };

  function weeklyCandidate(uid) {
    const t = today(), logs = logsBetween(uid, addDays(t, -6), t)
      .filter(l => l.kind === 'drink')
      .map(toLog)
      .filter(l => !l.detail.quick && l.detail.drink && l.detail.exact == null);
    const drinks = new Map();
    for (const log of logs) {
      const list = drinks.get(log.detail.drink) || [];
      list.push(log);
      drinks.set(log.detail.drink, list);
    }
    const candidates = [];
    for (const [drink, entries] of drinks) {
      if (entries.length < 2) continue;
      const variants = new Map();
      for (const entry of entries) {
        const key = JSON.stringify({
          size: entry.detail.size, sweet: entry.detail.sweet, ice: entry.detail.ice,
          toppings: [...(entry.detail.toppings || [])].sort(), portion: entry.detail.portion,
        });
        const variant = variants.get(key) || { detail: entry.detail, count: 0, latest: 0 };
        variant.count++;
        variant.latest = Math.max(variant.latest, entry.at);
        variants.set(key, variant);
      }
      const source = [...variants.values()].sort((a, b) => b.count - a.count || b.latest - a.latest)[0];
      const details = source.detail;
      let target = null;
      if (DRINKS.find(d => d.id === drink)?.fixed) {
        const sizeIndex = SIZES.findIndex(s => s.id === details.size);
        if (sizeIndex > 0) target = { ...details, size: SIZES[sizeIndex - 1].id };
      } else {
        const sweetIndex = SWEETS.findIndex(s => s.id === details.sweet);
        if (sweetIndex >= 0 && sweetIndex < SWEETS.length - 1) target = { ...details, sweet: SWEETS[sweetIndex + 1].id };
        else {
          const sizeIndex = SIZES.findIndex(s => s.id === details.size);
          if (sizeIndex > 0) target = { ...details, size: SIZES[sizeIndex - 1].id };
        }
      }
      if (!target) continue;
      const from = normaliseEntry({ kind: 'drink', ...details });
      const to = normaliseEntry({ kind: 'drink', ...target });
      if (from.sugar <= to.sugar) continue;
      candidates.push({
        drink, detail: details, target, fromSugar: from.sugar, targetSugar: to.sugar,
        occurrences: entries.length, variantCount: source.count,
      });
    }
    return candidates.sort((a, b) => b.occurrences - a.occurrences || b.variantCount - a.variantCount || (b.fromSugar - b.targetSugar) - (a.fromSugar - a.targetSugar))[0] || null;
  }

  function weeklyCup(uid) {
    const t = today(), ws = weekStart(t);
    const active = one("SELECT * FROM weekly_cup WHERE user_id=? AND status='accepted' ORDER BY accepted_at LIMIT 1", uid);
    if (active) return weeklyCupView(active);
    const saved = one('SELECT * FROM weekly_cup WHERE user_id=? AND week_start=?', uid, ws);
    if (saved) return weeklyCupView(saved);
    const candidate = weeklyCandidate(uid);
    if (!candidate) return null;
    return {
      ...weeklyCupView({
        drink: candidate.drink, size: candidate.detail.size, sweet: candidate.detail.sweet,
        target_size: candidate.target.size, target_sweet: candidate.target.sweet,
        from_sugar: candidate.fromSugar, target_sugar: candidate.targetSugar,
        occurrences: candidate.occurrences, status: 'pending',
      }),
    };
  }

  function respondWeeklyCup(uid, status) {
    const ws = weekStart(today());
    if (one("SELECT 1 FROM weekly_cup WHERE user_id=? AND status='accepted'", uid)) bad('先完成上次選的一杯，再來挑下一個目標吧。');
    if (one('SELECT 1 FROM weekly_cup WHERE user_id=? AND week_start=?', uid, ws)) bad('這週的一杯已經選好了。');
    const candidate = weeklyCandidate(uid);
    if (!candidate) bad('目前還沒有足夠的飲料紀錄，先記下常喝的飲料吧。');
    run(`INSERT INTO weekly_cup(user_id,week_start,drink,size,sweet,ice,toppings,from_sugar,target_size,target_sweet,target_sugar,occurrences,status,accepted_at)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    uid, ws, candidate.drink, candidate.detail.size, candidate.detail.sweet, candidate.detail.ice,
    JSON.stringify(candidate.detail.toppings || []), candidate.fromSugar, candidate.target.size, candidate.target.sweet,
    candidate.targetSugar, candidate.occurrences, status, status === 'accepted' ? now() : null);
    return state(uid);
  }

  // Rewards are settled lazily whenever the player opens the app; refs make every award happen at most once.
  function settle(uid) {
    const p = profileRow(uid);
    if (!p.onboarding) return;
    const t = today(), joined = dayKey(one('SELECT created_at FROM users WHERE id=?', uid).created_at);
    const totals = totalsFor(uid, addDays(t, -60), t);
    // Streak rewards: walk finished days (today is still open).
    let run_ = 0, best = p.best_streak;
    for (let d = addDays(t, -60); d < t; d = addDays(d, 1)) {
      if (d < joined) continue;
      run_ = metGoal(totals, d, p.goal) ? run_ + 1 : 0;
      best = Math.max(best, run_);
      if (run_ === 3) award(uid, 'streak3:' + d, COINS.streak3, '連續 3 天達標');
      if (run_ > 0 && run_ % 7 === 0) award(uid, 'streak7:' + d, COINS.streak7, `連續 ${run_} 天達標`);
    }
    if (best !== p.best_streak) run('UPDATE profiles SET best_streak=? WHERE user_id=?', best, uid);
    // Weekly results for the week that just ended.
    const lastStart = addDays(weekStart(t), -7), prevStart = addDays(lastStart, -7);
    if (lastStart >= weekStart(joined)) {
      const mine = weekDistances(totals, lastStart, p.goal).at(-1).cumulative;
      const before = weekDistances(totals, prevStart, p.goal).at(-1).cumulative;
      if (mine > before && prevStart >= weekStart(joined)) award(uid, 'beatself:' + lastStart, COINS.beatSelf, '贏過上週的自己');
      const board = friendBoard(uid, lastStart, 7);
      if (board.length >= 2) {
        const rank = board.findIndex(b => b.me);
        if (rank >= 0 && rank < COINS.friendRank.length && board[rank].share > 0) award(uid, 'friendrank:' + lastStart, COINS.friendRank[rank], `好友週賽第 ${rank + 1} 名`);
      }
    }
  }

  function friendBoard(uid, start, days) {
    const ids = [uid, ...all('SELECT friend_id FROM friends WHERE user_id=?', uid).map(r => r.friend_id)];
    return ids.map(id => {
      const u = one('SELECT u.display_name, p.goal, p.active_pet FROM users u JOIN profiles p ON p.user_id=u.id WHERE u.id=?', id);
      const share = savedShare(totalsFor(id, start, addDays(start, 6)), start, u.goal, days);
      return { id, me: id === uid, name: u.display_name, pet: u.active_pet, share: Math.round(share * 100) / 100 };
    }).sort((a, b) => b.share - a.share || (a.me ? -1 : 1));
  }

  function frequentCards(uid, honmei) {
    const rows = all("SELECT kind,name,label,detail,sugar FROM logs WHERE user_id=? AND kind!='none' AND at>? ORDER BY at DESC LIMIT 200", uid, now() - 45 * 86400000).map(r => ({ ...r, detail: JSON.parse(r.detail) }));
    const counts = [];
    for (const r of rows) {
      const hit = counts.find(c => sameItem(c, r));
      if (hit) hit.n++; else counts.push({ ...r, n: 1 });
    }
    counts.sort((a, b) => b.n - a.n);
    const cards = counts.slice(0, 4).map(({ n, ...c }) => c);
    if (honmei && !cards.some(c => c.kind === 'drink' && c.detail.drink === honmei.drink && c.detail.sweet === honmei.sweet && c.detail.size === honmei.size)) {
      try { const e = normaliseEntry({ kind: 'drink', ...honmei }); cards.unshift({ kind: e.kind, name: e.name, label: e.label, detail: e.detail, sugar: e.sugar, honmei: true }); } catch { /* catalog changed */ }
    }
    return cards.slice(0, 4).map(c => ({ ...c, honmei: Boolean(c.honmei) || (honmei && c.kind === 'drink' && c.detail.drink === honmei.drink) }));
  }

  function petLine(uid, p, todayTotal) {
    const pet = p.active_pet, left = Math.round(p.goal - todayTotal);
    if (pet === 'bobo') {
      const ob = JSON.parse(p.onboarding);
      const spent = all("SELECT price FROM logs WHERE user_id=? AND day>=? AND kind='drink'", uid, weekStart(today())).reduce((s, r) => s + r.price, 0);
      const usual = (ob.cupsPerWeek || 0) * (ob.cupPrice || 55);
      return usual > spent ? `這週手搖飲花了 $${spent}，比你平常一週少了 $${usual - spent}！` : `這週手搖飲花了 $${spent}。少一杯就省 $${ob.cupPrice || 55} 喔。`;
    }
    if (pet === 'lulu') {
      const cups = one('SELECT COUNT(*) n FROM logs WHERE user_id=? AND own_cup=1', uid).n;
      return cups ? `你已經自備杯 ${cups} 次，少用了 ${cups} 個塑膠杯！` : '下次買飲料帶自己的杯子，我會幫你加倍金幣喔！';
    }
    if (left < 0) return `今天超過 ${-left} 克了，沒關係，明天重新開始就好。`;
    if (todayTotal === 0) return `今天還沒記錄喔，額度有 ${p.goal} 克。`;
    return `今天還剩 ${left} 克喔！想喝的話，選微糖就剛剛好～`;
  }

  function bodyInfo(p) {
    if (!p.body) return null;
    const b = JSON.parse(p.body), m = bmiStatus(b.height, b.weight);
    return { ...b, bmi: m.bmi, status: STATUS_NAME[m.status], kcal: dailyKcal(b) };
  }

  // ---------- state ----------
  function state(uid) {
    const p = profileRow(uid);
    const user = publicUser(one('SELECT * FROM users WHERE id=?', uid));
    if (!p.onboarding) return { user, onboarded: false };
    settle(uid);
    const t = today();
    const totals = totalsFor(uid, addDays(t, -14), t);
    const todayTotal = totals.get(t)?.total || 0;
    const ws = weekStart(t), idx = weekdayIndex(t);
    const thisWeek = weekDistances(totals, ws, p.goal, idx), lastWeek = weekDistances(totals, addDays(ws, -7), p.goal, idx);
    const unseen = all('SELECT ref,amount,reason FROM coins WHERE user_id=? AND seen=0 ORDER BY at', uid);
    run('UPDATE coins SET seen=1 WHERE user_id=? AND seen=0', uid);
    const ob = JSON.parse(p.onboarding);
    return {
      user, onboarded: true, today: t, goal: p.goal, todayTotal, remaining: Math.round((p.goal - todayTotal) * 10) / 10,
      todayLogs: logsBetween(uid, t, t).map(toLog),
      coins: balance(uid), rewards: unseen,
      pet: { id: p.active_pet, intimacy: p.intimacy, level: intimacyLevel(p.intimacy), line: petLine(uid, p, todayTotal) },
      pets: all('SELECT pet FROM pets WHERE user_id=?', uid).map(r => r.pet),
      items: all('SELECT item, placed, pos FROM owned WHERE user_id=?', uid).map(r => ({ id: r.item, placed: Boolean(r.placed), pos: r.pos ? JSON.parse(r.pos) : null })),
      theme: themeFor(t, themeOverride),
      body: bodyInfo(p),
      streak: streakEnding(totals, metGoal(totals, t, p.goal) ? t : addDays(t, -1), p.goal), bestStreak: p.best_streak,
      lead: Math.round(thisWeek[idx].cumulative - lastWeek[idx].cumulative),
      weeklyCup: weeklyCup(uid),
      cards: frequentCards(uid, null),
      history: all("SELECT kind, name, sugar FROM logs WHERE user_id=? AND kind!='none' ORDER BY at DESC LIMIT 300", uid).filter((r, i, a) => a.findIndex(x => x.name === r.name) === i).slice(0, 40),
      ob: { handshake: ob.handshake, packaged: ob.packaged, dessert: ob.dessert, cupPrice: ob.cupPrice },
      snoozed: all('SELECT tip FROM tip_snooze WHERE user_id=? AND until>?', uid, now()).map(r => r.tip),
    };
  }

  function onboard(uid, data) {
    const freq = v => (Number.isInteger(v) && v >= 0 && v <= 4 ? v : bad('請完成問卷每一題。'));
    let body;
    try { body = cleanBody(data.body); } catch (e) { bad(e.message); }
    const goal = sugarGoal(body);
    let honmei = null;
    if (data.honmei) {
      const h = data.honmei;
      if (!DRINKS.some(d => d.id === h.drink) || !SIZES.some(s => s.id === h.size) || !SWEETS.some(s => s.id === h.sweet)) bad('本命飲料格式有誤。');
      honmei = { drink: h.drink, size: h.size, sweet: h.sweet, toppings: Array.isArray(h.toppings) ? h.toppings.slice(0, 3) : [] };
      normaliseEntry({ kind: 'drink', ...honmei });
    }
    const cupsPerWeek = [0, 1.5, 3.5, 6, 9][freq(data.handshake)];
    const cupPrice = Number.isFinite(data.cupPrice) && data.cupPrice >= 0 && data.cupPrice <= 300 ? Math.round(data.cupPrice) : 55;
    const ob = { handshake: data.handshake, packaged: freq(data.packaged), dessert: freq(data.dessert), cupsPerWeek, cupPrice, honmei, at: now() };
    tx(() => {
      run('UPDATE profiles SET onboarding=?, goal=?, body=? WHERE user_id=?', JSON.stringify(ob), goal, JSON.stringify(body), uid);
      award(uid, 'start', COINS.start, '歡迎禮');
    });
    return state(uid);
  }

  function addLog(uid, data) {
    const p = profileRow(uid);
    if (!p.onboarding) bad('請先完成初始問卷。');
    let e;
    try { e = normaliseEntry(data.entry || {}); } catch { bad('這筆紀錄的格式有誤，請重新選擇。'); }
    // Backfill: any day in the last BACKFILL_DAYS days (picked from a calendar).
    const t = today();
    if (e.detail.quick && e.kind === 'drink') e.price = JSON.parse(p.onboarding).cupPrice || 55; // for 波波's money count
    const day = typeof data.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.day) && data.day >= addDays(t, -BACKFILL_DAYS) && data.day <= t ? data.day : t;
    const id = randomUUID();
    const gained = [];
    tx(() => {
      run('INSERT INTO logs(id,user_id,day,at,kind,name,label,detail,sugar,own_cup,price) VALUES(?,?,?,?,?,?,?,?,?,?,?)', id, uid, day, now(), e.kind, e.name, e.label, JSON.stringify(e.detail), e.sugar, e.ownCup ? 1 : 0, e.price);
      if (e.ownCup) {
        const amount = COINS.ownCup * (p.active_pet === 'lulu' ? 2 : 1);
        if (award(uid, 'cup:' + id, amount, p.active_pet === 'lulu' ? '自備杯（綠綠加倍）' : '自備杯')) gained.push(amount);
      }
      if (e.kind === 'drink' && e.detail.drink) {
        const accepted = one("SELECT * FROM weekly_cup WHERE user_id=? AND status='accepted' AND drink=? ORDER BY accepted_at LIMIT 1", uid, e.detail.drink);
        if (accepted && day >= dayKey(accepted.accepted_at)) {
          const outcome = e.sugar <= accepted.target_sugar ? 'achieved' : 'not_changed';
          run('UPDATE weekly_cup SET status=?,tracked_log_id=? WHERE user_id=? AND week_start=?', outcome, id, uid, accepted.week_start);
        }
      }
    });
    return { id, entry: e, state: state(uid) };
  }
  function deleteLog(uid, data) {
    const row = one('SELECT day FROM logs WHERE id=? AND user_id=?', String(data.id || ''), uid);
    if (!row) throw new AppError(404, 'NOT_FOUND', '找不到這筆紀錄。');
    if (row.day < addDays(today(), -BACKFILL_DAYS)) bad(`只能修改最近 ${BACKFILL_DAYS} 天的紀錄。`);
    tx(() => {
      run("UPDATE weekly_cup SET status='accepted',tracked_log_id=NULL WHERE user_id=? AND tracked_log_id=?", uid, data.id);
      run('DELETE FROM logs WHERE id=?', data.id);
      run('DELETE FROM coins WHERE user_id=? AND ref=?', uid, 'cup:' + data.id);
    });
    return state(uid);
  }
  function snoozeTip(uid, data) {
    const tip = String(data.tip || '').slice(0, 40);
    if (!/^[a-z_]+$/.test(tip)) bad('建議代碼有誤。');
    run('INSERT INTO tip_snooze(user_id,tip,until) VALUES(?,?,?) ON CONFLICT(user_id,tip) DO UPDATE SET until=excluded.until', uid, tip, now() + TIP_SNOOZE_MS);
    return { ok: true };
  }
  function previewTip(uid, data) {
    const p = profileRow(uid);
    let e;
    try { e = normaliseEntry(data.entry || {}); } catch { bad('這筆紀錄的格式有誤。'); }
    const t = today();
    const remaining = p.goal - (totalsFor(uid, t, t).get(t)?.total || 0);
    const ob = JSON.parse(p.onboarding || '{}');
    const declined = new Set(all('SELECT tip FROM tip_snooze WHERE user_id=? AND until>?', uid, now()).map(r => r.tip));
    const tip = p.active_pet === 'tangwan' || remaining - e.sugar < 0 || e.kind === 'packaged' ? tipFor(e, { remaining, goal: p.goal, declined }) : null;
    return { entry: e, remaining, tip };
  }

  function petPet(uid) {
    const t = today();
    const row = one('SELECT count FROM pet_days WHERE user_id=? AND day=?', uid, t);
    const n = row?.count || 0;
    if (n < COINS.petPerDay) tx(() => {
      run('INSERT INTO pet_days(user_id,day,count) VALUES(?,?,1) ON CONFLICT(user_id,day) DO UPDATE SET count=count+1', uid, t);
      run('UPDATE profiles SET intimacy=intimacy+1 WHERE user_id=?', uid);
    });
    const p = profileRow(uid);
    const lines = ['嘿嘿，好癢～', '再摸一下！', '今天也一起加油！', '最喜歡你了！', '呼嚕呼嚕…'];
    return { intimacy: p.intimacy, level: intimacyLevel(p.intimacy), line: n >= COINS.petPerDay ? '今天摸夠了，我好開心～' : lines[n % lines.length], counted: n < COINS.petPerDay };
  }
  function switchPet(uid, data) {
    if (!one('SELECT 1 FROM pets WHERE user_id=? AND pet=?', uid, String(data.pet))) throw new AppError(403, 'LOCKED', '這隻夥伴還沒解鎖。');
    run('UPDATE profiles SET active_pet=? WHERE user_id=?', data.pet, uid);
    return state(uid);
  }
  function unlockPet(uid, data) {
    const pet = PETS.find(p => p.id === data.pet);
    if (!pet) bad('找不到這隻夥伴。');
    if (one('SELECT 1 FROM pets WHERE user_id=? AND pet=?', uid, pet.id)) return state(uid);
    tx(() => {
      if (pet.unlock.type === 'coins') {
        if (balance(uid) < pet.unlock.cost) throw new AppError(402, 'NOT_ENOUGH', '金幣不夠喔。');
        award(uid, 'unlock:' + pet.id, -pet.unlock.cost, `解鎖${pet.name}`);
      } else if (pet.unlock.type === 'streak') {
        if (profileRow(uid).best_streak < pet.unlock.days) throw new AppError(403, 'LOCKED', `連續 ${pet.unlock.days} 天達標才能解鎖。`);
      }
      run('INSERT INTO pets(user_id,pet,at) VALUES(?,?,?)', uid, pet.id, now());
    });
    return state(uid);
  }
  function buy(uid, data) {
    const item = ITEMS.find(i => i.id === data.item);
    if (!item) bad('找不到這個商品。');
    const theme = themeFor(today(), themeOverride);
    if (item.theme && item.theme !== theme) throw new AppError(403, 'OUT_OF_SEASON', '這是節慶限定商品，現在沒有上架。');
    if (one('SELECT 1 FROM owned WHERE user_id=? AND item=?', uid, item.id)) bad('你已經有這個了。');
    tx(() => {
      if (balance(uid) < item.price) throw new AppError(402, 'NOT_ENOUGH', '金幣不夠喔。');
      award(uid, 'buy:' + item.id, -item.price, `購買${item.name}`);
      onlyOne(uid, item);
      run('INSERT INTO owned(user_id,item,placed,at) VALUES(?,?,1,?)', uid, item.id, now());
    });
    return state(uid);
  }
  // Only one room style, one outfit, one rug and one window view can be in use at a time.
  function onlyOne(uid, item) {
    if (!['style', 'outfit', 'rug', 'window'].includes(item.kind)) return;
    const same = ITEMS.filter(i => i.kind === item.kind && i.id !== item.id).map(i => i.id);
    for (const id of same) run('UPDATE owned SET placed=0 WHERE user_id=? AND item=?', uid, id);
  }
  function place(uid, data) {
    const item = ITEMS.find(i => i.id === data.item);
    if (item?.id === 'style_cozy') { tx(() => onlyOne(uid, item)); return state(uid); } // the starting room is always owned
    if (!item || !one('SELECT 1 FROM owned WHERE user_id=? AND item=?', uid, item.id)) bad('你還沒有這個商品。');
    tx(() => {
      if (data.placed) onlyOne(uid, item);
      run('UPDATE owned SET placed=? WHERE user_id=? AND item=?', data.placed ? 1 : 0, uid, item.id);
    });
    return state(uid);
  }
  // Furniture can be dragged anywhere in the room; the position is stored relative to the room's centre.
  function move(uid, data) {
    const item = ITEMS.find(i => i.id === data.item && i.kind === 'furniture');
    const dx = Number(data.dx), b = Number(data.b);
    if (!item || !Number.isFinite(dx) || !Number.isFinite(b) || Math.abs(dx) > 600 || b < 0 || b > 820) bad('位置格式有誤。');
    if (run('UPDATE owned SET pos=?, placed=1 WHERE user_id=? AND item=?', JSON.stringify({ dx: Math.round(dx), b: Math.round(b) }), uid, item.id).changes === 0) bad('你還沒有這個家具。');
    return { ok: true };
  }
  function settings(uid, data) {
    if (data.body !== undefined) {
      let body;
      try { body = cleanBody(data.body); } catch (e) { bad(e.message); }
      run('UPDATE profiles SET goal=?, body=? WHERE user_id=?', sugarGoal(body), JSON.stringify(body), uid);
    }
    if (data.displayName !== undefined) {
      const n = String(data.displayName).trim();
      if (!n || n.length > 16) bad('暱稱請填 1 到 16 個字。');
      run('UPDATE users SET display_name=? WHERE id=?', n, uid);
    }
    return state(uid);
  }

  function race(uid, mode) {
    const p = profileRow(uid);
    const t = today(), ws = weekStart(t), idx = weekdayIndex(t);
    const totals = totalsFor(uid, addDays(ws, -7), t);
    const days = WEEKDAYS.map((name, i) => {
      const day = addDays(ws, i);
      return { name, day, status: day > t ? 'future' : day === t ? 'today' : metGoal(totals, day, p.goal) ? 'met' : totals.get(day) ? 'over' : 'empty' };
    });
    const streak = streakEnding(totals, metGoal(totals, t, p.goal) ? t : addDays(t, -1), p.goal);
    const claimed = new Set(all('SELECT ref FROM coins WHERE user_id=?', uid).map(r => r.ref));
    const base = { today: t, daysLeft: 6 - idx, goal: p.goal, days, streak, bestStreak: p.best_streak };
    if (mode === 'friends') {
      const board = friendBoard(uid, ws, idx + 1);
      return { ...base, mode, board, rewards: COINS.friendRank.map((amount, i) => ({ text: `第 ${i + 1} 名`, amount })) };
    }
    const thisWeek = weekDistances(totals, ws, p.goal, idx), lastWeek = weekDistances(totals, addDays(ws, -7), p.goal, 6);
    const max = p.goal * 7;
    const me = thisWeek[idx].cumulative, ghostNow = lastWeek[idx].cumulative;
    const lastStreak3 = [...claimed].some(r => r.startsWith('streak3:') && r.slice(8) >= addDays(ws, -1));
    return {
      ...base, mode, me, ghost: ghostNow, ghostFinal: lastWeek[6].cumulative, max, lead: Math.round(me - ghostNow), pet: p.active_pet,
      thisWeek: thisWeek.map(d => d.total), lastWeek: lastWeek.map(d => d.total),
      rewards: [
        { text: '週日贏過上週的自己', amount: COINS.beatSelf, status: me >= ghostNow ? '領先中' : '加油' },
        { text: '連續 3 天達標', amount: COINS.streak3, status: lastStreak3 ? '已領取 ✓' : `${Math.min(streak, 3)} / 3` },
        { text: '連續 7 天達標', amount: COINS.streak7, status: streak >= 7 ? '已領取 ✓' : `${streak} / 7` },
      ],
    };
  }

  function friends(uid) {
    return {
      code: one('SELECT friend_code FROM users WHERE id=?', uid).friend_code,
      list: all('SELECT u.id, u.display_name, p.active_pet FROM friends f JOIN users u ON u.id=f.friend_id JOIN profiles p ON p.user_id=u.id WHERE f.user_id=? ORDER BY f.at', uid)
        .map(r => ({ id: r.id, name: r.display_name, pet: r.active_pet, streak: streakEnding(totalsFor(r.id, addDays(today(), -60), today()), addDays(today(), -1), profileRow(r.id).goal) })),
    };
  }
  function addFriend(uid, data) {
    const code = String(data.code || '').trim().toUpperCase();
    const f = one('SELECT id FROM users WHERE friend_code=?', code);
    if (!f) throw new AppError(404, 'NOT_FOUND', '找不到這個好友碼。');
    if (f.id === uid) bad('這是你自己的好友碼喔。');
    if (one('SELECT COUNT(*) n FROM friends WHERE user_id=?', uid).n >= 30) bad('好友最多 30 位。');
    tx(() => {
      run('INSERT OR IGNORE INTO friends(user_id,friend_id,at) VALUES(?,?,?)', uid, f.id, now());
      run('INSERT OR IGNORE INTO friends(user_id,friend_id,at) VALUES(?,?,?)', f.id, uid, now());
    });
    return friends(uid);
  }
  function removeFriend(uid, data) {
    run('DELETE FROM friends WHERE (user_id=? AND friend_id=?) OR (user_id=? AND friend_id=?)', uid, String(data.id), String(data.id), uid);
    return friends(uid);
  }

  function report(uid) {
    const p = profileRow(uid);
    const t = today(), ws = weekStart(t);
    const logs = logsBetween(uid, addDays(ws, -7), t);
    const totals = dayTotals(logs);
    const week = s => WEEKDAYS.map((name, i) => ({ name, total: totals.get(addDays(s, i))?.total ?? null }));
    const cur = logs.filter(l => l.day >= ws);
    const byKind = k => Math.round(cur.filter(l => l.kind === k).reduce((s, l) => s + l.sugar, 0));
    return {
      goal: p.goal, thisWeek: week(ws), lastWeek: week(addDays(ws, -7)),
      metDays: WEEKDAYS.filter((_, i) => addDays(ws, i) <= t && metGoal(totals, addDays(ws, i), p.goal)).length,
      split: { drink: byKind('drink'), packaged: byKind('packaged'), dessert: byKind('dessert'), other: byKind('other') },
      cups: cur.filter(l => l.own_cup).length,
      history: logsBetween(uid, addDays(t, -2), t).map(toLog).reverse(),
    };
  }
  function acceptWeeklyCup(uid) { return respondWeeklyCup(uid, 'accepted'); }
  function skipWeeklyCup(uid) { return respondWeeklyCup(uid, 'skipped'); }
  // Numbers for the weekly review on the report page (this week so far vs all of last week).
  function reviewFacts(uid) {
    const p = profileRow(uid), t = today(), ws = weekStart(t);
    const logs = logsBetween(uid, addDays(ws, -7), t);
    const totals = dayTotals(logs);
    const cur = logs.filter(l => l.day >= ws), last = logs.filter(l => l.day < ws);
    const sum = ls => Math.round(ls.reduce((s, l) => s + l.sugar, 0));
    const days = [...new Set(cur.map(l => l.day))];
    const count = new Map();
    for (const l of cur.map(toLog)) count.set(l.label, (count.get(l.label) || 0) + 1);
    return {
      goal: p.goal, logged: days.length, metDays: days.filter(d => metGoal(totals, d, p.goal)).length,
      thisTotal: sum(cur), lastTotal: last.length ? sum(last) : null, ownCups: cur.filter(l => l.own_cup).length,
      top: [...count].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label]) => label),
    };
  }
  function adviceFacts(uid) {
    const p = profileRow(uid), t = today();
    const logs = logsBetween(uid, addDays(t, -6), t).map(toLog);
    return { goal: p.goal, days: [...dayTotals(logs)].map(([day, v]) => ({ day, total: v.total })), items: logs.map(l => ({ day: l.day, label: l.label, sugar: l.sugar })) };
  }

  return {
    register, login, logout, cookie, currentUser, requireUser, state, onboard, addLog, deleteLog, snoozeTip, previewTip,
    petPet, switchPet, unlockPet, buy, place, move, settings, race, friends, addFriend, removeFriend, report, acceptWeeklyCup, skipWeeklyCup, reviewFacts, adviceFacts,
    db, close: () => db.close(),
  };
}
