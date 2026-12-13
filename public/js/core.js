// Shared, side-effect-free rules used by both the browser and the server.
// Sugar values are estimates for typical Taiwanese shops; users can always type the real number.

export const SWEETS = [
  { id: 'full', name: '全糖', ratio: 1 },
  { id: 'less', name: '少糖', ratio: 0.7 },
  { id: 'half', name: '半糖', ratio: 0.5 },
  { id: 'light', name: '微糖', ratio: 0.3 },
  { id: 'two', name: '二分糖', ratio: 0.2 },
  { id: 'one', name: '一分糖', ratio: 0.1 },
  { id: 'none', name: '無糖', ratio: 0 },
];
export const SIZES = [
  { id: 'M', name: '中杯', ml: 500, syrup: 36 },
  { id: 'L', name: '大杯', ml: 700, syrup: 50 },
  { id: 'XL', name: '特大杯', ml: 1000, syrup: 72 },
];
// Less ice means more drink in the same cup, so more of the sweetened tea.
export const ICES = [
  { id: 'normal', name: '正常冰', f: 1 },
  { id: 'less', name: '少冰', f: 1.1 },
  { id: 'light', name: '微冰', f: 1.15 },
  { id: 'none', name: '去冰', f: 1.2 },
  { id: 'hot', name: '熱', f: 1.2 },
];
export const DSIZES = [
  { id: 'small', name: '小份', f: 0.6 },
  { id: 'normal', name: '一般', f: 1 },
  { id: 'large', name: '大份', f: 1.5 },
];
// Sugar a topping adds on its own (cooked in syrup or sweetened), whatever sweetness is chosen.
export const TOPPINGS = [
  { id: 'pearl', name: '珍珠', sugar: 12, sweet: true },
  { id: 'taro', name: '芋圓', sugar: 10, sweet: true },
  { id: 'pudding', name: '布丁', sugar: 14, sweet: true },
  { id: 'coconut', name: '椰果', sugar: 7, sweet: true },
  { id: 'foam', name: '奶蓋', sugar: 5, sweet: false },
  { id: 'grass', name: '仙草凍', sugar: 3, sweet: false },
];
// base: syrup scales with sweetness. fixed: sugar is in the base and sweetness cannot remove it.
// extra: sugar from the drink itself (fruit juice, Yakult, creamer). Lactose from milk is not counted.
export const DRINKS = [
  { id: 'black', name: '紅茶', extra: 0, price: 35, color: '#C9773A' },
  { id: 'green', name: '綠茶', extra: 0, price: 35, color: '#CFE08E' },
  { id: 'oolong', name: '烏龍茶', extra: 0, price: 40, color: '#D9A75A' },
  { id: 'milktea', name: '奶茶', extra: 3, price: 50, color: '#E3AC6E' },
  { id: 'pearlmilk', name: '珍珠奶茶', extra: 3, price: 60, color: '#E3AC6E', toppings: ['pearl'] },
  { id: 'freshmilk', name: '鮮奶茶', extra: 0, price: 65, color: '#EBC999' },
  { id: 'yakult', name: '多多綠茶', extra: 12, price: 55, color: '#E8EFA8' },
  { id: 'lemon', name: '檸檬綠茶', extra: 5, price: 55, color: '#F2E27A' },
  { id: 'passion', name: '百香綠茶', extra: 8, price: 55, color: '#F2C14E' },
  { id: 'grapefruit', name: '葡萄柚綠', extra: 10, price: 65, color: '#F49A7A' },
  { id: 'wintermelon', name: '冬瓜茶', fixed: { M: 32, L: 45 }, price: 30, color: '#B98A55' },
  { id: 'brownsugar', name: '黑糖珍珠鮮奶', fixed: { M: 35, L: 48 }, price: 70, color: '#8A5A34', toppings: ['pearl'], toppingIncluded: true },
];
export const DESSERTS = [
  { id: 'cake', name: '草莓蛋糕', unit: '1 片', sugar: 25 },
  { id: 'brownie', name: '布朗尼', unit: '1 塊', sugar: 20 },
  { id: 'icecream', name: '冰淇淋', unit: '1 球', sugar: 15 },
  { id: 'douhua', name: '豆花（含糖水）', unit: '1 碗', sugar: 20 },
  { id: 'waffle', name: '鬆餅', unit: '1 份', sugar: 18 },
  { id: 'donut', name: '甜甜圈', unit: '1 個', sugar: 15 },
  { id: 'choco', name: '巧克力', unit: '1 小片（約 30 克）', sugar: 15 },
  { id: 'shavedice', name: '雪花冰', unit: '1 碗', sugar: 35 },
];
// ---------- personal daily sugar goal ----------
// Calories: body weight × kcal per kg by activity and weight status (衛福部「個人一天所需熱量知多少？」表 2).
// Sugar: WHO (2015) free sugars < 10% of energy (strong) or < 5% (conditional); 1 g sugar = 4 kcal.
export const ACTIVITIES = [
  { id: 'light', name: '輕度', desc: '大多坐著：上課、讀書、打電腦' },
  { id: 'moderate', name: '中度', desc: '常走動、站著打工，或每週規律運動' },
  { id: 'heavy', name: '重度', desc: '體力勞動，或校隊等高強度訓練' },
];
export const LEVELS = [
  { id: 'max', pct: 10, name: '上限（10%）', note: 'WHO 強烈建議的上限' },
  { id: 'ideal', pct: 5, name: '理想（5%）', note: 'WHO 認為再降到 5% 有額外好處' },
];
const KCAL_PER_KG = {
  under: { light: 35, moderate: 40, heavy: 45 },
  normal: { light: 30, moderate: 35, heavy: 40 },
  over: { light: 22.5, moderate: 30, heavy: 35 },
};
// Taiwan adult BMI cut-offs (國健署): < 18.5 過輕, 18.5–24 正常, ≥ 24 過重.
export function bmiStatus(height, weight) {
  const bmi = weight / (height / 100) ** 2;
  return { bmi: Math.round(bmi * 10) / 10, status: bmi < 18.5 ? 'under' : bmi < 24 ? 'normal' : 'over' };
}
export const STATUS_NAME = { under: '過輕', normal: '正常', over: '過重' };
export function cleanBody(b) {
  const height = Number(b?.height), weight = Number(b?.weight);
  if (!(height >= 120 && height <= 220)) throw new Error('身高請填 120 到 220 公分。');
  if (!(weight >= 30 && weight <= 200)) throw new Error('體重請填 30 到 200 公斤。');
  if (!ACTIVITIES.some(a => a.id === b.activity)) throw new Error('請選活動量。');
  if (!LEVELS.some(l => l.id === b.level)) throw new Error('請選目標。');
  return { height: Math.round(height), weight: Math.round(weight * 10) / 10, activity: b.activity, level: b.level };
}
export function dailyKcal({ height, weight, activity }) {
  const { status } = bmiStatus(height, weight);
  return Math.max(1200, Math.round(weight * KCAL_PER_KG[status][activity])); // never plan below 1200 kcal
}
export function sugarGoal(body) {
  const pct = LEVELS.find(l => l.id === body.level).pct;
  return Math.round(dailyKcal(body) * pct / 100 / 4);
}
export const PORTIONS = [{ id: 'all', name: '整份', ratio: 1 }, { id: 'half', name: '一半', ratio: 0.5 }];

