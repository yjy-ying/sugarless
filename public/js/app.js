import { sprite, petSprite, carSprite, GHOST_CAR, PET_PALS } from './sprites.js';
import * as C from './core.js';
import { views } from './views.js';

const shell = document.getElementById('shell'), stage = document.getElementById('stage');
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const ui = { menu: false, bubble: null, petBar: false, log: null, toastTimer: 0 };
export let S = null; // last state from the server
export const setState = s => { S = s; if (s?.rewards?.length) toastRewards(s.rewards); };

// ---------- layout ----------
// Phones: one 390px-wide column; every page replaces the room.
// Computers (≥1024px): the room fills the whole window; pages — including sign-in — open in a window on the right.
// CSS zoom (not transform) is used for scaling so text is re-laid-out and stays sharp.
export const desk = () => innerWidth >= 1024;
const PANEL_W = 600;
let W = 390, H = 844, SCALE = 1;
function fit() {
  const D = desk();
  document.body.classList.toggle('desk', D);
  if (D) { SCALE = Math.min(innerHeight / 844, 1.35); W = Math.floor(innerWidth / SCALE); }
  else { SCALE = Math.min(Math.min(innerWidth, 440) / 390, innerHeight / 640); W = 390; }
  stage.style.zoom = SCALE;
  stage.style.width = W + 'px';
  H = D ? 844 : Math.max(640, Math.floor(innerHeight / SCALE));
  stage.style.height = H + 'px';
}
let wasDesk = null;
addEventListener('resize', () => { const before = wasDesk; fit(); if (before !== null && before !== desk()) render(); else renderRoom(); });
fit();

// ---------- api ----------
export async function api(path, body) {
  const res = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && S) { S = null; render(); throw new Error(data.error || '請先登入'); }
  if (!res.ok) throw new Error(data.error || '剛剛有個小問題，請再試一次。');
  return data;
}
export async function refresh() { setState(await api('/api/state')); }

// ---------- toast ----------
export function toast(html) {
  document.getElementById('toast')?.remove();
  const el = document.createElement('div');
  el.id = 'toast'; el.className = 'wb'; el.setAttribute('role', 'status'); el.innerHTML = html;
  stage.appendChild(el);
  clearTimeout(ui.toastTimer);
  ui.toastTimer = setTimeout(() => el.remove(), 2600);
}
function toastRewards(list) {
  const gains = list.filter(r => r.amount > 0);
  if (gains.length) setTimeout(() => toast(`${sprite('coin', { w: 20, h: 20 })}+${gains.reduce((s, r) => s + r.amount, 0)} ${esc(gains.map(r => r.reason).join('、'))}`), 300);
}

