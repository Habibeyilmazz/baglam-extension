const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../extension/core.js');
const { harness } = require('./harness.cjs');
const fixture = { responseStatus: 200, responseData: { translatedText: 'Foreshadowing', match: .97 }, matches: [
  { segment: 'Foreshadowing', translation: 'Foreshadowing', source: 'en-US', target: 'tr-TR', match: .97, quality: 0 },
  { segment: 'foreshadowing', translation: 'önsezi', source: 'en-GB', target: 'tr-TR', match: .85, quality: 70 },
  { segment: 'It was an ominous foreshadowing of days to come.', translation: 'Gelecek günlerin uğursuz bir habercisiydi.', source: 'en-GB', target: 'tr-TR', match: .3, quality: 74 }
] };
test('reported foreshadowing regression: reject unchanged top result, use exact Turkish alternative', () => {
  assert.equal(C.selectTranslation('foreshadowing', fixture), 'önsezi');
  assert.equal(C.usableTranslation('foreshadowing', 'Foreshadowing'), false);
  assert.equal(C.usableTranslation('Foreshadowing', ' foreshadowing. '), false);
});
test('a fuzzy sentence or wrong language is never a word translation', () => {
  assert.equal(C.selectTranslation('foreshadowing', { ...fixture, matches: [fixture.matches[0], fixture.matches[2]] }), '');
  assert.equal(C.selectTranslation('foreshadowing', { ...fixture, matches: [{ ...fixture.matches[1], target: 'de-DE' }] }), '');
});
test('HTML entities are decoded before unchanged checks and display', () => {
  assert.equal(C.usableTranslation('word', '&#119;ord'), false);
  assert.equal(C.decode('&#246;nsezi &amp; ima'), 'önsezi & ima');
});
test('legacy broken cache is ignored and real alternatives repair lookup', async () => {
  let calls = 0; const h = harness(async () => { calls++; return { ok: true, json: async () => fixture }; });
  h.data['translation:foreshadowing'] = { value: 'Foreshadowing', at: Date.now() };
  h.data['translation:v2:foreshadowing'] = { value: 'Foreshadowing', at: Date.now() };
  const result = await h.request({ type: 'translate', text: 'foreshadowing' });
  assert.equal(result.value, 'önsezi'); assert.equal(calls, 1);
});
test('clicking translate explicitly bypasses valid cache', async () => {
  let calls = 0; const h = harness(async () => { calls++; return { ok: true, json: async () => fixture }; });
  await h.request({ type: 'translate', text: 'foreshadowing' });
  await h.request({ type: 'translate', text: 'foreshadowing' });
  assert.equal(calls, 1);
  await h.request({ type: 'translate', text: 'foreshadowing', force: true });
  assert.equal(calls, 2);
});
test('untranslated response is an error and never cached as successful', async () => {
  const h = harness(async () => ({ ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'Foreshadowing' } }) }));
  const result = await h.request({ type: 'translate', text: 'foreshadowing' });
  assert.equal(result.ok, false); assert.match(result.error, /Türkçe karşılık bulunamadı/);
  assert.equal(Object.keys(h.data).length, 0);
});