export const PETS = [
  { id: 'tangwan', name: '糖丸', skill: '糖量小幫手', desc: '記錄時提醒看不見的糖，像珍珠、煉乳、黑糖。', unlock: { type: 'free' }, pal: { b: '#FFF1DC', s: '#F2CFA0' } },
  { id: 'bobo', name: '波波', skill: '省錢管家', desc: '幫你算這週手搖飲花了多少，比平常省下多少。', unlock: { type: 'coins', cost: 300 }, pal: { b: '#E8C49A', s: '#C9965E' } },
  { id: 'lulu', name: '綠綠', skill: '減塑隊長', desc: '自備杯時金幣 ×2，幫你數少用了幾個塑膠杯。', unlock: { type: 'streak', days: 7 }, pal: { b: '#D3EBA5', s: '#A9C96C' } },
];
// Shop catalog. kind: furniture (movable; spot = floor or wall), rug, window, outfit (one at a time), style (whole-room look, one at a time).
// pos: default centre offset from the room's centre line (dx) and distance from the floor of the screen (b), in phone pixels.
export const ITEMS = [
  // furniture
  { id: 'plant', name: '盆栽', price: 80, kind: 'furniture', spot: 'floor', w: 48, h: 66, pos: { dx: -165, b: 318 } },
  { id: 'lamp', name: '小檯燈', price: 90, kind: 'furniture', spot: 'floor', w: 44, h: 44, pos: { dx: -170, b: 120 } },
  { id: 'shelf', name: '飲料收藏架', price: 150, kind: 'furniture', spot: 'wall', w: 120, h: 70, pos: { dx: 110, b: 556 } },
  { id: 'poster', name: '珍奶海報', price: 90, kind: 'furniture', spot: 'wall', w: 60, h: 80, pos: { dx: 135, b: 620 } },
  { id: 'clock', name: '掛鐘', price: 100, kind: 'furniture', spot: 'wall', w: 48, h: 48, pos: { dx: 60, b: 680 } },
  { id: 'bookcase', name: '書櫃', price: 240, kind: 'furniture', spot: 'floor', w: 72, h: 108, pos: { dx: 150, b: 318 } },
  { id: 'desk', name: '書桌', price: 220, kind: 'furniture', spot: 'floor', w: 104, h: 72, pos: { dx: -130, b: 318 } },
  { id: 'sofa', name: '沙發', price: 260, kind: 'furniture', spot: 'floor', w: 120, h: 72, pos: { dx: -110, b: 110 } },
  { id: 'beanbag', name: '懶骨頭', price: 180, kind: 'furniture', spot: 'floor', w: 72, h: 52, pos: { dx: 140, b: 120 } },
  { id: 'fishtank', name: '小魚缸', price: 280, kind: 'furniture', spot: 'floor', w: 72, h: 56, pos: { dx: 150, b: 200 } },
  { id: 'rug_blue', name: '藍地毯', price: 120, kind: 'rug' },
  { id: 'rug_pink', name: '粉紅地毯', price: 120, kind: 'rug' },
  // Christmas (only on sale in the Christmas season)
  { id: 'tree', name: '聖誕樹', price: 300, kind: 'furniture', spot: 'floor', w: 84, h: 112, pos: { dx: 150, b: 316 }, theme: 'xmas' },
  { id: 'snowman', name: '雪人', price: 220, kind: 'furniture', spot: 'floor', w: 60, h: 80, pos: { dx: -150, b: 120 }, theme: 'xmas' },
  { id: 'gifts', name: '禮物堆', price: 150, kind: 'furniture', spot: 'floor', w: 72, h: 44, pos: { dx: 110, b: 200 }, theme: 'xmas' },
  { id: 'wreath', name: '聖誕花圈', price: 180, kind: 'furniture', spot: 'wall', w: 84, h: 84, pos: { dx: 120, b: 620 }, theme: 'xmas' },
  { id: 'stocking', name: '聖誕襪', price: 80, kind: 'furniture', spot: 'wall', w: 36, h: 52, pos: { dx: -10, b: 600 }, theme: 'xmas' },
  { id: 'lights', name: '星星燈串', price: 120, kind: 'furniture', spot: 'wall', w: 180, h: 28, pos: { dx: 110, b: 712 }, theme: 'xmas' },
  { id: 'snow_window', name: '雪夜窗景', price: 150, kind: 'window', theme: 'xmas' },
  { id: 'pumpkin', name: '南瓜燈', price: 150, kind: 'furniture', spot: 'floor', w: 40, h: 32, pos: { dx: -170, b: 236 }, theme: 'halloween' },
  // outfits
  { id: 'bow', name: '蝴蝶結', price: 120, kind: 'outfit' },
  { id: 'glasses', name: '圓眼鏡', price: 150, kind: 'outfit' },
  { id: 'crown', name: '小皇冠', price: 500, kind: 'outfit' },
  { id: 'santa_hat', name: '聖誕帽', price: 200, kind: 'outfit', theme: 'xmas' },
  { id: 'antlers', name: '麋鹿角', price: 180, kind: 'outfit', theme: 'xmas' },
  { id: 'scarf', name: '紅圍巾', price: 150, kind: 'outfit', theme: 'xmas' },
  // whole-room styles
  { id: 'style_cozy', name: '溫暖小屋', price: 0, kind: 'style', desc: '一開始的房間' },
  { id: 'style_apartment', name: '城市公寓', price: 400, kind: 'style', desc: '灰藍牆面、淺木地板、窗外是城市' },
  { id: 'style_japanese', name: '和風房間', price: 500, kind: 'style', desc: '榻榻米、木格紙窗' },
  { id: 'style_forest', name: '森林木屋', price: 500, kind: 'style', desc: '原木牆、窗外是樹林' },
  { id: 'style_snowcabin', name: '雪地小屋', price: 600, kind: 'style', desc: '紅白牆、窗外下著雪', theme: 'xmas' },
];
export const COINS = { start: 200, ownCup: 5, streak3: 30, streak7: 100, beatSelf: 50, friendRank: [100, 50, 20], petPerDay: 10 };