// ---------- shared pieces ----------
// Before sign-in / onboarding the room still shows, with the default pet.
const GUEST = { theme: null, items: [], pet: { id: 'tangwan', line: '' } };
const V = () => (S?.onboarded ? S : GUEST);
export const coinChip = () => `<span class="pb coinchip">${sprite('coin', { w: 20, h: 20 })}${(S?.coins ?? 0).toLocaleString()}</span>`;
export const menuBtn = () => `<a href="#/settings" class="pb btn menu-btn" aria-label="設定">${sprite('gear', { w: 26, h: 26 })}</a>`;
export const topbar = (title, right = '', back = '#/') => `<div class="topbar"><a href="${back}" class="pb btn" aria-label="返回" style="width:46px;padding:0">◀</a><h1>${title}</h1><span class="right">${right}</span></div>`;
export function bubbleHTML(b, cls = '', style = '') {
  const tail = `<i class="${cls.includes('left') ? 'tail-l' : 'tail'}"></i>`;
  const name = C.PETS.find(p => p.id === V().pet.id)?.name || '糖丸';
  return `<div class="wb bubble ${cls}" id="bubble" style="${style}"><div class="red ot name">${name}</div>${b.text}${b.acts ? `<div class="acts">${b.acts}</div>` : ''}${b.src ? `<span class="src">${b.src}</span>` : ''}${tail}</div>`;
}
export function petButton(style = '') {
  const v = V();
  const outfit = S?.onboarded ? activeOf('outfit') : null;
  const hat = outfit ? sprite(outfit === 'santa_hat' ? 'hat' : outfit, { cls: 'wear wear-' + outfit }) : '';
  const name = C.PETS.find(p => p.id === v.pet.id)?.name;
  return `<button class="pet" data-act="pet" style="${style}" aria-label="${name}">${petSprite(v.pet.id, 144)}${hat}</button>`;
}
export function hearts(target) {
  if (!target) return;
  const r = target.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = sr.width / W;
  for (let i = 0; i < 3; i++) {
    const h = document.createElement('div');
    h.className = 'float-heart';
    h.innerHTML = sprite('heart', { w: 26 + i * 4, h: 26 + i * 4 });
    h.style.left = ((r.left - sr.left) / s + r.width / s / 2 - 60 + i * 40) + 'px';
    h.style.top = ((r.top - sr.top) / s - 10 - (i % 2) * 16) + 'px';
    h.style.animationDelay = i * 0.12 + 's';
    stage.appendChild(h);
    setTimeout(() => h.remove(), 1400);
  }
}

