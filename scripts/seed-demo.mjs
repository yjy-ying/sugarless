// Creates demo accounts with two weeks of history so every screen has something to show.
// Usage: node scripts/seed-demo.mjs [--reset]   (password for all accounts: sugarless123)
import { rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { createStore } from '../src/store.mjs';
import { addDays, dayKey, normaliseEntry } from '../public/js/core.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const file = process.env.SQLITE_PATH || path.join(ROOT, 'data', 'sugarless.sqlite');
if (process.argv.includes('--reset')) for (const f of [file, file + '-wal', file + '-shm']) if (existsSync(f)) rmSync(f);

const store = createStore({ filename: file });
const db = store.db;
const today = dayKey(Date.now());
const PASSWORD = 'sugarless123';
const people = [
  { username: 'demo', displayName: '小安', body: { height: 175, weight: 66.7, activity: 'light', level: 'max' }, honmei: { drink: 'pearlmilk', size: 'M', sweet: 'half', toppings: ['pearl'] }, pattern: 'improving' },
  { username: 'mei', displayName: '小美', body: { height: 160, weight: 52, activity: 'moderate', level: 'max' }, honmei: { drink: 'freshmilk', size: 'M', sweet: 'light', toppings: [] }, pattern: 'good' },
  { username: 'zhe', displayName: '阿哲', body: { height: 178, weight: 72, activity: 'moderate', level: 'max' }, honmei: null, pattern: 'mixed' },
  { username: 'ming', displayName: '志明', body: { height: 170, weight: 60, activity: 'light', level: 'ideal' }, honmei: { drink: 'black', size: 'L', sweet: 'less', toppings: [] }, pattern: 'mixed' },
  { username: 'weeklytest', displayName: '每週杯測試', body: { height: 175, weight: 66.7, activity: 'light', level: 'max' }, honmei: null, pattern: 'weekly' },
];
const menus = {
  improving: [
    [{ kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full', toppings: ['pearl'] }, { kind: 'dessert', dessert: 'cake' }],
    [{ kind: 'drink', drink: 'pearlmilk', size: 'M', sweet: 'less', toppings: ['pearl'] }, { kind: 'packaged', name: '超商瓶裝奶茶', perServing: 15, servings: 2 }],
    [{ kind: 'drink', drink: 'pearlmilk', size: 'M', sweet: 'half', toppings: ['pearl'] }],
    [{ kind: 'drink', drink: 'green', size: 'L', sweet: 'none', toppings: [], ownCup: true }, { kind: 'dessert', dessert: 'icecream' }],
    [{ kind: 'drink', drink: 'pearlmilk', size: 'M', sweet: 'light', toppings: ['pearl'] }],
  ],
  good: [[{ kind: 'drink', drink: 'freshmilk', size: 'M', sweet: 'light', toppings: [], ownCup: true }], [{ kind: 'none' }], [{ kind: 'drink', drink: 'oolong', size: 'L', sweet: 'none', toppings: [] }, { kind: 'dessert', dessert: 'douhua', portion: 'half' }]],
  mixed: [[{ kind: 'drink', drink: 'yakult', size: 'L', sweet: 'half', toppings: ['coconut'] }], [{ kind: 'drink', drink: 'wintermelon', size: 'L', toppings: [] }, { kind: 'dessert', dessert: 'donut' }], [{ kind: 'drink', drink: 'black', size: 'M', sweet: 'light', toppings: [] }]],
  weekly: [
    [{ kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full', toppings: ['pearl'] }],
    [{ kind: 'drink', drink: 'black', size: 'M', sweet: 'half', toppings: [] }],
    [{ kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full', toppings: ['pearl'] }],
    [{ kind: 'packaged', name: '超商瓶裝奶茶', perServing: 15, servings: 2 }],
    [{ kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full', toppings: ['pearl'] }],
    [{ kind: 'dessert', dessert: 'cake' }],
    [{ kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full', toppings: ['pearl'] }],
  ],
};

const ids = {};
for (const p of people) {
  let row = db.prepare('SELECT id FROM users WHERE username=?').get(p.username);
  const isNew = !row;
  if (!row) { await store.register({ username: p.username, password: PASSWORD, displayName: p.displayName }); row = db.prepare('SELECT id FROM users WHERE username=?').get(p.username); }
  ids[p.username] = row.id;
  db.prepare('UPDATE users SET created_at=? WHERE id=?').run(Date.now() - 20 * 86400000, row.id);
  if (!db.prepare('SELECT onboarding FROM profiles WHERE user_id=?').get(row.id).onboarding)
    store.onboard(row.id, { handshake: 3, packaged: 2, dessert: 2, honmei: p.honmei, cupPrice: 60, body: p.body });
  if (db.prepare('SELECT COUNT(*) n FROM logs WHERE user_id=?').get(row.id).n || (p.pattern === 'weekly' && !isNew)) continue;
  const insert = db.prepare('INSERT INTO logs(id,user_id,day,at,kind,name,label,detail,sugar,own_cup,price) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
  for (let back = 13; back >= 1; back--) {
    const day = addDays(today, -back);
    if (p.pattern === 'mixed' && back % 5 === 0) continue; // a few unlogged days
    const plan = menus[p.pattern];
    const idx = p.pattern === 'improving' ? (back > 7 ? (back % 2) : 2 + (back % 3)) : back % plan.length;
    for (const raw of plan[idx]) {
      const e = normaliseEntry(raw);
      insert.run(randomUUID(), row.id, day, Date.parse(day + 'T06:00:00Z'), e.kind, e.name, e.label, JSON.stringify(e.detail), e.sugar, e.ownCup ? 1 : 0, e.price);
    }
  }
}
const pair = db.prepare('INSERT OR IGNORE INTO friends(user_id,friend_id,at) VALUES(?,?,?)');
for (const a of ['mei', 'zhe', 'ming']) { pair.run(ids.demo, ids[a], Date.now()); pair.run(ids[a], ids.demo, Date.now()); }
for (const u of Object.values(ids)) store.state(u); // settle rewards so coins reflect the history
// Give the main demo account 3000 coins to try the shop with.
const bal = db.prepare("SELECT COALESCE(SUM(amount),0) n FROM coins WHERE user_id=? AND ref!='grant:demo'").get(ids.demo).n;
// Only the first time: restarting the server must not undo what the player bought.
db.prepare("INSERT OR IGNORE INTO coins(user_id,ref,at,amount,reason,seen) VALUES(?,?,?,?,?,1)").run(ids.demo, 'grant:demo', Date.now(), 3000 - bal, '示範金幣');
db.prepare('UPDATE coins SET seen=1').run();
store.close();
console.log(`Demo ready: log in as demo / ${PASSWORD} (friends: mei, zhe, ming use the same password).`);
