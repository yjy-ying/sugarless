import { renderRoom, desk, S, ui, api, esc, render, refresh, setState, toast, topbar, coinChip, menuBtn, bubbleHTML, srcLinks, petButton, hearts, sprite, petSprite, carSprite, GHOST_CAR, C } from './app.js';

const cubesOf = g => Math.round(g / 4); // one sugar cube ≈ 4 g
const chip = (label, pressed, attrs) => `<button type="button" class="chip" aria-pressed="${Boolean(pressed)}" ${attrs}>${label}</button>`;
const reward = (text, amt, st = '') => `<div class="reward">${sprite('coin', { w: 18, h: 18 })}<span style="flex:1">${text}</span><span class="amt">+${amt}</span><span class="st">${st}</span></div>`;
const dayLabel = d => d === S.today ? '今天' : d === C.addDays(S.today, -1) ? '昨天' : d === C.addDays(S.today, -2) ? '前天' : `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
const BACKFILL_DAYS = 30;

// ================= auth =================
let authMode = 'login';
function auth() {
  const reg = authMode === 'register';
  return `<div class="screen"><div class="wall"></div><div class="scroll"><div class="auth">
    ${desk() ? '' : `<div style="display:flex;justify-content:center">${petSprite('tangwan', 120, { label: 'Sugarless 的寵物糖丸' })}</div>`}
    <div class="logo">Sugarless</div>
    <p style="text-align:center;margin:0">和寵物一起，把糖慢慢減下來。</p>
    <div class="pb segs" role="tablist">
      <button type="button" class="seg" role="tab" aria-pressed="${!reg}" data-act="authmode" data-mode="login">登入</button>
      <button type="button" class="seg" role="tab" aria-pressed="${reg}" data-act="authmode" data-mode="register">註冊</button>
    </div>
    <form class="pb stack" style="padding:18px" data-form="auth">
      ${reg ? '<label class="field">暱稱<input name="displayName" maxlength="16" autocomplete="nickname" placeholder="朋友會看到這個名字"></label>' : ''}
      <label class="field">帳號<input name="username" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="英文字母、數字或底線"></label>
      <label class="field">密碼<input name="password" type="password" required minlength="8" maxlength="128" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="至少 8 個字元"></label>
      <p class="err" role="alert"></p>
      <button class="gold btn" style="font-size:20px;min-height:54px">${reg ? '建立帳號 ▶' : '登入 ▶'}</button>
    </form>
  </div></div></div>`;
}

// ================= onboarding (BEVQ-style questions + body for the daily goal) =================
const FREQ = ['幾乎不', '1–2 次', '3–4 次', '5–7 次', '每天以上'];
function obDefaults() {
  const ob = S.ob || {}, b = S.body || {};
  return { handshake: ob.handshake ?? null, packaged: ob.packaged ?? null, dessert: ob.dessert ?? null, honmei: S.honmei?.drink ?? null, size: S.honmei?.size || 'M', sweet: S.honmei?.sweet || 'half',
    noHonmei: Boolean(S.onboarded && !S.honmei), cupPrice: ob.cupPrice ?? 55, height: b.height ?? '', weight: b.weight ?? '', activity: b.activity || 'light', level: b.level || 'max' };
}
function goalPreview(o) {
  try {
    const body = C.cleanBody(o), m = C.bmiStatus(body.height, body.weight);
    return `BMI ${m.bmi}（${C.STATUS_NAME[m.status]}）・一天約 ${C.dailyKcal(body)} 大卡<br>你的每日糖額度：<b style="font-size:20px;font-weight:normal;color:#C23A32">${C.sugarGoal(body)} 克</b>`;
  } catch (e) { return `<span class="muted">${esc(e.message)}</span>`; }
}
function onboarding(r) {
  const again = r === 'survey';
  const o = ui.ob ||= obDefaults();
  const q = (k, title) => `<section class="pb q"><h2>${title}</h2><div class="chips">${FREQ.map((f, i) => chip(f, o[k] === i, `data-act="ob" data-k="${k}" data-v="${i}"`)).join('')}</div></section>`;
  return `<div class="screen"><div class="wall"></div><div class="scroll">
    ${again ? topbar('重新填寫問卷', '', '#/settings') : `<div class="row2">${petSprite('tangwan', 64)}<div class="wb" style="padding:12px 14px;font-size:15px;line-height:1.5">嗨！我是糖丸。先回答幾題，我就知道你平常喝什麼，也能算出適合你的每日糖額度。</div></div>`}
    ${q('handshake', '1. 一週大概喝幾次手搖飲？')}
    ${q('packaged', '2. 一週喝幾次超商的含糖飲料（瓶裝奶茶、果汁、汽水）？')}
    ${q('dessert', '3. 一週吃幾次甜點（蛋糕、冰品、餅乾）？')}
    <section class="pb q"><h2>4. 一杯手搖飲你通常花多少錢？</h2><label class="field">大約金額（元）<input type="number" inputmode="numeric" min="0" max="300" value="${o.cupPrice}" data-ob="cupPrice"></label></section>
    <section class="pb q stack"><h2 style="margin:0">5. 算出你的每日糖額度</h2>
      <p class="small muted" style="margin:0;line-height:1.5">每個人需要的熱量不同，額度也不同。身高體重只用來計算，不會給好友看。</p>
      <div class="row2"><label class="field" style="flex:1">身高（公分）<input type="number" inputmode="decimal" min="120" max="220" value="${esc(o.height)}" data-ob="height"></label>
        <label class="field" style="flex:1">體重（公斤）<input type="number" inputmode="decimal" min="30" max="200" step="0.1" value="${esc(o.weight)}" data-ob="weight"></label></div>
      <div class="small">活動量</div>
      <div class="stack" style="gap:12px;padding:0 4px">${C.ACTIVITIES.map(a => `<button type="button" class="chip" style="text-align:left" aria-pressed="${o.activity === a.id}" data-act="ob" data-k="activity" data-v="${a.id}">${a.name}：<span class="small">${a.desc}</span></button>`).join('')}</div>
      <div class="small">目標</div>
      <div class="stack" style="gap:12px;padding:0 4px">${C.LEVELS.map(l => `<button type="button" class="chip" style="text-align:left" aria-pressed="${o.level === l.id}" data-act="ob" data-k="level" data-v="${l.id}">${l.name}：<span class="small">${l.note}</span></button>`).join('')}</div>
      <div class="wb" style="padding:12px;font-size:15px;line-height:1.6;margin-top:6px" id="goalpreview">${goalPreview(o)}</div>
    </section>
    <p class="err" role="alert" id="oberr"></p>
    <button class="gold btn" style="width:100%;font-size:20px;min-height:58px;margin-top:8px" data-act="obsubmit" data-again="${again ? 1 : ''}">${again ? '更新 ▶' : '開始 ▶'}</button>
  </div></div>`;
}

// ================= log: a category + sugar, either as grams or (手搖飲 only) a sweetness level =================
function freshLog() {
  return { kind: 'drink', mode: 'sweet', drink: '', size: 'L', sweet: 'half', grams: '', ownCup: false, day: S.today, tip: null, skip: new Set(), reqId: 0, note: null };
}
const sweetOf = L => C.SWEET_LEVELS.find(z => z.id === L.sweet);
function entryOf(L) {
  const kind = C.KINDS.find(k => k.id === L.kind) || C.KINDS[0];
  if (kind.id === 'drink' && L.mode === 'sweet') {
    const drink = C.DRINKS.find(d => d.id === L.drink);
    return { kind: 'drink', drink: L.drink, size: L.size, sweet: L.sweet, toppings: drink?.toppings || [], ownCup: L.ownCup };
  }
  const note = kind.id === 'other' ? String(L.note2 || '').trim() : '';
  return { kind: kind.id, name: note || kind.name, grams: L.grams, ownCup: kind.id === 'drink' && L.ownCup };
}
const GRAM_HINT = {
  drink: '連鎖手搖店的杯身或菜單會標糖量。',
  packaged: '看背面營養標示：每份的糖 × 份數。',
  dessert: '有包裝就看營養標示；沒有的話大概估一下就好。',
  other: '有標示就照標示填；沒有的話大概估一下就好。',
};
function preview(L) { try { return C.normaliseEntry(entryOf(L)); } catch { return null; } }
function sugarLine(L) {
  const e = preview(L);
  if (!e) return '<span class="muted">輸入糖量（克）</span>';
  const n = cubesOf(e.sugar);
  return `<span>${Math.round(e.sugar)} 克 ＝</span><span class="cubes">${Array.from({ length: Math.min(n, 9) }, () => '<span class="cube"></span>').join('')}${n > 9 ? '…' : ''}</span><span>${n} 顆方糖</span>`;
}
function logBubble(L) {
  if (L.tip) {
    const t = L.tip, ok = t.apply || t.acceptLabel;
    const why = t.reason ? `為什麼？${esc(t.reason.why)}（<a href="${esc(t.reason.source.url)}" target="_blank" rel="noopener noreferrer">${esc(t.reason.source.publisher)}</a>）` : '';
    return { text: esc(t.text), src: why, acts: `${ok ? `<button class="green btn" data-act="tipyes">${esc(t.acceptLabel || '好，這次換')}</button>` : ''}<button class="pb btn" data-act="tipno">${ok ? '不用了' : '知道了'}</button>` };
  }
  if (L.note) return { text: esc(L.note) };
  const e = preview(L);
  if (!e) return { text: L.kind === 'drink' ? (L.mode === 'sweet' ? '先選一杯飲料，再選杯型和甜度。' : '輸入糖量就好，標示上的「糖」那一欄。') : '輸入糖量就好，標示上的「糖」那一欄。' };
  const left = Math.round(S.remaining - (L.day === S.today ? e.sugar : 0));
  return { text: L.day === S.today ? (left >= 0 ? `${Math.round(e.sugar)} 克，記下來後今天還剩 ${left} 克。` : `${Math.round(e.sugar)} 克，會超過今天的額度 ${-left} 克。`) : `補記${dayLabel(L.day)}的紀錄，${Math.round(e.sugar)} 克。` };
}
// Every category's form is drawn in the same grid cell and only the active one is visible,
// so the area is always as tall as the tallest one and switching never moves the buttons below.
const LOG_VARIANTS = [['drink', 'sweet'], ['drink', 'grams'], ['packaged', 'grams'], ['dessert', 'grams'], ['other', 'grams']];
function logVariant(L, kind, mode) {
  const seg = (id, n) => `<button type="button" class="seg" aria-pressed="${mode === id}" data-act="lf" data-k="mode" data-v="${id}">${n}</button>`;
  const drink = C.DRINKS.find(d => d.id === L.drink);
  return `${kind === 'drink' ? `<div class="pb segs" style="padding:4px">${seg('sweet', '選甜度')}${seg('grams', '輸入克數')}</div>` : ''}
    ${kind === 'drink' && mode === 'sweet' ? `<label class="field">飲料<select data-lf="drink"><option value="">選擇常喝的手搖飲</option>${C.DRINKS.map(d => `<option value="${d.id}" ${L.drink === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
        <label class="field">杯型<select data-lf="size">${C.SIZES.map(s => `<option value="${s.id}" ${L.size === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select></label>` : ''}
    ${kind === 'other' ? `<label class="field">是什麼？<input data-lf="note2" maxlength="30" value="${esc(L.note2 || '')}" placeholder="例如：蜂蜜水、早餐店奶茶" autocomplete="off"></label>` : ''}
    ${mode === 'sweet'
      ? `${kind === 'drink' && drink?.fixed
          ? `<p class="small muted" style="margin:0">這杯的糖在基底裡，甜度調整不會改變糖量；可改杯型來少一點。</p>`
          : `<div class="chips">${C.SWEET_LEVELS.map(z => chip(z.name, L.sweet === z.id, `data-act="lf" data-k="sweet" data-v="${z.id}"`)).join('')}</div>`}
         <p class="small muted" style="margin:0">糖量依杯型、甜度和配料估算；知道店家標示可以改用「輸入克數」。</p>`
      : `<div class="row2"><button type="button" class="pb btn" data-act="gstep" data-v="-5" aria-label="減 5 克" style="width:52px;padding:0;font-size:24px">−</button>
          <input data-lf="grams" type="number" inputmode="decimal" min="0" max="200" step="0.1" value="${esc(L.grams)}" placeholder="克" aria-label="糖量（克）" style="flex:1;min-width:0;text-align:center;font-size:24px;font-weight:900;border:3px solid #2B2340;border-radius:12px;min-height:52px">
          <button type="button" class="pb btn" data-act="gstep" data-v="5" aria-label="加 5 克" style="width:52px;padding:0;font-size:24px">＋</button></div>
         <p class="small muted" style="margin:0">${GRAM_HINT[kind]}</p>`}
    ${kind === 'drink' ? `<div class="chips">${chip('自備杯 ♻', L.ownCup, 'data-act="lf" data-k="ownCup" data-v="1"')}</div>` : ''}`;
}
function logBody(L) {
  const active = L.kind === 'drink' ? L.mode : 'grams';
  return LOG_VARIANTS.map(([k, m]) => k === L.kind && m === active
    ? `<div class="logvar on">${logVariant(L, k, m)}</div>`
    : `<div class="logvar" inert aria-hidden="true">${logVariant(L, k, m)}</div>`).join('');
}
function log() {
  const L = ui.log ||= freshLog();
  return `<div class="screen ${S.theme ? 'theme-' + S.theme : ''}"><div class="scroll" style="padding:0">
    ${desk() ? '' : `<div class="log-top"><div class="wall"></div>
      <a href="#/" class="pb btn" aria-label="回房間" style="position:absolute;left:18px;top:24px;width:44px;padding:0;z-index:5">◀</a>
      ${petButton()}
      <div id="bubblewrap">${bubbleHTML(logBubble(L), 'left')}</div>
    </div>`}
    <div class="pb sheet stack">
      <div class="row2" style="justify-content:space-between"><h2 style="font-size:22px">記錄一筆</h2><span class="small">今天剩 ${Math.round(S.remaining)}g</span></div>
      <div class="row2" style="flex-wrap:wrap">${chip('今天', L.day === S.today, `data-act="lf" data-k="day" data-v="${S.today}"`)}
        <label class="chip" aria-pressed="${L.day !== S.today}" style="display:inline-flex;align-items:center;gap:8px;cursor:pointer">📅 補記
          <input type="date" data-lf="day" min="${C.addDays(S.today, -BACKFILL_DAYS)}" max="${S.today}" value="${L.day}" aria-label="選擇要補記的日期" style="border:0;background:transparent;font:inherit;color:inherit;width:9.5em"></label>
        ${L.day !== S.today ? `<span class="small" style="color:#C23A32">正在補記 ${dayLabel(L.day)}</span>` : ''}</div>
      <div style="font-size:16px">喝了／吃了什麼？</div>
      <div class="pb segs" style="padding:4px">${C.KINDS.map(k => `<button type="button" class="seg" aria-pressed="${L.kind === k.id}" data-act="lf" data-k="kind" data-v="${k.id}">${k.name}</button>`).join('')}</div>
      <div class="logvars" id="logbody">${logBody(L)}</div>
      <div class="sugar-line" id="sugarline">${sugarLine(L)}</div>
      <button class="gold btn" style="min-height:56px;font-size:22px" data-act="logsave">記錄 ▶</button>
      <button class="pb btn" data-act="lognone" style="font-size:15px">${dayLabel(L.day)}沒喝含糖的</button>
    </div>
  </div></div>`;
}
let tipTimer = 0;
function requestTip() {
  const L = ui.log;
  clearTimeout(tipTimer);
  tipTimer = setTimeout(async () => {
    const e = preview(L);
    if (!e || L.day !== S.today) { L.tip = null; return updateLogDynamic(); }
    const id = ++L.reqId;
    try {
      const r = await api('/api/logs/preview', { entry: entryOf(L) });
      if (id !== L.reqId) return;
      const tip = r.tip && !L.skip.has(r.tip.id) ? r.tip : null;
      if (JSON.stringify(tip) !== JSON.stringify(L.tip)) { L.tip = tip; updateLogDynamic(); }
    } catch { /* tips are optional */ }
  }, 500);
}
// Updates the numbers and the bubble in place, so the page does not jump while adjusting.
function updateLogDynamic() {
  const L = ui.log;
  const sl = document.getElementById('sugarline'); if (sl) sl.innerHTML = sugarLine(L);
  if (desk()) { const bw = document.getElementById('bubblewrap'); if (bw && bw.firstElementChild) { const st = bw.firstElementChild.getAttribute('style'); bw.innerHTML = bubbleHTML(logBubble(L), '', st); } return; }
  const bw = document.getElementById('bubblewrap'); if (bw) bw.innerHTML = bubbleHTML(logBubble(L), 'left');
}
function afterLog() { requestTip(); }

// ================= race =================
async function race(r) {
  const friends = r === 'race/friends';
  const R = await api('/api/race?mode=' + (friends ? 'friends' : 'self'));
  const lane = (who, name, sub, pct, opts = {}) => `<div class="lane"><div class="who">${opts.rank ? `<span class="${opts.rank === 1 ? 'gold' : 'dark'} rank" style="color:${opts.rank === 1 ? '#2B2340' : '#FFF'}">${opts.rank}</span>` : ''}${who}<span>${esc(name)}<small class="muted" style="font-size:11px">${sub}</small></span></div>
    <div class="track" role="img" aria-label="${esc(name)}：${sub}"><i class="dash"></i><i class="finish"></i>${carSprite(opts.ghost ? GHOST_CAR : opts.pal, `left:calc(${Math.min(1, Math.max(0, pct)) * 100}% * .78 + 2px);${opts.ghost ? 'opacity:.65' : ''}`)}</div></div>`;
  let lanes, status, below;
  if (friends) {
    const me = R.board.findIndex(b => b.me) + 1;
    lanes = R.board.length < 2 ? `<p style="margin:0;font-size:15px;line-height:1.6">還沒有好友一起比賽。把你的好友碼給朋友，或輸入朋友的好友碼！</p><a href="#/friends" class="gold btn">去加好友</a>`
      : R.board.map((b, i) => lane(petSprite(b.pet, 30), b.me ? '你' : b.name, `省 ${Math.round(b.share * 100)}%`, b.share, { rank: i + 1, pal: b.me ? undefined : { c: ['#3D7BF0', '#5BC14E', '#B061D8', '#F28C28'][i % 4] } })).join('');
    status = [`好友週賽・還剩 ${R.daysLeft} 天`, R.board.length < 2 ? '等好友加入' : `第 ${me} 名`];
    below = `<section class="pb panel"><div style="font-size:15px;padding-bottom:4px">週日結算</div>${R.rewards.map((w, i) => reward(w.text, w.amount, i + 1 === me && R.board.length >= 2 ? '你目前' : '')).join('')}
      <p class="small muted" style="margin:8px 0 0;line-height:1.5">比的是各自目標內省下的比例，不是誰喝得少，每個人的起點都公平。</p></section>`;
  } else {
    lanes = lane(petSprite(R.pet, 30), '你', '本週', R.me / R.max) + lane(petSprite(R.pet, 30, { ghost: true }), '幽靈車', '上週的你', R.ghost / R.max, { ghost: true });
    status = [`週${C.WEEKDAYS[6 - R.daysLeft]}・還剩 ${R.daysLeft} 天`, R.lead >= 0 ? `領先 ${R.lead} 克` : `落後 ${-R.lead} 克`];
    below = `<section class="pb panel"><div class="row2" style="justify-content:space-between;font-size:15px;margin-bottom:10px"><span>連續達標</span><span style="color:#C23A32">${R.streak} 天</span></div>
      <div class="days7">${R.days.map(d => `<div class="day ${d.status}"><b>${d.status === 'met' ? '✓' : d.status === 'today' ? '今' : ''}</b>${d.name}</div>`).join('')}</div>
      <p class="small muted" style="margin:10px 0 0">沒記錄或超過的日子不扣分，只是不算進連續天數。</p></section>
      <section class="pb panel"><div style="font-size:15px;padding-bottom:4px">本週可以拿到的金幣</div>${R.rewards.map(w => reward(w.text, w.amount, w.status)).join('')}</section>`;
  }
  return `<div class="screen"><div class="grass"></div><div class="scroll">
    ${topbar('<span class="ot">賽車</span>')}
    <nav class="pb segs" style="margin-top:18px"><a class="seg" href="#/race" ${friends ? '' : 'aria-current="page"'}>和上週的自己</a><a class="seg" href="#/race/friends" ${friends ? 'aria-current="page"' : ''}>和好友</a></nav>
    <div class="dark status" style="margin-top:22px"><span class="small" style="color:#C9D2E6">${status[0]}</span><span style="font-size:24px;color:#FFC93C">${status[1]}</span></div>
    <section class="pb panel stack">${lanes}<div class="small muted">距離＝每天沒用掉的糖額度，越省跑越遠。</div></section>
    ${below}
  </div></div>`;
}

// ================= 商店 (furniture, room styles, outfits, partners) + 我的物品 =================
const STYLE_COLORS = {
  style_cozy: ['#FFDCA6', '#E39C5A'], style_apartment: ['#D6E1EC', '#E3C08E'], style_japanese: ['#F3E7CF', '#C9D69A'],
  style_forest: ['#C17E46', '#8A5A34'], style_snowcabin: ['#F8D6D3', '#A0522D'],
};
function itemIcon(it) {
  if (it.kind === 'rug') return `<span style="width:56px;height:32px;border:3px solid #2B2340;border-radius:6px;background:${it.id === 'rug_blue' ? '#3D7BF0' : '#FF9AB8'};box-shadow:inset 0 0 0 5px ${it.id === 'rug_blue' ? '#3D7BF0' : '#FF9AB8'},inset 0 0 0 8px ${it.id === 'rug_blue' ? '#FFC93C' : '#FFF'}"></span>`;
  if (it.kind === 'window') return sprite('snowwin', { w: 48, h: 48 });
  if (it.kind === 'style') { const [w, f] = STYLE_COLORS[it.id]; return `<span class="stylethumb"><span class="wall" style="background:${w}"></span><span class="floor" style="background:${f}"></span></span>`; }
  if (it.kind === 'outfit') return `<span style="position:relative;width:56px;height:56px">${petSprite(S.pet.id, 56)}<span style="position:absolute;inset:0" class="petfit">${sprite(it.id === 'santa_hat' ? 'hat' : it.id, { cls: 'wear wear-' + it.id })}</span></span>`;
  const big = Math.max(it.w, it.h), k = 56 / big;
  return sprite(it.id, { w: Math.round(it.w * k), h: Math.round(it.h * k) });
}
const owns = id => id === 'style_cozy' || S.items.some(i => i.id === id);
const inUse = id => id === 'style_cozy' ? !S.items.some(i => i.placed && C.ITEMS.find(x => x.id === i.id)?.kind === 'style') : S.items.some(i => i.id === id && i.placed);
function useLabel(it) {
  if (it.kind === 'style') return inUse(it.id) ? '使用中' : '使用';
  if (it.kind === 'outfit') return inUse(it.id) ? '脫下' : '穿上';
  return inUse(it.id) ? '收起來' : '擺出來';
}
function itemCard(it) {
  const own = owns(it.id);
  const action = own
    ? `<button class="${inUse(it.id) && it.kind === 'style' ? 'green' : 'pb'} btn" style="min-height:32px;font-size:12px;padding:0 10px" data-act="place" data-item="${it.id}" ${inUse(it.id) && it.kind === 'style' ? 'disabled' : ''}>${useLabel(it)}</button>`
    : `<span class="price">${sprite('coin', { w: 14, h: 14 })}${it.price}</span>`;
  return `<${own ? 'div' : 'button'} class="${ui.preview === it.id ? 'gold' : 'wb'} btn item" ${own ? '' : `data-act="preview" data-item="${it.id}" aria-pressed="${ui.preview === it.id}"`} title="${esc(it.desc || it.name)}">${itemIcon(it)}<span>${it.name}</span>${action}</${own ? 'div' : 'button'}>`;
}
function petsTab() {
  const bg = { tangwan: '#BFE6FF', bobo: '#FFE1C2', lulu: '#DDF3C4' };
  return C.PETS.map(p => {
    const owned = S.pets.includes(p.id), active = S.pet.id === p.id;
    let state;
    if (active) state = '<span class="green btn" style="min-height:34px;font-size:14px;cursor:default">使用中</span>';
    else if (owned) state = `<button class="gold btn" data-act="switchpet" data-pet="${p.id}" style="min-height:36px;font-size:14px">切換</button>`;
    else if (p.unlock.type === 'coins') state = `<button class="gold btn" data-act="unlockpet" data-pet="${p.id}" style="min-height:36px;font-size:14px" ${S.coins < p.unlock.cost ? 'disabled' : ''}>${sprite('coin', { w: 14, h: 14 })}${p.unlock.cost} 解鎖</button>`;
    else state = S.bestStreak >= p.unlock.days ? `<button class="gold btn" data-act="unlockpet" data-pet="${p.id}" style="min-height:36px;font-size:14px">解鎖！</button>` : `<span class="small">連續 ${p.unlock.days} 天達標解鎖・${S.bestStreak}/${p.unlock.days}</span>`;
    return `<section class="pb petcard"><div class="portrait" style="background:${bg[p.id]}">${petSprite(p.id, 88, { label: p.name, locked: !owned })}</div>
      <div class="stack" style="gap:6px;min-width:0"><span style="font-size:21px;font-weight:900">${p.name}</span><span class="small" style="line-height:1.6"><b style="color:#C23A32">技能</b>　${p.desc}</span><div>${state}</div></div></section>`;
  }).join('');
}
function sellTab(kinds) {
  const list = C.ITEMS.filter(i => kinds.includes(i.kind));
  const festive = list.filter(i => i.theme && i.theme === S.theme), normal = list.filter(i => !i.theme);
  const themeName = C.THEMES.find(t => t.id === S.theme)?.name;
  return `${festive.length ? `<section class="pb panel"><div class="festive-head ot"><span>${themeName}限定</span><span class="small" style="color:#FFF">節慶期間才上架</span></div><div class="items">${festive.map(itemCard).join('')}</div></section>` : ''}
    <section class="pb panel"><div class="items">${normal.map(itemCard).join('')}</div></section>`;
}
function mineTab() {
  const mine = C.ITEMS.filter(i => owns(i.id) && i.id !== 'style_cozy' || i.id === 'style_cozy');
  const group = (title, kinds) => { const l = mine.filter(i => kinds.includes(i.kind)); return l.length ? `<section class="pb panel"><div style="font-size:16px;font-weight:900;margin-bottom:12px">${title}</div><div class="items">${l.map(itemCard).join('')}</div></section>` : ''; };
  const furn = mine.some(i => i.kind === 'furniture');
  return `${furn ? '<button class="gold btn" style="width:100%;margin-top:20px;min-height:52px" data-act="startedit">到房間移動家具 ▶</button>' : ''}
    ${group('家具', ['furniture', 'rug', 'window'])}${group('房間風格', ['style'])}${group('服裝', ['outfit'])}
    ${mine.length <= 1 ? '<p class="small muted" style="margin:20px 4px 0">還沒有買東西，去「家具」或「風格」逛逛吧！</p>' : ''}`;
}
function itemDesc(it) {
  if (it.kind === 'furniture') return `家具・擺在${it.spot === 'wall' ? '牆上' : '地上'}，買了之後可以在房間裡拖曳移動`;
  if (it.kind === 'rug') return '地毯・換掉寵物腳下的地毯';
  if (it.kind === 'window') return '窗景・窗外變成下雪的夜晚';
  if (it.kind === 'outfit') return '服裝・穿在夥伴身上，一次穿一件';
  if (it.kind === 'style') return `房間風格・${it.desc}`;
  return '';
}
function previewBox() {
  const it = C.ITEMS.find(i => i.id === ui.preview);
  if (!it || owns(it.id)) return '';
  const enough = S.coins >= it.price;
  return `<section class="wb panel" style="display:flex;gap:16px;align-items:center;border-color:#E0961C">
    <div style="flex:none;width:120px;height:120px;display:flex;align-items:center;justify-content:center;background:#FFF1C9;border:3px solid #2B2340;border-radius:14px;transform:scale(1)"><span style="display:flex;transform:scale(1.6)">${itemIcon(it)}</span></div>
    <div class="stack" style="gap:8px;min-width:0;flex:1"><span style="font-size:20px;font-weight:900">${it.name}</span><span class="small" style="line-height:1.5">${itemDesc(it)}</span>
      <span class="small muted">${desk() ? '旁邊的房間正在預覽放上去的樣子。' : ''}</span>
      <div class="row2"><button class="gold btn" data-act="buy" data-item="${it.id}" ${enough ? '' : 'disabled'}>${sprite('coin', { w: 16, h: 16 })}${it.price} 購買</button><button class="pb btn" data-act="unpreview">取消</button></div>
      ${enough ? '' : `<span class="small" style="color:#C23A32">還差 ${it.price - S.coins} 金幣</span>`}</div></section>`;
}
function shop(r) {
  const tab = r.split('/')[1] || ui.shopTab || 'furniture';
  ui.shopTab = tab;
  const t = (id, n) => `<a class="seg" href="#/shop/${id}" ${tab === id ? 'aria-current="page"' : ''}>${n}</a>`;
  const body = { furniture: () => sellTab(['furniture', 'rug', 'window']), style: () => sellTab(['style']), outfit: () => sellTab(['outfit']), pets: () => petsTab(), mine: () => mineTab() }[tab] || (() => '');
  return `<div class="screen"><div class="wall"></div><div class="scroll">
    ${topbar('商店', coinChip())}
    ${previewBox()}
    <nav class="pb segs" style="margin-top:18px">${t('furniture', '家具')}${t('style', '風格')}${t('outfit', '服裝')}${t('pets', '夥伴')}${t('mine', '我的')}</nav>
    ${body()}
  </div></div>`;
}

// ================= friends =================
async function friends() {
  const F = await api('/api/friends');
  return `<div class="screen"><div class="wall"></div><div class="scroll">
    ${topbar('好友')}
    <section class="pb panel" style="text-align:center"><div class="small">我的好友碼</div><div style="font-size:34px;letter-spacing:6px;margin:6px 0">${esc(F.code)}</div><button class="wb btn" data-act="copycode" data-code="${esc(F.code)}" style="min-height:36px;font-size:14px">複製</button></section>
    <form class="pb panel stack" data-form="addfriend"><label class="field">輸入朋友的好友碼<input name="code" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="例如：K7Q2MD" required></label><p class="err" role="alert"></p><button class="gold btn">加好友</button></form>
    <section class="pb panel"><div style="font-size:15px;margin-bottom:6px">好友（${F.list.length}）</div>
      ${F.list.length ? F.list.map(f => `<div class="list-item">${petSprite(f.pet, 32)}<span style="flex:1">${esc(f.name)}<br><span class="small muted">連續達標 ${f.streak} 天</span></span><button class="pb btn x" data-act="unfriend" data-id="${esc(f.id)}" data-name="${esc(f.name)}">移除</button></div>`).join('') : '<p class="small muted" style="margin:0">還沒有好友。</p>'}
      ${F.list.length ? '<a href="#/race/friends" class="gold btn" style="width:100%;margin-top:14px">看好友週賽 ▶</a>' : ''}</section>
  </div></div>`;
}

// ================= weekly decision =================
async function weekly() {
  const c = S.weeklyCup;
  const contents = !c
    ? `<div class="weekly-empty"><b>先記下常喝的飲料</b><span>有了最近 7 天至少 2 次的手搖飲紀錄，我就能幫你找出一個不用戒、下次就做得到的小改變。</span><a class="gold btn" href="#/log">記錄一杯 ▶</a></div>`
    : c.status === 'pending'
      ? `<div class="weekly-badge">你的第一個改善目標</div>
         <h2 class="weekly-drink">${esc(c.name)}</h2>
         <p>你最近 7 天喝了 <b>${c.occurrences} 次</b>，是常喝的選擇之一。<br><b>不用戒掉它</b>，下次只要${esc(c.change)}。</p>
         <div class="weekly-savings"><span>${esc(c.from.size)}・${esc(c.from.sweet)}<br><b>約 ${c.fromSugar} 克</b></span><span class="weekly-arrow">→</span><span>${esc(c.to.size)}・${esc(c.to.sweet)}<br><b>約 ${c.targetSugar} 克</b></span></div>
         <div class="weekly-estimate">每杯預估少 <b>${c.saved} 克糖</b>。實際糖量依店家標示為準。</div>
         <div class="weekly-actions"><button class="green btn" data-act="weeklyaccept">好，下次試試</button><button class="pb btn" data-act="weeklyskip">這次先不用</button></div>
         <p class="small muted" style="text-align:center;margin:0">不想改也沒關係，照你喜歡的喝。</p>`
      : c.status === 'accepted'
        ? `<div class="weekly-badge">已選好，等你下次點單</div><h2 class="weekly-drink">${esc(c.name)}</h2>
           <p>下次點${esc(c.name)}時，${esc(c.change)}就好。<br>改變一次就很棒，不用要求自己每次都做到。</p>
           <div class="weekly-estimate">原本每杯約 ${c.fromSugar} 克，目標約 ${c.targetSugar} 克，預估少 <b>${c.saved} 克</b>。</div>`
        : c.status === 'achieved'
          ? `<div class="weekly-badge">你做到了一次！</div><h2 class="weekly-drink">${esc(c.name)}</h2>
             <p>你下次點這杯時${esc(c.change)}了。這就是一次真實的小改變，值得為自己開心！</p>
             <div class="weekly-estimate">這次選擇約 ${c.targetSugar} 克，比原本少約 <b>${c.saved} 克糖</b>。</div>`
          : c.status === 'not_changed'
            ? `<div class="weekly-badge">這次照喜歡的方式喝，也沒關係</div><h2 class="weekly-drink">${esc(c.name)}</h2>
               <p>你下次還是選了原本的方式，完全沒關係。不用戒掉或責怪自己，有機會再試就好。</p>`
            : `<div class="weekly-badge">這次先不用，沒關係</div><h2 class="weekly-drink">${esc(c.name)}</h2>
               <p>已幫你記下這次先不調整。照你喜歡的方式喝，之後有機會再試就好。</p>`;
  return `<div class="screen"><div class="wall"></div><div class="scroll">
    ${topbar('本週最容易少糖的一杯')}
    <section class="wb panel weekly-hero">${contents}</section>
    <a href="#/report" class="pb btn" style="width:100%;margin-top:18px">看本週紀錄與趨勢</a>
  </div></div>`;
}

// ================= report =================
function fillReview(tries = 0) {
  api('/api/review').then(r => {
    const show = () => {
      const el = document.getElementById('review');
      if (!el) return tries++ < 20 && setTimeout(show, 100);
      el.querySelector('p').outerHTML = `<p style="margin:6px 0 0;line-height:1.6">${esc(r.text)}</p><span class="src small muted">${srcLinks(r.sources)}</span>`;
    };
    show();
  }).catch(() => document.getElementById('review')?.remove());
}
async function report() {
  const R = await api('/api/report');
  fillReview();
  const max = Math.max(R.goal * 1.4, ...R.thisWeek.map(d => d.total || 0), ...R.lastWeek.map(d => d.total || 0));
  const hpx = v => Math.round((v / max) * 120);
  const bars = R.thisWeek.map((d, i) => `<div class="col">${R.lastWeek[i].total != null ? `<div class="last" style="height:${hpx(R.lastWeek[i].total)}px"></div>` : ''}${d.total != null ? `<div class="this ${d.total > R.goal ? 'over' : ''}" style="height:${Math.max(3, hpx(d.total))}px"></div>` : ''}</div>`).join('');
  const sum = R.split.drink + R.split.packaged + R.split.dessert + (R.split.other || 0);
  return `<div class="screen"><div class="wall"></div><div class="scroll">
    ${topbar('本週報告')}
    <section class="pb panel"><div class="row2" style="justify-content:space-between;font-size:14px"><span>每日糖量（克）</span><span><span style="color:#3D7BF0">■</span> 本週　<span class="muted">□</span> 上週　<span style="color:#F0564A">- -</span> 額度</span></div>
      <div class="bars" role="img" aria-label="本週每日糖量：${R.thisWeek.map(d => d.name + (d.total ?? '未記錄')).join('，')}"><div class="goal" style="bottom:${hpx(R.goal)}px"></div>${bars}</div>
      <div class="labels7">${C.WEEKDAYS.map(n => `<span>${n}</span>`).join('')}</div></section>
    <section class="wb panel review" id="review" aria-live="polite"><div class="review-h">${petSprite(S.pet.id, 40)}<b>本週回顧</b></div><p class="small muted" style="margin:6px 0 0">讓我看看這週的紀錄…</p></section>
    <section class="pb panel stack" style="font-size:15px">
      <div class="row2" style="justify-content:space-between"><span>達標天數</span><span>${R.metDays} 天</span></div>
      <div class="row2" style="justify-content:space-between"><span>本週總糖量</span><span>${sum} 克</span></div>
      <div class="row2" style="justify-content:space-between"><span>自備杯</span><span>${R.cups} 次（少用 ${R.cups} 個塑膠杯）</span></div></section>
    <section class="pb panel"><div style="font-size:15px;margin-bottom:4px">最近 3 天的紀錄</div>
      ${R.history.length ? R.history.map(l => `<div class="list-item"><span style="flex:1">${esc(l.label)}<br><span class="small muted">${dayLabel(l.day)}・${Math.round(l.sugar)} 克${l.ownCup ? '・自備杯' : ''}</span></span><button class="pb btn x" data-act="dellog" data-id="${esc(l.id)}">刪除</button></div>`).join('') : '<p class="small muted" style="margin:0">還沒有紀錄。</p>'}</section>
  </div></div>`;
}

// ================= settings + 使用者手冊 =================
function settings() {
  const o = ui.set ||= { ...(S.body || { height: '', weight: '', activity: 'light', level: 'max' }) };
  const guide = (title, body) => `<details class="guide"><summary>${title}</summary><div class="small" style="line-height:1.7;padding:8px 2px 2px">${body}</div></details>`;
  return `<div class="screen"><div class="wall"></div><div class="scroll">
    ${topbar('設定')}
    <form class="pb panel stack" data-form="settings">
      <label class="field">暱稱<input name="displayName" maxlength="16" value="${esc(S.user.displayName)}" required></label>
      <div style="font-size:16px;margin-top:6px">每日糖額度</div>
      <div class="row2"><label class="field" style="flex:1">身高（公分）<input name="height" type="number" min="120" max="220" value="${esc(o.height)}" data-set="height"></label>
        <label class="field" style="flex:1">體重（公斤）<input name="weight" type="number" min="30" max="200" step="0.1" value="${esc(o.weight)}" data-set="weight"></label></div>
      <label class="field">活動量<select name="activity" data-set="activity">${C.ACTIVITIES.map(a => `<option value="${a.id}" ${o.activity === a.id ? 'selected' : ''}>${a.name}：${a.desc}</option>`).join('')}</select></label>
      <label class="field">目標<select name="level" data-set="level">${C.LEVELS.map(l => `<option value="${l.id}" ${o.level === l.id ? 'selected' : ''}>${l.name}：${l.note}</option>`).join('')}</select></label>
      <div class="wb" style="padding:12px;font-size:15px;line-height:1.6" id="setpreview">${goalPreview(o)}</div>
      <p class="err" role="alert"></p><button class="gold btn">儲存</button></form>
    <section class="pb panel stack"><h2 style="font-size:18px">使用者手冊</h2>
      ${guide('每日糖額度怎麼算？', `先用體重和活動量估一天需要的熱量：衛福部的算法是「體重 × 每公斤所需熱量」，每公斤的熱量依活動量，以及 BMI 是過輕、正常還是過重而不同。再取 WHO 建議的 10%（上限）或 5%（理想），每 4 大卡算 1 克糖。熱量最低以 1200 大卡計算。
        <br>來源：<a href="https://www.mohw.gov.tw/cp-2704-25356-1.html" target="_blank" rel="noopener noreferrer">衛福部・個人一天所需熱量知多少</a>、<a href="https://www.ncbi.nlm.nih.gov/books/NBK285538/" target="_blank" rel="noopener noreferrer">WHO 糖攝取指引（2015）</a>`)}
      ${guide('怎麼賺金幣？', `好友週賽 第 1 名 +${C.COINS.friendRank[0]}・第 2 名 +${C.COINS.friendRank[1]}・第 3 名 +${C.COINS.friendRank[2]}<br>連續 3 天達標 +${C.COINS.streak3}・每連續 7 天 +${C.COINS.streak7}<br>一週贏過上週的自己 +${C.COINS.beatSelf}・自備杯 +${C.COINS.ownCup}（綠綠加倍）<br>週結算會在下次打開 App 時自動發放。`)}
      ${guide('賽車怎麼比？', '距離＝每天沒用掉的糖額度。「和上週的自己」比到同一天為止的累積距離；「和好友」比各自目標內省下的比例，每個人的起點都公平。沒記錄的日子不扣分，只是不算距離。')}
      ${guide('一天從什麼時候開始算？', '凌晨 4 點到隔天凌晨 4 點算同一天，深夜那杯會算進前一天。忘了記可以在記錄頁按「📅 補記」選最近 30 天內的日期。')}
      ${guide('糖量是怎麼估的？', '手搖飲依大小、甜度和配料估算：配料的糖另外加，黑糖和冬瓜這類基底的糖調不掉；牛奶的乳糖不算添加糖。包裝食品請照營養標示填「每份糖量 × 份數」。所有數字都是估計，以店家標示為準。')}
      ${guide('節慶是什麼？', '12 月聖誕節、10 月底萬聖節等節慶期間，房間會自動換裝，商店也會出現限定商品，過了就下架。')}
      <button class="wb btn" data-act="resurvey">重新填寫初始問卷</button>
    </section>
    <section class="pb panel"><button class="wb btn" style="width:100%" data-act="logout">登出</button></section>
  </div></div>`;
}

// ================= interactions =================
const actions = {
  authmode(el) { authMode = el.dataset.mode; render(); },
  ob(el) {
    const o = ui.ob, k = el.dataset.k, v = el.dataset.v;
    if (k === 'honmei') { o.honmei = v; o.noHonmei = false; const d = C.DRINKS.find(x => x.id === v); o.sweet = d.fixed ? 'full' : o.sweet; }
    else if (k === 'noHonmei') { o.noHonmei = true; o.honmei = null; }
    else if (['size', 'sweet', 'activity', 'level'].includes(k)) o[k] = v;
    else o[k] = Number(v);
    render();
  },
  async obsubmit(el) {
    const o = ui.ob, err = document.getElementById('oberr');
    if ([o.handshake, o.packaged, o.dessert].some(v => v === null)) { err.textContent = '還有題目沒回答喔。'; return; }
    let body;
    try { body = C.cleanBody(o); } catch (e) { err.textContent = e.message; return; }
    const honmei = null;
    setState(await api('/api/onboarding', { handshake: o.handshake, packaged: o.packaged, dessert: o.dessert, honmei, cupPrice: o.cupPrice, body }));
    ui.ob = null; ui.set = null; ui.keepBubble = true;
    ui.bubble = { text: el.dataset.again ? `更新好了！你的每日額度是 ${S.goal} 克。` : `歡迎！我是糖丸。依你的身體算出每日額度是 ${S.goal} 克，送你 ${C.COINS.start} 金幣當見面禮！` };
    location.hash = '#/'; render();
  },
  resurvey() { ui.ob = null; location.hash = '#/survey'; },
  lf(el) {
    const L = ui.log, k = el.dataset.k, v = el.dataset.v;
    if (k === 'ownCup') L.ownCup = !L.ownCup;
    else L[k] = v;
    if (k === 'mode' && v === 'grams' && L.grams === '') L.grams = sweetOf(L).g; // start from the chosen sweetness
    if (k === 'kind') { L.mode = v === 'drink' ? 'sweet' : 'grams'; L.grams = ''; }
    L.tip = null; L.note = null;
    const body = document.getElementById('logbody');
    if (!body || k === 'day') return render();
    body.innerHTML = logBody(L);
    document.querySelectorAll('.seg[data-k="kind"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === L.kind)));
    updateLogDynamic(); requestTip();
  },
  gstep(el) {
    const L = ui.log;
    L.grams = Math.max(0, Math.min(200, Math.round((Number(L.grams) || 0) + Number(el.dataset.v))));
    L.tip = null; L.note = null;
    const inp = document.querySelector('.logvar.on input[data-lf=grams]'); if (inp) inp.value = L.grams;
    updateLogDynamic(); requestTip();
  },
  tipyes() {
    const L = ui.log, t = L.tip;
    L.skip.add(t.id);
    L.tip = null; L.note = '好！我記住了，下次點飲料時想起來就好。';
    updateLogDynamic();
  },
  async tipno() {
    const L = ui.log, t = L.tip;
    L.skip.add(t.id); L.tip = null;
    if (t.apply || t.acceptLabel) { L.note = '沒問題，照你喜歡的喝！這個建議兩週內不會再提。'; api('/api/tips/snooze', { tip: t.id }).catch(() => {}); }
    updateLogDynamic();
  },
  async logsave() {
    const L = ui.log;
    const e = preview(L);
    if (!e) { toast(L.kind === 'drink' && L.mode === 'sweet' ? '請選擇一杯飲料' : '請選甜度或輸入糖量（克）'); return; }
    const r = await api('/api/logs', { entry: entryOf(L), day: L.day });
    setState(r.state);
    ui.log = null; ui.keepBubble = true;
    ui.bubble = { text: esc(L.day === S.today ? (S.remaining >= 0 ? `記好了！${r.entry.label} ${Math.round(r.entry.sugar)} 克，今天還剩 ${Math.round(S.remaining)} 克。` : `記好了！今天超過 ${Math.round(-S.remaining)} 克，沒關係，明天再一起加油。`) : `補記好了！${r.entry.label} ${Math.round(r.entry.sugar)} 克。`) };
    location.hash = '#/';
    setTimeout(() => { const p = document.querySelector('.pet'); if (p) hearts(p); }, 60);
  },
  async lognone() {
    const L = ui.log;
    const r = await api('/api/logs', { entry: { kind: 'none' }, day: L.day });
    setState(r.state); ui.log = null; ui.keepBubble = true;
    ui.bubble = { text: `太棒了！${dayLabel(L.day)}沒喝含糖的，記下來了。` };
    location.hash = '#/';
  },
  async switchpet(el) { setState(await api('/api/pet/switch', { pet: el.dataset.pet })); toast(`換成${C.PETS.find(p => p.id === el.dataset.pet).name}了！`); render(); },
  async unlockpet(el) { setState(await api('/api/pet/unlock', { pet: el.dataset.pet })); toast(`解鎖${C.PETS.find(p => p.id === el.dataset.pet).name}！`); render(); },
  startedit() { ui.edit = true; ui.dockHidden = false; location.hash = '#/'; },
  async preview(el) { ui.preview = el.dataset.item; await render(); const sc = document.querySelector(desk() ? '.deskpanel .scroll' : '.scroll'); if (sc) sc.scrollTop = 0; },
  unpreview() { ui.preview = null; render(); },
  async buy(el) {
    const it = C.ITEMS.find(i => i.id === el.dataset.item);
    if (S.coins < it.price) { toast(`還差 ${it.price - S.coins} 金幣`); return; }
    setState(await api('/api/shop/buy', { item: it.id }));
    ui.preview = null;
    toast(it.kind === 'outfit' ? `${it.name}穿上囉！` : it.kind === 'style' ? `房間換成${it.name}了！` : `買了${it.name}！已經放進房間`); render();
  },
  async place(el) {
    const id = el.dataset.item, own = S.items.find(i => i.id === id);
    setState(await api('/api/shop/place', { item: id, placed: id === 'style_cozy' ? true : !own.placed })); render();
  },
  async copycode(el) { try { await navigator.clipboard.writeText(el.dataset.code); toast('已複製好友碼'); } catch { toast('請長按好友碼複製'); } },
  async unfriend(el) { if (!confirm(`要移除好友「${el.dataset.name}」嗎？`)) return; await api('/api/friends/remove', { id: el.dataset.id }); render(); },
  async dellog(el) { if (!confirm('要刪除這筆紀錄嗎？')) return; setState(await api('/api/logs/delete', { id: el.dataset.id })); render(); },
  async weeklyaccept() { setState(await api('/api/weekly-cup/accept', {})); toast('記下來了！等你下次點這杯時，我們再一起看看。'); render(); },
  async weeklyskip() { setState(await api('/api/weekly-cup/skip', {})); render(); },
  async logout() { await api('/api/auth/logout', {}); location.hash = '#/'; location.reload(); },
};
const forms = {
  async auth(f) {
    const data = Object.fromEntries(new FormData(f));
    await api('/api/auth/' + authMode, data);
    await refresh(); location.hash = '#/'; render();
  },
  async settings(f) {
    const data = Object.fromEntries(new FormData(f));
    let body;
    try { body = C.cleanBody(data); } catch (e) { f.querySelector('.err').textContent = e.message; return; }
    setState(await api('/api/settings', { displayName: data.displayName, body }));
    ui.set = null; toast(`已儲存，每日額度 ${S.goal} 克`); render();
  },
  async addfriend(f) {
    await api('/api/friends/add', { code: new FormData(f).get('code') });
    toast('加好友成功！'); render();
  },
};
function onInput(e) {
  const k = e.target.dataset.lf;
  if (k === 'day' && ui.log) { if (e.target.value) { ui.log.day = e.target.value; ui.log.tip = null; render(); } return; }
  if (k && ui.log) { ui.log[k] = e.target.value; ui.log.tip = null; ui.log.note = null; updateLogDynamic(); requestTip(); }
  if (e.target.dataset.ob) { ui.ob[e.target.dataset.ob] = Number(e.target.value); const g = document.getElementById('goalpreview'); if (g) g.innerHTML = goalPreview(ui.ob); }
  if (e.target.dataset.set) { ui.set[e.target.dataset.set] = e.target.value; const g = document.getElementById('setpreview'); if (g) g.innerHTML = goalPreview(ui.set); }
}
function onChange(e) {
  if (e.target.dataset.lf === 'drink' && ui.log) {
    const body = document.getElementById('logbody');
    if (body) { body.innerHTML = logBody(ui.log); updateLogDynamic(); requestTip(); }
  }
  if (e.target.dataset.set || e.target.dataset.lf === 'day') onInput(e);
}

export const views = { logBubble, auth, onboarding, survey: onboarding, log, race, shop, decor: shop, pets: r => shop('shop/pets'), friends, weekly, report, settings, afterLog, actions, forms, onInput, onChange };