// ---------- room ----------
// One arrangement for phones / narrow space, another that uses the width of a computer screen.
// Furniture positions are stored as an offset from the room's centre (in phone pixels) and spread out by K on wide screens.
function layout() {
  const guest = !S?.onboarded, r = route();
  const x1 = desk() && (guest || r !== '') ? W - PANEL_W - 48 : W;
  const cx = Math.round(x1 / 2), wide = desk() && x1 >= 860;
  if (!wide) {
    const o = cx - 195;
    return { wide, cx, x1, K: 1, pet: 144, petB: 274, rugW: 258, rugH: 78, bubW: Math.min(318, x1 - 40), hudL: Math.max(18, o + 18), hudW: Math.min(354, x1 - 36), win: [o + 10, 94] };
  }
  return { wide, cx, x1, K: 1.9, pet: 200, petB: 262, rugW: 360, rugH: 96, bubW: 460, hudL: 24, hudW: 470, win: [cx - 470, 110], frame: [cx + 270, 120] };
}
const previewing = () => (desk() && ui.preview && route().startsWith('shop') ? C.ITEMS.find(i => i.id === ui.preview) : null);
const activeOf = kind => { const pv = previewing(); if (pv?.kind === kind) return pv.id; return V().items.find(i => i.placed && C.ITEMS.find(x => x.id === i.id)?.kind === kind)?.id; };
function windowHTML(style, night, [x, y]) {
  let inner;
  if (night) inner = [[18, 18], [44, 40], [70, 14], [96, 34], [128, 20], [150, 46], [30, 70], [60, 86], [112, 72], [140, 92]].map(([a, b], i) => `<i class="flake" style="left:${a}px;top:${b}px;animation-delay:-${i * 0.6}s"></i>`).join('') + '<i class="snowfield"></i>';
  else if (style === 'style_apartment') inner = '<i class="sun"></i>' + [[0, 40, 64], [36, 28, 80], [66, 44, 56], [104, 30, 74], [134, 36, 62]].map(([l, w, h]) => `<i class="city" style="left:${l}px;width:${w}px;height:${h}px"></i>`).join('');
  else if (style === 'style_forest') inner = '<i class="sun"></i><i class="lawn"></i>' + [8, 46, 96, 128].map(l => `<i class="pine" style="left:${l}px"></i>`).join('');
  else inner = '<i class="sun"></i><i class="cloud" style="left:24px;top:28px;width:56px"></i><i class="cloud" style="left:96px;top:74px;width:44px"></i><i class="lawn"></i>';
  const shoji = style === 'style_japanese' && !night;
  return `<div class="wingroup" style="left:${x}px;top:${y}px"><div class="curtain" style="left:6px"></div><div class="curtain" style="left:182px"></div><div class="rod"></div><div class="window ${night ? 'night' : ''} ${shoji ? 'shoji' : ''}">${inner}<i class="bar-v"></i><i class="bar-h"></i></div></div>`;
}
function furniturePos(it, own, L) {
  const p = own.pos || it.pos;
  // Wall items keep their distance from the ceiling when the screen is shorter than 844px.
  return { left: Math.round(L.cx + p.dx * L.K - it.w / 2), bottom: it.spot === 'wall' ? p.b - (844 - H) : p.b };
}
function roomCore(L) {
  const v = V(), placed = id => v.items.some(i => i.id === id && i.placed);
  const style = activeOf('style') || 'style_cozy';
  let h = windowHTML(style, activeOf('window') === 'snow_window' || style === 'style_snowcabin', L.win);
  if (L.frame) h += `<div class="frame" style="left:${L.frame[0]}px;top:${L.frame[1]}px" aria-hidden="true">${petSprite(v.pet.id, 80)}</div>`;
  for (const own of v.items) {
    const it = C.ITEMS.find(x => x.id === own.id);
    if (!own.placed || it?.kind !== 'furniture') continue;
    const p = furniturePos(it, own, L);
    h += `<div class="furn ${it.spot === 'floor' && p.bottom < L.petB - 20 ? 'front' : ''} ${ui.sel === it.id ? 'selected' : ''}" data-drag="${it.id}" style="left:${p.left}px;bottom:${p.bottom}px">${sprite(it.id, { w: it.w, h: it.h, label: it.name })}</div>`;
  }
  const pv = previewing();
  if (pv?.kind === 'furniture') { const p = furniturePos(pv, {}, L); h += `<div class="furn ghost" style="left:${p.left}px;bottom:${p.bottom}px"><span class="ghost-tag">預覽</span>${sprite(pv.id, { w: pv.w, h: pv.h, label: pv.name + '（預覽）' })}</div>`; }
  const rug = activeOf('rug');
  h += `<div class="rug ${rug === 'rug_blue' ? 'blue' : rug === 'rug_pink' ? 'pink' : ''}" style="left:${L.cx - L.rugW / 2}px;width:${L.rugW}px;height:${L.rugH}px;bottom:${L.petB - 48}px"></div>`;
  h += `<div class="pet-shadow" style="left:${L.cx - L.pet * 0.36}px;width:${L.pet * 0.72}px;bottom:${L.petB - 4}px"></div>`;
  return { html: h, style };
}
function meter() {
  const per = S.goal / 5, over = S.remaining < 0;
  const full = over ? 5 : Math.round(S.remaining / per);
  const cubes = Array.from({ length: 5 }, (_, i) => `<span class="cube ${over ? 'over' : i < full ? '' : 'empty'}"></span>`).join('');
  return `<div class="pb meter" role="img" aria-label="今日糖額度${over ? '已超過 ' + Math.round(-S.remaining) : '剩 ' + Math.round(S.remaining)} 克，共 ${S.goal} 克">${cubes}<span class="left">${over ? '超過 ' + Math.round(-S.remaining) : '剩 ' + Math.round(S.remaining)}g</span></div>`;
}
function dock(L) {
  const w = Math.min(440, L.x1 - 24);
  const item = (href, ico, name) => `<a href="${href}">${ico}${name}</a>`;
  return `<nav class="pb dock ${ui.dockHidden ? 'off' : ''}" aria-label="主要功能" style="left:${L.cx - w / 2}px;width:${w}px;bottom:${L.wide ? 22 : 14}px">
    ${item('#/race', sprite('car', { w: 22, h: 30 }), '賽車')}
    ${item('#/shop', sprite('coin', { w: 30, h: 30 }), '商店')}
    <a href="#/log" class="gold btn plus" aria-label="記錄一杯">＋</a>
    ${item('#/friends', `<span style="display:flex;gap:2px">${petSprite('bobo', 24)}${petSprite('lulu', 24)}</span>`, '好友')}
    ${item('#/weekly', sprite('chart', { w: 36, h: 27 }), '本週一杯')}
  </nav>`;
}
function roomScene() {
  const guest = !S?.onboarded, v = V(), r = route(), L = layout();
  let b;
  if (guest) b = { text: S ? '先回答幾個問題，我就能算出適合你的每日糖額度！' : '歡迎來到 Sugarless！<br>登入後，我們一起把糖慢慢減下來～' };
  else if (desk() && r === 'log' && ui.log) b = views.logBubble(ui.log);
  else b = ui.bubble || (S.weeklyCup?.status === 'pending'
    ? { text: `這週最容易少糖的一杯是<b>${esc(S.weeklyCup.name)}</b>！下次只要${esc(S.weeklyCup.change)}就好。`, acts: '<a href="#/weekly" class="gold btn">看看這一杯</a>' }
    : S.weeklyCup?.status === 'accepted'
      ? { text: `記得你選的目標嗎？下次點<b>${esc(S.weeklyCup.name)}</b>時，${esc(S.weeklyCup.change)}就好。`, acts: '<a href="#/weekly" class="gold btn">看看進度</a>' }
      : S.weeklyCup?.status === 'achieved'
        ? { text: `你上次點<b>${esc(S.weeklyCup.name)}</b>時真的做了小改變！這就是進步，做得好。`, acts: '<a href="#/weekly" class="gold btn">看看成果</a>' }
        : S.weeklyCup?.status === 'not_changed'
          ? { text: `上次照原本的方式喝也沒關係，不用責怪自己。下次有機會再試就好。`, acts: '<a href="#/weekly" class="gold btn">看看本週一杯</a>' }
      : { text: esc(S.pet.line) });
  const core = roomCore(L);
  const editing = ui.edit && !guest;
  const extras = guest ? '' : editing
    ? `<div class="wb editbar" style="left:${L.cx}px;transform:translateX(-50%)">拖曳家具，放到喜歡的位置<button class="gold btn" data-act="editdone">完成</button></div>`
    : `<div class="hud" style="left:${L.hudL}px;width:${L.hudW}px">${menuBtn()}${coinChip()}${meter()}</div>${r === '' || desk() ? dock(L) : ''}`;
  let pop = '';
  const selIt = !guest && !editing && ui.sel && C.ITEMS.find(i => i.id === ui.sel), selOwn = selIt && S.items.find(i => i.id === ui.sel && i.placed);
  if (selOwn) {
    const p = furniturePos(selIt, selOwn, L);
    pop = `<div class="wb furnpop" style="left:${Math.max(150, Math.min(L.x1 - 150, p.left + selIt.w / 2))}px;bottom:${Math.min(760, p.bottom + selIt.h + 14)}px"><b>${selIt.name}</b>
      <button class="gold btn" data-act="selmove">移動</button><button class="pb btn" data-act="selstore">收起來</button><button class="pb btn" data-act="selclose" aria-label="關閉">✕</button></div>`;
  }
  return `<div class="screen ${v.theme ? 'theme-' + v.theme : ''} ${core.style.replace('_', '-')} ${editing ? 'editing' : ''}" data-screen="room">
    <div class="wall"></div>${v.theme ? '<div class="garland"></div>' : ''}<div class="wainscot"></div><div class="floor"></div>
    ${core.html}
    ${petButton(`left:${L.cx - L.pet / 2}px;bottom:${L.petB}px;width:${L.pet}px;height:${L.pet}px`)}
    ${editing ? '' : `<div id="bubblewrap">${bubbleHTML(b, '', `left:${L.cx - L.bubW / 2}px;width:${L.bubW}px;bottom:${L.petB + L.pet + 34}px`)}</div>`}
    ${extras}${pop}
  </div>`;
}
export function renderRoom() { const el = document.getElementById('room'); if (el) el.innerHTML = roomScene(); else if (S || !desk()) render(); }

