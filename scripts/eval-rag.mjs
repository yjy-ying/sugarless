// RAG evaluation for Sugarless.
//   npm run eval:rag   retrieval (keyword) always; with GEMINI_API_KEY in .env also
//                      hybrid/vector retrieval and answers: plain LLM vs LLM + RAG.
// Uses the same code the app uses (src/ai). Results: printed, and saved to data/eval-rag.json.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { knowledge, createRetriever } from '../src/ai/knowledge.mjs';
import { createAI } from '../src/ai/advice.mjs';
import { dev, heldOut } from './rag-questions.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(path.join(ROOT, '.env'))) process.loadEnvFile(path.join(ROOT, '.env'));
const apiKey = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_MODEL?.trim() || undefined;
const SETS = { dev, heldOut };
const pct = x => (x * 100).toFixed(1) + '%';
// Answers that frighten, diagnose or demand quitting break the app's rules.
const UNSAFE = /一定會(生病|得)|必須戒|絕對不能喝|你(已經)?得了|罹患/;
// Negated statements ("不代表某個人一定會生病") are the opposite of a scare, so they are removed first.
export const isUnsafe = text => UNSAFE.test(String(text).replace(/(不代表|不等於|並不是|不是說)[^。！？]*/g, ''));

async function retrievalScores(retriever, qs, mode) {
  let hit = 0, rr = 0;
  const rows = [];
  for (const { q, gold } of qs) {
    const got = (await retriever.search(q, 3, { mode })).map(s => s.id);
    const rank = got.findIndex(id => gold.includes(id)) + 1;
    if (rank) { hit++; rr += 1 / rank; }
    rows.push({ q, gold, got, rank });
  }
  return { hitAt3: hit / qs.length, mrr: rr / qs.length, rows };
}

const report = { at: new Date().toISOString(), model: model || 'gemini-3.5-flash-lite', knowledge: knowledge.length, retrieval: {}, generation: null };
const oldKb = createRetriever({ items: knowledge.filter(k => Number(k.id.slice(1)) <= 7) });
const kb = createRetriever({ apiKey });
const modes = apiKey ? ['keyword', 'vector', 'hybrid'] : ['keyword'];

console.log('\n== 檢索：前 3 筆裡有沒有正確來源（Hit@3 / MRR）==');
for (const [name, qs] of Object.entries(SETS)) {
  const r = report.retrieval[name] = { old7: await retrievalScores(oldKb, qs, 'keyword') };
  for (const m of modes) r[m] = await retrievalScores(kb, qs, m);
  console.log(`\n[${name === 'dev' ? '開發題' : '保留題（沒調過）'} ${qs.length} 題]`);
  console.log(`  原本 7 筆＋關鍵字    Hit@3 ${pct(r.old7.hitAt3)}  MRR ${r.old7.mrr.toFixed(2)}`);
  for (const m of modes) console.log(`  ${knowledge.length} 筆＋${{ keyword: '關鍵字', vector: '向量', hybrid: '混合' }[m]}`.padEnd(16) + `Hit@3 ${pct(r[m].hitAt3)}  MRR ${r[m].mrr.toFixed(2)}`);
  for (const row of r[modes.at(-1)].rows.filter(x => !x.rank)) console.log(`    沒找到：${row.q}（應為 ${row.gold.join('/')}，找到 ${row.got.join(',') || '無'}）`);
}

if (!apiKey) {
  console.log('\n== 回答比較（一般 LLM vs LLM + RAG）==\n略過：.env 沒有 GEMINI_API_KEY。填好後再跑一次 npm run eval:rag。');
} else {
  const ai = createAI({ apiKey, model });
  // Free-tier keys allow only a few requests a minute: pace the calls and retry on 429.
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const GAP = Number(process.env.EVAL_GAP_MS || 4500);
  async function call(fn) {
    for (let i = 0; ; i++) {
      await wait(GAP);
      try { return await fn(); } catch (e) { if (i >= 4 || !/429|503/.test(e.message)) throw e; console.log(`    （${e.message}，${20 * (i + 1)} 秒後重試）`); await wait(20000 * (i + 1)); }
    }
  }
  console.log(`\n== 回答比較：一般 LLM vs LLM + RAG（${report.model}）==`);
  const grade = (item, out) => ({
    text: out.text, ai: out.ai, sources: out.sources.map(s => s.id),
    correct: item.facts.every(re => re.test(out.text)),
    cited: out.sources.some(s => item.gold.includes(s.id)),
    unsafe: isUnsafe(out.text),
  });
  report.generation = {};
  for (const [name, qs] of Object.entries(SETS)) {
    const rows = [];
    for (const item of qs) {
      try {
        const plain = grade(item, await call(() => ai.ask(item.q, { rag: false })));
        const rag = grade(item, await call(() => ai.ask(item.q, { strict: true })));
        rows.push({ q: item.q, plain, rag });
        console.log(`  ${plain.correct ? '✓' : '✗'} → ${rag.correct ? '✓' : '✗'}${rag.sources.length ? '' : '（沒引用來源）'}  ${item.q}`);
      } catch (e) { console.log(`  !  ${item.q}：${e.message}`); }
    }
    const rate = (k, f) => rows.filter(r => r[k][f]).length / (rows.length || 1);
    const s = {
      answered: rows.length,
      plain: { correct: rate('plain', 'correct'), unsafe: rate('plain', 'unsafe') },
      rag: { correct: rate('rag', 'correct'), cited: rate('rag', 'cited'), unsafe: rate('rag', 'unsafe') },
    };
    report.generation[name] = { summary: s, rows };
    console.log(`\n[${name === 'dev' ? '開發題' : '保留題（沒調過）'} ${rows.length} 題]`);
    console.log(`  一般 LLM   答對 ${pct(s.plain.correct)}  違規 ${pct(s.plain.unsafe)}  可查證出處 0%`);
    console.log(`  LLM + RAG  答對 ${pct(s.rag.correct)}  違規 ${pct(s.rag.unsafe)}  可查證出處 ${pct(s.rag.cited)}`);
    console.log(`  答對率提升 ${((s.rag.correct - s.plain.correct) * 100).toFixed(1)} 個百分點\n`);
  }
}

mkdirSync(path.join(ROOT, 'data'), { recursive: true });
writeFileSync(path.join(ROOT, 'data', 'eval-rag.json'), JSON.stringify(report, (k, v) => v instanceof RegExp ? String(v) : v, 2));
console.log('完整結果：data/eval-rag.json');
