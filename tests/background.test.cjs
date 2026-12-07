const { test } = require('node:test');
const assert = require('node:assert/strict');
const { harness } = require('./harness.cjs');
test('simultaneous saves do not lose words or contexts', async () => {
  const h = harness();
  const results = await Promise.all(Array.from({ length: 30 }, (_, i) => h.request({ type: 'save', entry: { word: `word${i % 3}`, translation: 'kelime', sentence: `Context ${i}` } })));
  assert.ok(results.every(r => r.ok)); assert.equal(h.data.entries.length, 3);
  assert.equal(h.data.entries.reduce((n, e) => n + e.occurrences.length, 0), 30);
});
test('translation only sends requested text, caches response, handles offline toggle', async () => {
  const urls = [];
  const h = harness(async (url, options) => { urls.push(url); assert.equal(options.credentials, 'omit'); return { ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'dayanıklı' } }) }; });
  assert.equal((await h.request({ type: 'translate', text: 'resilient' })).value, 'dayanıklı');
  await h.request({ type: 'translate', text: 'resilient' }); assert.equal(urls.length, 1);
  assert.equal(new URL(urls[0]).searchParams.get('q'), 'resilient');
  assert.equal(new URL(urls[0]).searchParams.get('langpair'), 'en|tr');
  h.data.onlineTranslation = false;
  assert.equal((await h.request({ type: 'translate', text: 'another' })).ok, false);
  assert.equal(urls.length, 1);
});
test('HTTP 200 quota error is never saved as translation', async () => {
  const h = harness(async () => ({ ok: true, json: async () => ({ responseStatus: 429, quotaFinished: true, responseData: { translatedText: 'MYMEMORY WARNING' } }) }));
  const result = await h.request({ type: 'translate', text: 'resilient' }); assert.equal(result.ok, false); assert.match(result.error, /kotası/);
  assert.equal(Object.keys(h.data).length, 0);
});
test('UTF-8 byte limit, network and provider errors have usable fallbacks', async () => {
  let calls = 0;
  const h = harness(async () => { calls++; throw new TypeError('Network error'); });
  const long = await h.request({ type: 'translate', text: 'ğ'.repeat(251) });
  assert.equal(long.ok, false); assert.equal(calls, 0);
  const offline = await h.request({ type: 'translate', text: 'word' }); assert.equal(offline.ok, false); assert.match(offline.error, /kendin/);
});
test('deletion can be undone and imported data persists through the same message API', async () => {
  const h = harness();
  await h.request({ type: 'save', entry: { word: 'context', translation: 'bağlam', sentence: 'In context.' } });
  const original = structuredClone(h.data.entries[0]);
  await h.request({ type: 'learned', id: original.id, value: true });
  const deleted = (await h.request({ type: 'delete', id: original.id })).value;
  assert.equal(h.data.entries.length, 0);
  assert.equal((await h.request({ type: 'restore', entry: deleted })).ok, true);
  assert.equal(h.data.entries[0].learned, true);
  assert.equal((await h.request({ type: 'import', payload: { format: 'baglam', version: 1, entries: [deleted] } })).value, 0);
});
test('messages from other extensions are ignored', async () => {
  const h = harness(); assert.equal(await h.request({ type: 'list' }, { id: 'other' }), undefined);
});