// ---------- menu: less-used things (the dock at the bottom has the main features) ----------
function drawer() {
  const top = route().split('/')[0];
  const row = (id, ico, name) => `<a href="#/${id}" class="row" data-act="closemenu" ${top === id ? 'aria-current="page"' : ''}><span class="ico">${ico}</span>${name}<span class="go">▶</span></a>`;
  return `<button class="scrim" data-act="closemenu" aria-label="關閉選單"></button>
  <nav class="pb drawer" aria-label="選單">
    <div class="row2" style="margin-bottom:16px">${petSprite(S.pet.id, 48)}<span style="display:flex;flex-direction:column"><span style="font-size:19px;font-weight:900">${esc(S.user.displayName)}</span><span class="small muted">連續達標 ${S.streak} 天</span></span>
      <button class="red btn" data-act="closemenu" aria-label="關閉選單" style="margin-left:auto;width:44px;min-height:44px;padding:0;border-radius:50%">✕</button></div>
    ${row('', sprite('heart', { w: 24, h: 24 }), '回到房間')}
    <a href="#/" class="row" data-act="startedit"><span class="ico">${sprite('sofa', { w: 32, h: 20 })}</span>移動家具<span class="go">▶</span></a>
    ${row('shop/mine', sprite('bookcase', { w: 20, h: 30 }), '我的物品')}
    ${row('report', sprite('chart', { w: 28, h: 21 }), '本週報告')}
    ${row('settings', sprite('gear', { w: 24, h: 24 }), '設定與使用者手冊')}
  </nav>`;
}
const deskPanel = (html, closable) => `<section class="pb deskpanel">${closable ? '<a href="#/" class="red btn dclose" aria-label="關閉，回到房間">✕</a>' : ''}<div class="dpbody">${html}</div></section>`;

