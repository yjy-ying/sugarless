// Short summaries written in our own words from the sources cited in the proposal; not copied articles.
// Have a dietitian review this list before a public launch.
export const knowledge = [
  { id: 'N1', title: '每天添加糖的建議上限', publisher: '世界衛生組織（WHO, 2015）', tags: ['額度', '目標', '上限', '25', '50', '克', '每天', '添加糖', '游離糖'], url: 'https://www.ncbi.nlm.nih.gov/books/NBK285538/', text: 'WHO 強烈建議成人與兒童把游離糖控制在每日總熱量 10% 以下，若能降到 5% 以下（約 25 克）會有更多好處。游離糖包含添加在飲料與食物裡的糖，以及蜂蜜、糖漿和果汁裡的糖。' },
  { id: 'N2', title: '台灣的添加糖建議', publisher: '衛生福利部國民健康署（2018）', tags: ['國健署', '台灣', '添加糖', '10%', '50', '額度'], url: 'https://mohw.gov.tw/cp-16-42064-1.html', text: '國民飲食指標建議每日添加糖攝取不宜超過總熱量的 10%。以一天 2000 大卡計算，大約是 50 克糖。' },
  { id: 'N3', title: '手搖飲甜度與糖量標示', publisher: '食藥署現調飲料標示問答集（2022）', tags: ['手搖飲', '甜度', '全糖', '半糖', '微糖', '標示', '配料', '珍珠'], url: 'https://khd.kcg.gov.tw/upload/news/4_%E7%8F%BE%E8%AA%BF%E9%A3%B2%E6%96%99%E6%A8%99%E7%A4%BA%E8%A6%8F%E5%AE%9A%E5%95%8F%E7%AD%94%E9%9B%86(111.06.07%E4%BF%AE%E8%A8%82).pdf', text: '連鎖手搖飲店需標示不同甜度的總糖量與熱量。標示的糖量包含配料在內，所以珍珠、芋圓這類配料的糖也要算進去；選擇較低甜度可以明顯減少糖量。' },
  { id: 'N4', title: '手搖飲的含糖量', publisher: '桃園市政府衛生局', tags: ['手搖飲', '含糖', '方糖', '大杯', '全糖', '珍珠奶茶'], url: 'https://healthlife.tycg.gov.tw/cp.aspx?n=351', text: '一杯全糖大杯手搖飲的糖量，常常就接近或超過一天的建議上限。改成較低甜度、改中杯，或少加含糖配料，都是減少糖量的方法。' },
  { id: 'N5', title: '含糖飲料與代謝風險', publisher: 'Malik 等 · Diabetes Care（2010）', tags: ['風險', '糖尿病', '代謝', '健康', '為什麼', '含糖飲料'], url: 'https://pubmed.ncbi.nlm.nih.gov/20693348/', text: '這篇統合分析發現，每天喝 1 到 2 份含糖飲料的人，比幾乎不喝的人有較高的第二型糖尿病與代謝症候群風險。這是群體研究的關聯，不代表某個人一定會生病。' },
  { id: 'N6', title: '減糖後口味會慢慢適應', publisher: 'Wise 等 · AJCN（2016）', tags: ['口味', '適應', '習慣', '太甜', '不甜', '好喝', '甜度降'], url: 'https://pubmed.ncbi.nlm.nih.gov/26607941/', text: '研究中減少攝取簡單糖的參與者，幾個月後覺得同樣的甜味變得更甜，但喜歡程度沒有下降。也就是說，降低甜度一段時間後，口味通常會跟著調整。' },
  { id: 'N7', title: '包裝食品的糖量怎麼看', publisher: '食藥署 · 食品營養成分資料庫', tags: ['包裝', '超商', '營養標示', '每份', '份數', '瓶裝'], url: 'https://www.fda.gov.tw/TC/siteList.aspx', text: '包裝食品的營養標示會寫「每一份」的糖量和「本包裝含幾份」。整瓶或整包吃完時，要把每份的糖量乘以份數。' },
].map(item => ({ ...item, reviewedAt: '2026-11-28' }));

function bigrams(value) {
  const s = value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return new Set(Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2)));
}
export function retrieve(query, limit = 3) {
  const input = query.toLowerCase(), q = bigrams(query);
  return knowledge.map(item => {
    const t = bigrams(item.title + item.text);
    return { ...item, score: item.tags.reduce((n, tag) => n + (input.includes(tag.toLowerCase()) ? 6 : 0), 0) + [...q].filter(s => t.has(s)).length * 0.3 };
  }).filter(s => s.score >= 1).sort((a, b) => b.score - a.score).slice(0, limit);
}
