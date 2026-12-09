import test from 'node:test';
import assert from 'node:assert/strict';
import { createAI } from '../src/ai/advice.mjs';
import { createRetriever, reasonFor, knowledge } from '../src/ai/knowledge.mjs';
import { dev } from '../scripts/rag-questions.mjs';

test('keyword retrieval finds a correct source for every dev question', async () => {
  const r = createRetriever();
  for (const { q, gold } of dev) {
    const got = (await r.search(q, 3)).map(s => s.id);
    assert.ok(got.some(id => gold.includes(id)), `${q} → ${got.join(',')}`);
  }
});

test('ask without a key answers from the top source, or says it does not know', async () => {
  const ai = createAI({});
  const a = await ai.ask('改喝零卡可樂可以減重嗎？');
  assert.equal(a.ai, false);
  assert.equal(a.sources[0].id, 'N11');
  assert.match(a.text, /WHO/);
  const none = await ai.ask('明天台北會下雨嗎？');
  assert.deepEqual(none.sources, []);
});

test('ask with a model keeps only answers that cite a retrieved source', async () => {
  const reply = (text, sourceIds) => async url => {
    if (String(url).includes('embed')) return { ok: false, status: 500, json: async () => ({}) }; // no vectors: keyword only
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify({ text, sourceIds }) }] } }] }) };
  };
  const good = await createAI({ apiKey: 'test', fetchImpl: reply('WHO 不建議用代糖減重。', ['N11']) }).ask('代糖可以減重嗎？');
  assert.equal(good.ai, true);
  assert.deepEqual(good.sources.map(s => s.id), ['N11']);
  // A made-up source id is rejected and the built-in answer is used instead.
  const bad = await createAI({ apiKey: 'test', fetchImpl: reply('隨便說的。', ['N99']) }).ask('代糖可以減重嗎？');
  assert.equal(bad.ai, false);
  assert.equal(bad.sources[0].id, 'N11');
});

test('hybrid retrieval fuses keyword and vector ranks, and falls back when embeddings fail', async () => {
  const vec = id => knowledge.map(k => (k.id === id ? 1 : 0.01));
  const fetchImpl = async (url, opts) => {
    const body = JSON.parse(opts.body);
    if (String(url).includes('batchEmbedContents')) return { ok: true, json: async () => ({ embeddings: body.requests.map((_, i) => ({ values: knowledge.map((__, j) => (i === j ? 1 : 0.01)) })) }) };
    return { ok: true, json: async () => ({ embedding: { values: vec('N12') } }) };
  };
  const r = createRetriever({ apiKey: 'test', fetchImpl });
  assert.equal(r.mode, 'hybrid');
  assert.equal((await r.search('完全不相干的字', 3, { mode: 'vector' }))[0].id, 'N12');
  assert.ok((await r.search('把手搖飲換成喝水', 3)).some(s => s.id === 'N12'));
  const broken = createRetriever({ apiKey: 'test', fetchImpl: async () => ({ ok: false, status: 403 }) });
  assert.ok((await broken.search('零卡可樂', 3)).some(s => s.id === 'N11'));
  assert.equal(broken.mode, 'keyword');
});

test('weekly review and tip reasons cite real sources', async () => {
  const ai = createAI({});
  const r = await ai.review({ goal: 50, logged: 4, metDays: 3, thisTotal: 120, lastTotal: 160, ownCups: 1, top: ['半糖奶茶'] });
  assert.match(r.text, /40 克/);
  assert.ok(knowledge.some(k => k.id === r.sources[0].id));
  const empty = await ai.review({ goal: 50, logged: 0, metDays: 0, thisTotal: 0, lastTotal: null, ownCups: 0, top: [] });
  assert.equal(empty.sources[0].id, 'N14');
  for (const id of ['over_budget', 'topping_pearl', 'topping_boba', 'full_sugar', 'fixed_base', 'size_down', 'servings']) assert.ok(reasonFor(id)?.source.url, id);
  assert.equal(reasonFor('nope'), null);
});