// Festivals only change how the room and the shop look.
export const THEMES = [
  { id: 'xmas', name: '聖誕節', from: '11-25', to: '12-31' },
  { id: 'halloween', name: '萬聖節', from: '10-20', to: '10-31' },
];
export function themeFor(day, override) {
  if (override && THEMES.some(t => t.id === override)) return override;
  const md = day.slice(5);
  return THEMES.find(t => md >= t.from && md <= t.to)?.id || null;
}

// The sugar "day" runs from 04:00 to 04:00 Taiwan time, so a late-night drink counts for the evening it belongs to.
const TZ_SHIFT = (8 - 4) * 3600000;
export const dayKey = ts => new Date(ts + TZ_SHIFT).toISOString().slice(0, 10);
export function addDays(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function weekStart(day) {
  const dow = (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7; // Monday = 0
  return addDays(day, -dow);
}
export const weekdayIndex = day => (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7;
export const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

const find = (list, id) => list.find(x => x.id === id);
const round = n => Math.round(n * 10) / 10;

export function drinkSugar({ drink, size = 'M', sweet = 'half', toppings = [], ice = 'normal' }) {
  const d = find(DRINKS, drink), s = find(SIZES, size), sw = find(SWEETS, sweet), ic = find(ICES, ice) || ICES[0];
  if (!d || !s || !sw) throw new Error('UNKNOWN_DRINK');
  let g = (d.fixed ? d.fixed[size] ?? d.fixed.L * s.ml / 700 : s.syrup * sw.ratio + (d.extra || 0) * (s.ml / 500)) * ic.f;
  for (const t of toppings) {
    const top = find(TOPPINGS, t);
    if (!top) throw new Error('UNKNOWN_TOPPING');
    if (d.toppingIncluded && d.toppings?.includes(t)) continue;
    g += top.sugar;
  }
  return round(g);
}

// Optional exact grams from the shop's label or package (chain shops in Taiwan must post sugar per sweetness).
function labelGrams(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  if (!(n >= 0 && n <= 200)) throw new Error('BAD_GRAMS');
  return round(n);
}
// Turns a client entry into a trusted, normalised record (also used server-side).
// Logging by sweetness level: grams for one 大杯 (≈700 ml) at each level, the common way Taiwanese shops label it.
export const SWEET_LEVELS = [
  { id: 'none', name: '無糖', g: 0 },
  { id: 'one', name: '一分糖', g: 5 },
  { id: 'two', name: '二分糖', g: 10 },
  { id: 'light', name: '微糖', g: 15 },
  { id: 'half', name: '半糖', g: 25 },
  { id: 'less', name: '少糖', g: 35 },
  { id: 'full', name: '全糖', g: 50 },
];
export const KINDS = [
  { id: 'drink', name: '手搖飲' },
  { id: 'packaged', name: '包裝飲料' },
  { id: 'dessert', name: '甜點' },
  { id: 'other', name: '其他' },
];
export function normaliseEntry(e) {
  const portion = find(PORTIONS, e.portion || 'all') || PORTIONS[0];
  const ownCup = Boolean(e.ownCup);
  // Quick entry (how most nutrition apps log): any name the user types, e.g. "龜記 紅柚翡翠", plus the grams of sugar.
  if (e.grams !== undefined && e.grams !== '') {
    const kind = find(KINDS, e.kind) ? e.kind : 'drink';
    const g = labelGrams(e.grams);
    const name = String(e.name || '').trim().replace(/\s+/g, ' ').slice(0, 30) || find(KINDS, kind).name;
    return { kind, name, label: name, detail: { quick: true }, sugar: g, ownCup: (kind === 'drink' || kind === 'packaged') && ownCup, price: 0 };
  }
  if (e.kind === 'drink') {
    const toppings = [...new Set(Array.isArray(e.toppings) ? e.toppings : [])].slice(0, 4);
    const d = find(DRINKS, e.drink);
    if (!d) throw new Error('UNKNOWN_DRINK');
    const size = find(SIZES, e.size) ? e.size : 'M';
    const sweet = d.fixed ? 'full' : (find(SWEETS, e.sweet) ? e.sweet : 'half');
    const ice = find(ICES, e.ice) ? e.ice : 'normal';
    const exact = labelGrams(e.exact);
    const sugar = round((exact ?? drinkSugar({ drink: d.id, size, sweet, toppings, ice })) * portion.ratio);
    const label = `${d.name} ${find(SIZES, size).name}${d.fixed ? '' : ' ' + find(SWEETS, sweet).name}${ice === 'normal' ? '' : ' ' + find(ICES, ice).name}${toppings.filter(t => !(d.toppings?.includes(t))).map(t => '+' + find(TOPPINGS, t).name).join('')}${exact != null ? '（店家標示）' : ''}`;
    return { kind: 'drink', name: d.name, label, detail: { drink: d.id, size, sweet, toppings, ice, portion: portion.id, ...(exact != null ? { exact } : {}) }, sugar, ownCup, price: d.price };
  }
  if (e.kind === 'dessert') {
    const d = find(DESSERTS, e.dessert);
    if (!d) throw new Error('UNKNOWN_DESSERT');
    const ds = find(DSIZES, e.dsize) || DSIZES[1], exact = labelGrams(e.exact);
    return { kind: 'dessert', name: d.name, label: `${d.name} ${ds.id === 'normal' ? '' : ds.name + ' '}${portion.id === 'half' ? '半' : ''}${d.unit}${exact != null ? '（標示）' : ''}`,
      detail: { dessert: d.id, dsize: ds.id, portion: portion.id, ...(exact != null ? { exact } : {}) }, sugar: round((exact ?? d.sugar * ds.f) * portion.ratio), ownCup: false, price: 0 };
  }
  if (e.kind === 'packaged') {
    const name = String(e.name || '').trim().slice(0, 24);
    const per = Number(e.perServing), servings = Number(e.servings);
    if (!name) throw new Error('NAME_REQUIRED');
    if (!(per >= 0 && per <= 200)) throw new Error('BAD_GRAMS');
    if (!(servings >= 1 && servings <= 20)) throw new Error('BAD_SERVINGS');
    return { kind: 'packaged', name, label: `${name}（${servings} 份 × ${per} 克）`, detail: { perServing: per, servings, portion: portion.id }, sugar: round(per * servings * portion.ratio), ownCup: false, price: 0 };
  }
  if (e.kind === 'none') return { kind: 'none', name: '今天沒喝含糖的', label: '今天沒喝含糖的', detail: {}, sugar: 0, ownCup: false, price: 0 };
  throw new Error('UNKNOWN_KIND');
}

// Typical-shop estimates offered as suggestions when the user doesn't know the grams.
export function presets() {
  const out = DRINKS.map(d => ({ kind: 'drink', name: `${d.name}${d.fixed ? '' : '（半糖）'}`, sugar: Math.round(drinkSugar({ drink: d.id, size: 'M', sweet: 'half', toppings: d.toppings || [] })), est: true }));
  for (const d of DESSERTS) out.push({ kind: 'dessert', name: `${d.name}`, sugar: d.sugar, est: true });
  return out;
}
export const sameItem = (a, b) => a.kind === b.kind && JSON.stringify(a.detail) === JSON.stringify(b.detail) && a.name === b.name;

// One in-the-moment tip per entry. Returns null when nothing is worth saying.
// ctx: { remaining (before this entry), goal, honmei (entry detail or null), declined: Set of tip ids, pet }
export function tipFor(entry, ctx) {
  const declined = ctx.declined || new Set();
  const honmeiName = ctx.honmei && find(DRINKS, ctx.honmei.drink)?.name;
  const isHonmei = ctx.honmei && entry.kind === 'drink' && (ctx.honmei.drink === entry.detail.drink || (entry.detail.quick && honmeiName && entry.name.includes(honmeiName)));
  const after = ctx.remaining - entry.sugar;
  const tips = [];
  if (entry.detail.quick) {
    const n = entry.name;
    const remainingTip = after < 0 ? { id: 'over_budget', text: `這杯喝完會超過今天的額度 ${Math.round(-after)} 克。沒關係，晚點的甜食先放著，明天再一起加油。`, apply: null } : null;
    if (remainingTip) tips.push(remainingTip);
    if (/珍珠|波霸|粉圓|芋圓|布丁/.test(n)) tips.push({ id: 'topping_pearl', text: '珍珠、芋圓這類配料本身就是用糖煮過的！下次加配料時甜度降一級，喝起來差不多甜。', apply: null, acceptLabel: '好，下次試試' });
    if (/全糖|正常糖/.test(n)) tips.push({ id: 'full_sugar', text: '全糖一杯的糖常常就快到一天的額度了。下次試試少糖或半糖，口味幾週內就會習慣。', apply: null, acceptLabel: '好，下次試試' });
    if (/黑糖|冬瓜/.test(n)) tips.push({ id: 'fixed_base', text: '黑糖、冬瓜這類飲料的糖在基底裡，甜度調不掉。想少一點的話，點小杯會比較有效。', apply: null, acceptLabel: '好，下次試試' });
    if (entry.kind === 'packaged' && entry.sugar >= 25) tips.push({ id: 'servings', text: '包裝背面寫的常是「每一份」的糖，整瓶可能有 2 份。你填的是整瓶的量嗎？', apply: null });
  } else if (entry.kind === 'drink' && entry.detail.exact != null) {
    if (after < 0) tips.push({ id: 'over_budget', text: `這杯喝完會超過今天的額度 ${Math.round(-after)} 克，下一杯試試低一級甜度吧。`, apply: null });
  } else if (entry.kind === 'drink') {
    const d = find(DRINKS, entry.detail.drink);
    const sweetIdx = SWEETS.findIndex(s => s.id === entry.detail.sweet);
    const lower = SWEETS[Math.min(SWEETS.length - 1, sweetIdx + 1)];
    const sweetTop = entry.detail.toppings.map(t => find(TOPPINGS, t)).find(t => t?.sweet);
    if (after < 0 && !d.fixed && sweetIdx < SWEETS.length - 1) {
      const alt = normaliseEntry({ ...entry.detail, kind: 'drink', sweet: lower.id });
      tips.push({ id: 'over_budget', text: `這杯喝完會超過今天的額度 ${Math.round(-after)} 克。改成${lower.name}的話大約是 ${Math.round(alt.sugar)} 克。`, apply: { sweet: lower.id }, acceptLabel: `好，改${lower.name}` });
    }
    if (sweetTop && sweetIdx <= 2 && !d.fixed) tips.push({ id: 'topping_' + sweetTop.id, text: `${sweetTop.name}本身就是用糖煮過的！加${sweetTop.name}時甜度降一級，喝起來差不多甜。`, apply: { sweet: lower.id }, acceptLabel: '好，這次換' });
    if (entry.detail.size === 'L' && sweetIdx <= 1 && !d.fixed) tips.push({ id: 'size_down', text: '大杯比中杯多了快一半的糖。今天改中杯試試看？', apply: { size: 'M' }, acceptLabel: '好，改中杯' });
    if (d.fixed) tips.push({ id: 'fixed_base', text: `${d.name}的糖在基底裡，甜度調不掉。想少一點的話，中杯會比大杯好。`, apply: entry.detail.size === 'L' ? { size: 'M' } : null, acceptLabel: entry.detail.size === 'L' ? '好，改中杯' : null });
  }
  if (entry.kind === 'packaged' && entry.detail.servings > 1 && entry.detail.portion === 'all')
    tips.push({ id: 'servings', text: `包裝上寫的是「每一份」的糖。這包有 ${entry.detail.servings} 份，整包喝完是 ${Math.round(entry.sugar)} 克喔。`, apply: null });
  if (isHonmei) {
    const info = tips.find(t => t.id === 'over_budget');
    return info ? { ...info, id: 'honmei_over', text: `本命飲料照你喜歡的喝！只是喝完會超過今天的額度 ${Math.round(-after)} 克，晚點的甜食就先放著吧。`, apply: null } : null;
  }
  return tips.find(t => !declined.has(t.id)) || null;
}

// ---------- day / week maths (pure) ----------
// logs: [{ day, sugar, kind }] ; returns Map day -> { total, logged }
export function dayTotals(logs) {
  const m = new Map();
  for (const l of logs) {
    const d = m.get(l.day) || { total: 0, logged: true };
    d.total = round(d.total + l.sugar);
    m.set(l.day, d);
  }
  return m;
}
// A day counts as met only when something was logged (a "沒喝" check-in also counts) and the total stays within the goal.
export const metGoal = (totals, day, goal) => { const t = totals.get(day); return Boolean(t) && t.total <= goal; };
// Consecutive met days ending at `lastDay` (inclusive).
export function streakEnding(totals, lastDay, goal) {
  let n = 0, d = lastDay;
  while (metGoal(totals, d, goal) && n < 400) { n++; d = addDays(d, -1); }
  return n;
}
// Race distance for one day = unused budget (never negative). Unlogged days add nothing.
export const distance = (totals, day, goal) => { const t = totals.get(day); return t ? Math.max(0, goal - t.total) : 0; };
export function weekDistances(totals, start, goal, uptoIndex = 6) {
  const out = [];
  let sum = 0;
  for (let i = 0; i <= 6; i++) {
    const day = addDays(start, i);
    if (i <= uptoIndex) sum += distance(totals, day, goal);
    out.push({ day, total: totals.get(day)?.total ?? null, cumulative: i <= uptoIndex ? round(sum) : null });
  }
  return out;
}
// Share of the budget saved in a week (0..1) so friends with different goals compete fairly.
export function savedShare(totals, start, goal, days) {
  let saved = 0;
  for (let i = 0; i < days; i++) saved += distance(totals, addDays(start, i), goal);
  return days ? saved / (goal * days) : 0;
}

export const intimacyLevel = n => 1 + Math.floor(n / 20);
