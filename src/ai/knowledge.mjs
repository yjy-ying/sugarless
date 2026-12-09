// Short summaries written in our own words from the sources cited in the proposal; not copied articles.
// Have a dietitian review this list before a public launch.
export const knowledge = [
  { id: 'N1', title: '每天添加糖的建議上限', publisher: '世界衛生組織（WHO, 2015）', tags: ['額度', '目標', '上限', '25', '50', '克', '每天', '一天', '最多', '多少糖', '添加糖', '游離糖', '果汁'], url: 'https://www.ncbi.nlm.nih.gov/books/NBK285538/', text: 'WHO 強烈建議成人與兒童把游離糖控制在每日總熱量 10% 以下，若能降到 5% 以下（約 25 克）會有更多好處。游離糖包含添加在飲料與食物裡的糖，以及蜂蜜、糖漿和果汁裡的糖。' },
  { id: 'N2', title: '台灣的添加糖建議', publisher: '衛生福利部國民健康署（2018）', tags: ['國健署', '台灣', '添加糖', '10%', '50', '額度'], url: 'https://mohw.gov.tw/cp-16-42064-1.html', text: '國民飲食指標建議每日添加糖攝取不宜超過總熱量的 10%。以一天 2000 大卡計算，大約是 50 克糖。' },
  { id: 'N3', title: '手搖飲甜度與糖量標示', publisher: '食藥署現調飲料標示問答集（2022）', tags: ['手搖飲', '甜度', '全糖', '半糖', '微糖', '標示', '配料', '珍珠'], url: 'https://khd.kcg.gov.tw/upload/news/4_%E7%8F%BE%E8%AA%BF%E9%A3%B2%E6%96%99%E6%A8%99%E7%A4%BA%E8%A6%8F%E5%AE%9A%E5%95%8F%E7%AD%94%E9%9B%86(111.06.07%E4%BF%AE%E8%A8%82).pdf', text: '連鎖手搖飲店需標示不同甜度的總糖量與熱量。標示的糖量包含配料在內，所以珍珠、芋圓這類配料的糖也要算進去；選擇較低甜度可以明顯減少糖量。' },
  { id: 'N4', title: '手搖飲的含糖量', publisher: '桃園市政府衛生局', tags: ['手搖飲', '含糖', '方糖', '大杯', '全糖', '珍珠奶茶'], url: 'https://healthlife.tycg.gov.tw/cp.aspx?n=351', text: '一杯全糖大杯手搖飲的糖量，常常就接近或超過一天的建議上限。改成較低甜度、改中杯，或少加含糖配料，都是減少糖量的方法。' },
  { id: 'N5', title: '含糖飲料與代謝風險', publisher: 'Malik 等 · Diabetes Care（2010）', tags: ['風險', '糖尿病', '代謝', '健康', '為什麼', '含糖飲料'], url: 'https://pubmed.ncbi.nlm.nih.gov/20693348/', text: '這篇統合分析發現，每天喝 1 到 2 份含糖飲料的人，比幾乎不喝的人有較高的第二型糖尿病與代謝症候群風險。這是群體研究的關聯，不代表某個人一定會生病。' },
  { id: 'N6', title: '減糖後口味會慢慢適應', publisher: 'Wise 等 · AJCN（2016）', tags: ['口味', '適應', '太甜', '不甜', '好喝', '難喝', '降甜度', '甜度降'], url: 'https://pubmed.ncbi.nlm.nih.gov/26607941/', text: '研究中減少攝取簡單糖的參與者，幾個月後覺得同樣的甜味變得更甜，但喜歡程度沒有下降。也就是說，降低甜度一段時間後，口味通常會跟著調整。' },
  { id: 'N7', title: '包裝食品的糖量怎麼看', publisher: '食藥署 · 食品營養成分資料庫', tags: ['包裝', '超商', '營養標示', '每份', '份數', '瓶裝'], url: 'https://www.fda.gov.tw/TC/siteList.aspx', text: '包裝食品的營養標示會寫「每一份」的糖量和「本包裝含幾份」。整瓶或整包吃完時，要把每份的糖量乘以份數。' },
  // Added 2026-12-09: more topics users actually ask about (weight, teeth, sweeteners, water, habits, logging).
  { id: 'N8', title: '台灣人多常喝含糖飲料', publisher: '衛生福利部國民健康署（2017）', tags: ['台灣', '國人', '大家', '多常', '每週', '調查', '烏龍', '700'], url: 'https://www.mohw.gov.tw/cp-16-37231-1.html', reviewedAt: '2026-12-09', text: '國民營養健康狀況變遷調查（102-105 年）顯示，19 到 44 歲成人有 83.6% 每週至少喝一次含糖飲料，有喝的人平均每週將近 7 次。國健署舉例，一杯大杯全糖烏龍茶（約 700 毫升）外加糖約 57.4 克，一杯就超過一天的上限。' },
  { id: 'N9', title: '含糖飲料與體重增加', publisher: 'Malik 等 · AJCN（2013）', tags: ['體重', '變胖', '胖', '減重', '肥胖', '瘦'], url: 'https://pubmed.ncbi.nlm.nih.gov/23966427/', reviewedAt: '2026-12-09', text: '這篇系統性回顧與統合分析整理了世代研究和隨機試驗：成人多喝含糖飲料與體重增加有關；兒童的試驗中，減少含糖飲料可以減緩 BMI 上升。每份的影響不大，但會隨天數累積。' },
  { id: 'N10', title: '糖和蛀牙', publisher: 'Moynihan & Kelly · J Dent Res（2014）', tags: ['蛀牙', '牙齒', '牙', '口腔'], url: 'https://pubmed.ncbi.nlm.nih.gov/24323509/', reviewedAt: '2026-12-09', text: '這篇為 WHO 指引所做的系統性回顧發現，游離糖低於每日熱量 10% 時蛀牙較少（中等品質證據）；降到 5% 以下可能更好，但證據較弱。這也是 WHO 糖量建議的主要依據之一。' },
  { id: 'N11', title: '代糖不是減重的捷徑', publisher: '世界衛生組織（WHO, 2023）', tags: ['代糖', '零卡', '無糖可樂', '甜味劑', '人工甜味', '阿斯巴甜', '甜菊', '減重', '控制體重'], url: 'https://www.who.int/publications/i/item/9789240073616', reviewedAt: '2026-12-09', text: 'WHO 2023 年的指引有條件地建議，不要為了控制體重或降低慢性病風險而使用非糖甜味劑，因為長期來看沒有減少體脂的好處。比較好的方向是慢慢降低對甜味的依賴，例如改喝無糖茶或水。這份指引不適用於已有糖尿病的人。' },
  { id: 'N12', title: '用水或無糖茶取代含糖飲料', publisher: 'Zheng 等 · J Acad Nutr Diet（2015）', tags: ['水', '喝水', '無糖', '取代', '替代', '茶', '換成'], url: 'https://pubmed.ncbi.nlm.nih.gov/25746935/', reviewedAt: '2026-12-09', text: '回顧研究顯示，把含糖飲料換成水或低熱量飲料，與較少的總熱量攝取和較小的體重增加有關，但研究數量不多、效果不大。把其中一杯換成無糖茶或水，是簡單又有證據支持的第一步。' },
  { id: 'N13', title: '新習慣要多久才會變自然', publisher: 'Lally 等 · Eur J Soc Psychol（2010）', tags: ['習慣', '多久', '堅持', '幾天', '自然', '66', '放棄', '連續', '漏', '前功盡棄', '中斷'], url: 'https://doi.org/10.1002/ejsp.674', reviewedAt: '2026-12-09', text: '研究中，參與者每天重複一個新的健康行為，平均約 66 天後變得自動，但個人差異很大（18 到 254 天）。偶爾漏掉一天不會讓進度歸零，簡單的行為也比複雜的行為更快變成習慣。' },
  { id: 'N14', title: '記錄本身就有幫助', publisher: 'Burke 等 · J Am Diet Assoc（2011）', tags: ['記錄', '紀錄', '記帳', '有用', '為什麼要記', '自我監測', '追蹤'], url: 'https://pubmed.ncbi.nlm.nih.gov/21185970/', reviewedAt: '2026-12-09', text: '這篇系統性回顧發現，持續記錄飲食的人，在減重計畫中通常有比較好的成果，關聯相當一致，但研究方法上仍有限制。記錄讓人看見自己的習慣，是改變的起點。' },
  { id: 'N15', title: '在需要的當下給提醒', publisher: 'Nahum-Shani 等 · Ann Behav Med（2018）', tags: ['提醒', '通知', '當下', '時機', 'JITAI'], url: 'https://pubmed.ncbi.nlm.nih.gov/27663578/', reviewedAt: '2026-12-09', text: '即時適應性介入（JITAI）的設計原則是：依照使用者當下的狀態和情境，在對的時間給對的支持，避免太早、太晚或太頻繁的打擾。Sugarless 在記錄當下給一句提醒，並讓使用者可以關掉，就是依照這個原則。' },
  { id: 'N16', title: '遊戲化能幫忙，但效果會變小', publisher: 'Mazeas 等 · JMIR（2022）', tags: ['遊戲', '遊戲化', '金幣', '獎勵', '動力', '比賽'], url: 'https://www.jmir.org/2022/1/e26779', reviewedAt: '2026-12-09', text: '這篇統合分析（16 篇研究、2407 人）發現，遊戲化介入對增加身體活動有小到中等的效果（Hedges g = 0.42），但追蹤期效果變小（g = 0.15）。所以遊戲化適合用來起步，長期還要靠習慣本身。' },
].map(item => ({ ...item, reviewedAt: item.reviewedAt || '2026-11-28' }));