// ---------- router ----------
const route = () => location.hash.replace(/^#\/?/, '') || '';
let renderId = 0, lastRoute = null;
export async function render() {
  const my = ++renderId;
  if (!S) {
    try { const { user } = await api('/api/session'); if (user) await refresh(); } catch { /* show sign-in */ }
  }
  const r = !S ? '#auth' : !S.onboarded ? '#onboarding' : route();
  fit(); wasDesk = desk();
  const name = r.split('/')[0];
  if (r && r[0] !== '#' && !views[name]) { location.hash = '#/'; return; }
  let page = null;
  if (r === '#auth') page = views.auth();
  else if (r === '#onboarding') page = views.onboarding();
  else if (r !== '') page = await views[name](r);
  if (my !== renderId) return; // a newer render started while this one was loading
  const sel = desk() ? '.deskpanel .scroll' : '.scroll';
  const keep = r === lastRoute ? stage.querySelector(sel)?.scrollTop : 0;
  const menu = '';
  if (desk()) stage.innerHTML = `<div id="room">${roomScene()}</div>${page ? deskPanel(page, S?.onboarded) : ''}${menu}`;
  else stage.innerHTML = (page ?? `<div id="room">${roomScene()}</div>`) + menu;
  const sc = stage.querySelector(sel);
  if (sc && keep) sc.scrollTop = keep;
  lastRoute = r;
  if (r === 'log') views.afterLog?.();
}
addEventListener('hashchange', () => { ui.menu = false; ui.petBar = false; ui.sel = null; if (!location.hash.startsWith('#/shop')) ui.preview = null; if (location.hash && location.hash !== '#/') ui.edit = false; if (!ui.keepBubble) ui.bubble = null; ui.keepBubble = false; render(); });

// ---------- actions ----------
const actions = {
  menu() { ui.menu = true; render(); },
  closemenu(el) {
    ui.menu = false;
    const href = el.getAttribute('href');
    ui.edit = false;
    if (href && href !== location.hash && !(href === '#/' && !location.hash)) location.hash = href; else render();
  },
  decorgo(el) { ui.decorTab = el.dataset.v; if (location.hash === '#/decor') render(); else location.hash = '#/decor'; },
  pet() {
    const pet = stage.querySelector('.pet');
    pet.classList.remove('tilt-l', 'tilt-r'); pet.classList.add('squish');
    hearts(pet);
    setTimeout(() => pet.classList.remove('squish'), 180);
    if (!S?.onboarded || route() === 'log' || ui.edit) return; // keep the logging tip in the bubble
    const lines = ['嘿嘿，好癢～', '今天也一起加油！', '最喜歡你了！', '要不要聽聽今天的建議？'];
    ui.bubble = { text: lines[Math.floor(Math.random() * lines.length)], acts: '<button class="wb btn" data-act="advice">今日建議</button><button class="gold btn" data-act="askopen">問我</button>' };
    if (route() === '' || desk()) { renderRoom(); setTimeout(() => hearts(stage.querySelector('.pet')), 10); }
  },
  startedit() { ui.menu = false; ui.edit = true; ui.dockHidden = false; if (location.hash && location.hash !== '#/') location.hash = '#/'; else render(); },
  editdone() { ui.edit = false; ui.sel = null; renderRoom(); },
  selmove() { ui.edit = true; renderRoom(); },
  selclose() { ui.sel = null; renderRoom(); },
  async selstore() { const id = ui.sel; ui.sel = null; setState(await api('/api/shop/place', { item: id, placed: false })); renderRoom(); toast('收起來了，可以在「商店 → 我的」再擺出來'); },
  async advice() {
    ui.bubble = { text: '讓我想想…' }; renderRoom();
    try {
      const a = await api('/api/advice');
      ui.bubble = { text: esc(a.text), src: srcLinks(a.sources) };
    } catch (e) { ui.bubble = { text: esc(e.message) }; }
    renderRoom();
  },
  // 問糖丸: ask the pet a question; answers come from the knowledge list with sources.
  askopen() {
    const picks = [...ASK_IDEAS].sort(() => Math.random() - 0.5).slice(0, 3);
    ui.bubble = { text: `想問我什麼？<form data-form="ask" class="askform"><input name="q" maxlength="60" placeholder="例如：零卡可樂可以喝嗎？" autocomplete="off" aria-label="問題" required><button class="gold btn">問</button></form>
      <div class="askideas">${picks.map(q => `<button class="pb btn" data-act="askq" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>` };
    renderRoom();
    document.querySelector('.askform input')?.focus();
  },
  askq(el) { return askPet(el.dataset.q); },
};
const ASK_IDEAS = ['零卡可樂可以喝嗎？', '一天最多幾克糖？', '降甜度會不好喝嗎？', '換成喝水有用嗎？', '珍珠的糖有算嗎？', '要多久才會習慣？', '為什麼要記錄？'];
export const srcLinks = sources => sources?.length ? '來源：' + sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.publisher)}</a>`).join('、') : '';
async function askPet(q) {
  ui.bubble = { text: `「${esc(q)}」<br>讓我查一下…` }; renderRoom();
  try {
    const a = await api('/api/ask', { question: q });
    ui.bubble = { text: esc(a.text), src: srcLinks(a.sources), acts: '<button class="pb btn" data-act="askopen">再問一題</button>' };
  } catch (e) { ui.bubble = { text: esc(e.message), acts: '<button class="pb btn" data-act="askopen">再問一題</button>' }; }
  renderRoom();
}
shell.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (el) {
    const fn = actions[el.dataset.act] || views.actions?.[el.dataset.act];
    if (fn) { e.preventDefault(); try { await fn(el, e); } catch (err) { toast(esc(err.message)); } }
    return;
  }
  // Tapping a piece of furniture selects it (move / put away).
  const furn = !ui.edit && S?.onboarded && e.target.closest('#room .furn:not(.ghost)');
  if (furn) { ui.sel = ui.sel === furn.dataset.drag ? null : furn.dataset.drag; renderRoom(); return; }
  if (ui.sel && e.target.closest('#room') && !e.target.closest('.furnpop')) { ui.sel = null; renderRoom(); return; }
  // Tapping empty space in the room hides or shows the dock.
  if (S?.onboarded && !ui.edit && e.target.closest('#room') && !e.target.closest('.dock, .bubble, .hud, a, button, .furn')) { ui.dockHidden = !ui.dockHidden; document.querySelector('.dock')?.classList.toggle('off', ui.dockHidden); }
});
shell.addEventListener('submit', async e => {
  if (e.target.dataset.form === 'ask') { e.preventDefault(); const q = e.target.q.value.trim(); if (q) await askPet(q); return; }
  const fn = views.forms?.[e.target.dataset.form];
  if (fn) { e.preventDefault(); try { await fn(e.target); } catch (err) { const box = e.target.querySelector('.err'); if (box) box.textContent = err.message; else toast(esc(err.message)); } }
});
shell.addEventListener('change', e => views.onChange?.(e));
shell.addEventListener('input', e => views.onInput?.(e));
// The pet tilts its head toward the side the pointer comes from.
shell.addEventListener('pointermove', e => {
  const pet = e.target.closest?.('.pet');
  stage.querySelectorAll('.pet.tilt-l, .pet.tilt-r').forEach(p => { if (p !== pet) p.classList.remove('tilt-l', 'tilt-r'); });
  if (!pet || pet.classList.contains('squish')) return;
  const r = pet.getBoundingClientRect();
  pet.classList.toggle('tilt-l', e.clientX < r.left + r.width / 2);
  pet.classList.toggle('tilt-r', e.clientX >= r.left + r.width / 2);
});
shell.addEventListener('pointerleave', () => stage.querySelectorAll('.pet').forEach(p => p.classList.remove('tilt-l', 'tilt-r')));
let drag = null;
shell.addEventListener('pointerdown', e => {
  const el = ui.edit && e.target.closest('.furn');
  if (!el) return;
  e.preventDefault();
  el.setPointerCapture(e.pointerId);
  el.classList.add('dragging');
  drag = { el, id: el.dataset.drag, x: e.clientX, y: e.clientY, left: parseFloat(el.style.left), bottom: parseFloat(el.style.bottom), s: stage.getBoundingClientRect().width / W };
});
shell.addEventListener('pointermove', e => {
  if (!drag) return;
  const left = drag.left + (e.clientX - drag.x) / drag.s, bottom = Math.max(0, Math.min(800, drag.bottom - (e.clientY - drag.y) / drag.s));
  drag.el.style.left = left + 'px'; drag.el.style.bottom = bottom + 'px';
});
shell.addEventListener('pointerup', async () => {
  if (!drag) return;
  const d = drag; drag = null;
  d.el.classList.remove('dragging');
  const it = C.ITEMS.find(x => x.id === d.id), L = layout();
  const dx = (parseFloat(d.el.style.left) + it.w / 2 - L.cx) / L.K, b = parseFloat(d.el.style.bottom) + (it.spot === 'wall' ? 844 - H : 0);
  const own = S.items.find(i => i.id === d.id); if (own) own.pos = { dx: Math.round(dx), b: Math.round(b) };
  try { await api('/api/shop/move', { item: d.id, dx, b }); } catch (err) { toast(esc(err.message)); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && ui.menu) { ui.menu = false; render(); } });

export { sprite, petSprite, carSprite, GHOST_CAR, PET_PALS, C };
render().then(() => { window.__sugarlessReady = true; });
