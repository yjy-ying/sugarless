import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.mjs';

const DAY = 86400000;
const BODY = { height: 175, weight: 66.7, activity: 'light', level: 'max' }; // ≈ 2000 kcal → 50 g
async function setup(opts = {}) {
  let clock = Date.parse('2026-11-16T12:00:00+08:00'); // a Monday
  const store = createStore({ filename: ':memory:', now: () => clock, ...opts });
  const a = (await store.register({ username: 'alice', password: 'password1', displayName: 'A' })).user;
  const b = (await store.register({ username: 'bob', password: 'password1', displayName: 'B' })).user;
  for (const u of [a, b]) store.onboard(u.id, { handshake: 2, packaged: 1, dessert: 1, honmei: null, cupPrice: 50, body: BODY });
  return { store, a, b, advance: days => { clock += days * DAY; } };
}

test('new players get the welcome coins once', async () => {
  const { store, a } = await setup();
  assert.equal(store.state(a.id).coins, 200);
  store.onboard(a.id, { handshake: 2, packaged: 1, dessert: 1, honmei: null, cupPrice: 50, body: BODY });
  assert.equal(store.state(a.id).coins, 200);
});

test('own cup gives coins, doubled with 綠綠, and deleting the log takes them back', async () => {
  const { store, a } = await setup();
  const r = store.addLog(a.id, { entry: { kind: 'drink', drink: 'green', size: 'M', sweet: 'none', ownCup: true } });
  assert.equal(r.state.coins, 205);
  store.db.prepare("INSERT INTO pets(user_id,pet,at) VALUES(?,?,0)").run(a.id, 'lulu');
  store.switchPet(a.id, { pet: 'lulu' });
  assert.equal(store.addLog(a.id, { entry: { kind: 'drink', drink: 'green', size: 'M', sweet: 'none', ownCup: true } }).state.coins, 215);
  assert.equal(store.deleteLog(a.id, { id: r.id }).coins, 210);
});

test('three met days in a row pay the streak reward when the next day starts', async () => {
  const { store, a, advance } = await setup();
  for (let i = 0; i < 3; i++) { store.addLog(a.id, { entry: { kind: 'drink', drink: 'black', size: 'M', sweet: 'half' } }); advance(1); }
  const s = store.state(a.id);
  assert.equal(s.streak, 3);
  assert.equal(s.coins, 230);
  assert.ok(s.rewards.some(r => r.reason === '連續 3 天達標'));
  assert.equal(store.state(a.id).rewards.length, 0, 'rewards are reported once');
});

test('weekly friend race pays by rank after the week ends', async () => {
  const { store, a, b, advance } = await setup();
  store.addFriend(a.id, { code: store.friends(b.id).code });
  for (let i = 0; i < 7; i++) {
    store.addLog(a.id, { entry: { kind: 'none' } });
    store.addLog(b.id, { entry: { kind: 'drink', drink: 'black', size: 'M', sweet: 'half' } });
    advance(1);
  }
  const board = store.race(a.id, 'friends').board;
  assert.equal(board.length, 2);
  const sa = store.state(a.id), sb = store.state(b.id);
  assert.ok(sa.rewards.some(r => r.reason === '好友週賽第 1 名'));
  assert.ok(sb.rewards.some(r => r.reason === '好友週賽第 2 名'));
});

test('festival items only sell during the festival (real date; players cannot pick)', async () => {
  const { store, a } = await setup();
  assert.throws(() => store.buy(a.id, { item: 'snow_window', theme: 'xmas' }), /節慶限定/);
  const xmas = await setup({ themeOverride: 'xmas' });
  assert.equal(xmas.store.buy(xmas.a.id, { item: 'snow_window' }).coins, 50);
  assert.throws(() => xmas.store.buy(xmas.a.id, { item: 'lamp' }), /金幣不夠/);
});

test('the daily goal comes from body weight, activity and the WHO level', async () => {
  const { store, a } = await setup();
  assert.equal(store.state(a.id).goal, 50);
  assert.equal(store.settings(a.id, { body: { ...BODY, level: 'ideal' } }).goal, 25);
  assert.equal(store.settings(a.id, { body: { height: 160, weight: 50, activity: 'moderate', level: 'max' } }).goal, 44); // 50 kg × 35 = 1750 kcal
  assert.throws(() => store.settings(a.id, { body: { height: 160, weight: 10, activity: 'light', level: 'max' } }), /體重/);
});

test('pets unlock with coins or a 7-day best streak', async () => {
  const { store, a } = await setup();
  assert.throws(() => store.unlockPet(a.id, { pet: 'bobo' }), /金幣不夠/);
  assert.throws(() => store.unlockPet(a.id, { pet: 'lulu' }), /連續 7 天/);
  assert.throws(() => store.switchPet(a.id, { pet: 'bobo' }), /還沒解鎖/);
});

test('weekly cup recommends a frequent drink, estimates one small change, and tracks the next choice', async () => {
  const { store, a } = await setup();
  for (let i = 0; i < 3; i++) store.addLog(a.id, { entry: { kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full' } });

  const recommendation = store.state(a.id).weeklyCup;
  assert.deepEqual(
    [recommendation.name, recommendation.occurrences, recommendation.from.sweet, recommendation.to.sweet, recommendation.saved],
    ['珍珠奶茶', 3, '全糖', '少糖', 15],
  );
  assert.equal(store.acceptWeeklyCup(a.id).weeklyCup.status, 'accepted');
  assert.equal(store.state(a.id).weeklyCup.status, 'accepted');

  const changed = store.addLog(a.id, { entry: { kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'less' } });
  assert.equal(changed.state.weeklyCup.status, 'achieved');
  store.deleteLog(a.id, { id: changed.id });
  assert.equal(store.state(a.id).weeklyCup.status, 'accepted');

  const unchanged = store.addLog(a.id, { entry: { kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full' } });
  assert.equal(unchanged.state.weeklyCup.status, 'not_changed');
});

test('fixed-base drinks recommend a smaller size; decline remains optional', async () => {
  const { store, a, b } = await setup();
  for (let i = 0; i < 2; i++) store.addLog(a.id, { entry: { kind: 'drink', drink: 'wintermelon', size: 'L' } });

  const recommendation = store.state(a.id).weeklyCup;
  assert.deepEqual([recommendation.name, recommendation.change, recommendation.saved], ['冬瓜茶', '改成中杯', 13]);
  assert.equal(store.acceptWeeklyCup(a.id).weeklyCup.status, 'accepted');
  assert.equal(store.addLog(a.id, { entry: { kind: 'drink', drink: 'wintermelon', size: 'M' } }).state.weeklyCup.status, 'achieved');

  for (let i = 0; i < 2; i++) store.addLog(b.id, { entry: { kind: 'drink', drink: 'wintermelon', size: 'L' } });
  assert.equal(store.skipWeeklyCup(b.id).weeklyCup.status, 'skipped');
  assert.throws(() => store.acceptWeeklyCup(b.id), /已經選好了/);
});

test('a large no-sugar milk tea can still have an achievable size change', async () => {
  const { store, a } = await setup();
  for (let i = 0; i < 2; i++) store.addLog(a.id, { entry: { kind: 'drink', drink: 'milktea', size: 'L', sweet: 'none' } });
  const recommendation = store.state(a.id).weeklyCup;
  assert.deepEqual([recommendation.from.size, recommendation.to.size, recommendation.change, recommendation.saved], ['大杯', '中杯', '改成中杯', 1]);
});