function bigrams(value) {
  const s = value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return new Set(Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2)));
}
export function retrieve(query, limit = 3, items = knowledge) {
  const input = query.toLowerCase(), q = bigrams(query);
  return items.map(item => {
    const t = bigrams(item.title + item.text);
    return { ...item, score: item.tags.reduce((n, tag) => n + (input.includes(tag.toLowerCase()) ? 6 : 0), 0) + [...q].filter(s => t.has(s)).length * 0.3 };
  }).filter(s => s.score >= 1).sort((a, b) => b.score - a.score).slice(0, limit);
}

// Why each logging tip is true, with the source it comes from (shown under the pet's tip).
export const tipReasons = {
  over_budget: { ref: 'N1', why: 'WHO 建議游離糖低於每日熱量 10%，你的額度就是照這個算的。' },
  topping_pearl: { ref: 'N3', why: '店家標示的糖量包含配料，珍珠、芋圓的糖也要算進去。' },
  full_sugar: { ref: 'N6', why: '研究發現減糖幾個月後，同樣的甜味會覺得更甜，喜歡程度不變。' },
  fixed_base: { ref: 'N4', why: '改中杯或少加含糖配料，都是減少糖量的方法。' },
  size_down: { ref: 'N4', why: '改中杯或少加含糖配料，都是減少糖量的方法。' },
  servings: { ref: 'N7', why: '營養標示寫的是「每一份」，整包吃完要乘以份數。' },
};
export function reasonFor(tipId) {
  const r = tipReasons[tipId] || (String(tipId).startsWith('topping_') ? tipReasons.topping_pearl : null);
  const k = r && knowledge.find(s => s.id === r.ref);
  return k ? { why: r.why, source: { id: k.id, title: k.title, publisher: k.publisher, url: k.url } } : null;
}

