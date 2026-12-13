import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyKcal, sugarGoal, bmiStatus, dayKey, weekStart, drinkSugar, normaliseEntry, tipFor, dayTotals, streakEnding, weekDistances, savedShare, themeFor } from '../public/js/core.js';

test('the sugar day starts at 04:00 Taiwan time', () => {
  assert.equal(dayKey(Date.parse('2026-11-28T03:30:00+08:00')), '2026-11-27');
  assert.equal(dayKey(Date.parse('2026-11-28T04:00:00+08:00')), '2026-11-28');
  assert.equal(weekStart('2026-11-28'), '2026-11-23'); // Saturday -> Monday
});

test('toppings add sugar on top of sweetness; fixed drinks ignore sweetness', () => {
  assert.equal(drinkSugar({ drink: 'black', size: 'M', sweet: 'none' }), 0);
  assert.equal(drinkSugar({ drink: 'black', size: 'M', sweet: 'half' }), 18);
  assert.equal(drinkSugar({ drink: 'black', size: 'M', sweet: 'two' }), 7.2);
  assert.equal(drinkSugar({ drink: 'black', size: 'M', sweet: 'none', toppings: ['pearl'] }), 12);
  assert.equal(normaliseEntry({ kind: 'drink', drink: 'wintermelon', size: 'L', sweet: 'none' }).sugar, 45);
  // pearls are already part of the brown-sugar drink
  assert.equal(drinkSugar({ drink: 'brownsugar', size: 'M', toppings: ['pearl'] }), 35);
});

test('packaged items multiply per-serving sugar by servings and portion', () => {
  assert.equal(normaliseEntry({ kind: 'packaged', name: '奶茶', perServing: 15, servings: 2 }).sugar, 30);
  assert.equal(normaliseEntry({ kind: 'packaged', name: '奶茶', perServing: 15, servings: 2, portion: 'half' }).sugar, 15);
  assert.throws(() => normaliseEntry({ kind: 'packaged', name: '', perServing: 1, servings: 1 }));
});

test('pet tips: pearls suggest one level lower; the favourite drink is not nagged', () => {
  const e = normaliseEntry({ kind: 'drink', drink: 'pearlmilk', size: 'M', sweet: 'half', toppings: ['pearl'] });
  const tip = tipFor(e, { remaining: 50, goal: 50 });
  assert.equal(tip.id, 'topping_pearl');
  assert.deepEqual(tip.apply, { sweet: 'light' });
  assert.equal(tipFor(e, { remaining: 50, goal: 50, honmei: { drink: 'pearlmilk' } }), null);
  assert.equal(tipFor(e, { remaining: 50, goal: 50, declined: new Set(['topping_pearl']) }), null);
  assert.equal(tipFor(e, { remaining: 10, goal: 50 }).id, 'over_budget');
});

test('streaks, race distance and fair friend share', () => {
  const t = dayTotals([{ day: '2026-11-23', sugar: 30 }, { day: '2026-11-24', sugar: 60 }, { day: '2026-11-25', sugar: 10 }, { day: '2026-11-26', sugar: 0 }]);
  assert.equal(streakEnding(t, '2026-11-26', 50), 2);
  const w = weekDistances(t, '2026-11-23', 50, 3);
  assert.deepEqual(w.slice(0, 4).map(d => d.cumulative), [20, 20, 60, 110]);
  assert.equal(w[4].cumulative, null);
  assert.equal(Math.round(savedShare(t, '2026-11-23', 50, 4) * 100), 55);
});

test('festivals are picked by date and can be previewed', () => {
  assert.equal(themeFor('2026-12-24'), 'xmas');
  assert.equal(themeFor('2026-11-10'), null);
  assert.equal(themeFor('2026-11-28'), 'xmas'); // Christmas season starts 11/25
  assert.equal(themeFor('2026-11-10', 'xmas'), 'xmas');
});

test('calories follow the per-kg table and never go below 1200 kcal', () => {
  assert.equal(bmiStatus(160, 70).status, 'over');
  assert.equal(dailyKcal({ height: 160, weight: 70, activity: 'light' }), 1575); // 22.5 kcal/kg when overweight
  assert.equal(dailyKcal({ height: 170, weight: 50, activity: 'light' }), 1750); // underweight: 35 kcal/kg
  assert.equal(dailyKcal({ height: 140, weight: 50, activity: 'light' }), 1200); // 22.5 × 50 = 1125, floored
  assert.equal(sugarGoal({ height: 170, weight: 60, activity: 'light', level: 'max' }), 45);
  assert.equal(sugarGoal({ height: 170, weight: 60, activity: 'light', level: 'ideal' }), 23);
});

test('less ice means more sweet tea; label grams override the estimate', () => {
  const base = normaliseEntry({ kind: 'drink', drink: 'black', size: 'M', sweet: 'half' }).sugar;
  assert.equal(normaliseEntry({ kind: 'drink', drink: 'black', size: 'M', sweet: 'half', ice: 'none' }).sugar, Math.round(base * 1.2 * 10) / 10);
  assert.equal(normaliseEntry({ kind: 'drink', drink: 'pearlmilk', size: 'L', sweet: 'full', toppings: ['pearl'], exact: 61 }).sugar, 61);
  assert.equal(normaliseEntry({ kind: 'dessert', dessert: 'cake', dsize: 'large' }).sugar, 37.5);
  assert.equal(normaliseEntry({ kind: 'dessert', dessert: 'cake', exact: 18, portion: 'half' }).sugar, 9);
  assert.ok(normaliseEntry({ kind: 'drink', drink: 'wintermelon', size: 'XL' }).sugar > 45);
  assert.throws(() => normaliseEntry({ kind: 'drink', drink: 'black', exact: 999 }));
});

test('quick entry: any name plus grams, with tips from the name', () => {
  const e = normaliseEntry({ kind: 'drink', name: '龜記 紅柚翡翠 微糖', grams: 18, ownCup: true });
  assert.deepEqual([e.name, e.sugar, e.ownCup, e.detail.quick], ['龜記 紅柚翡翠 微糖', 18, true, true]);
  assert.equal(tipFor(normaliseEntry({ kind: 'drink', name: '珍珠奶茶 半糖', grams: 30 }), { remaining: 50 }).id, 'topping_pearl');
  assert.equal(tipFor(normaliseEntry({ kind: 'drink', name: '多多綠', grams: 40 }), { remaining: 20 }).id, 'over_budget');
  assert.equal(tipFor(e, { remaining: 50 }), null);
  assert.throws(() => normaliseEntry({ kind: 'drink', name: 'x', grams: 500 }));
});

test('quick entries keep their category; 其他 uses the note as its name', () => {
  const other = normaliseEntry({ kind: 'other', name: '蜂蜜水', grams: 18 });
  assert.equal(other.kind, 'other');
  assert.equal(other.label, '蜂蜜水');
  assert.equal(normaliseEntry({ kind: 'other', name: '', grams: 5 }).label, '其他');
  assert.equal(normaliseEntry({ kind: 'dessert', name: '甜點', grams: 25, ownCup: true }).ownCup, false);
  assert.equal(normaliseEntry({ kind: 'packaged', name: '包裝飲料', grams: 30 }).kind, 'packaged');
});