// Hybrid retrieval: keyword/bigram ranking fused with Gemini embeddings when a key is set.
// Falls back to keywords alone if there is no key or the embedding call fails.
const EMBED_MODEL = 'gemini-embedding-001';
const cosine = (a, b) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return d / Math.sqrt(x * y || 1); };
export function createRetriever({ apiKey, fetchImpl = fetch, items = knowledge } = {}) {
  let docVecs = null, failed = false;
  const url = m => `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:${m}`;
  const post = async (m, body) => {
    const res = await fetchImpl(url(m), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`embedding HTTP ${res.status}`);
    return res.json();
  };
  async function vectors() {
    if (docVecs) return docVecs;
    const out = await post('batchEmbedContents', { requests: items.map(k => ({ model: `models/${EMBED_MODEL}`, taskType: 'RETRIEVAL_DOCUMENT', title: k.title, content: { parts: [{ text: k.text }] } })) });
    return (docVecs = out.embeddings.map(e => e.values));
  }
  const queryCache = new Map();
  async function queryVec(query) {
    if (!queryCache.has(query)) {
      const out = await post('embedContent', { model: `models/${EMBED_MODEL}`, taskType: 'RETRIEVAL_QUERY', content: { parts: [{ text: query }] } });
      if (queryCache.size > 500) queryCache.clear();
      queryCache.set(query, out.embedding.values);
    }
    return queryCache.get(query);
  }
  async function vectorRank(query) {
    const [docs, values] = await Promise.all([vectors(), queryVec(query)]);
    const q = { embedding: { values } };
    return items.map((k, i) => ({ id: k.id, sim: cosine(q.embedding.values, docs[i]) })).sort((a, b) => b.sim - a.sim);
  }
  return {
    get mode() { return apiKey?.trim() && !failed ? 'hybrid' : 'keyword'; },
    async search(query, limit = 3, { mode } = {}) {
      const kw = retrieve(query, items.length, items);
      const useVec = (mode || this.mode) !== 'keyword' && apiKey?.trim() && !failed;
      if (!useVec) return kw.slice(0, limit);
      let vec;
      try { vec = await vectorRank(query); } catch (e) { if (!docVecs && !/429|503/.test(e.message)) failed = true; return kw.slice(0, limit); } // busy: retry next time
      if (mode === 'vector') return vec.filter(v => v.sim >= 0.55).slice(0, limit).map(v => ({ ...items.find(k => k.id === v.id), score: v.sim }));
      // Reciprocal rank fusion; vector hits need a minimum similarity so off-topic questions retrieve nothing.
      const score = new Map();
      kw.forEach((k, i) => score.set(k.id, (score.get(k.id) || 0) + 1 / (60 + i)));
      vec.filter(v => v.sim >= 0.55).forEach((v, i) => score.set(v.id, (score.get(v.id) || 0) + 1 / (60 + i)));
      return [...score].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id, s]) => ({ ...items.find(k => k.id === id), score: s }));
    },
  };
}
