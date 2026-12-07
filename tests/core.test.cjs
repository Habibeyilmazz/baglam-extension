const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../extension/core.js');
const sample = (overrides = {}) => ({ word: 'Resilient', translation: 'dirençli', sentence: 'We built a resilient system.', url: 'https://example.com/article', ...overrides });
test('case-insensitive words merge, separate contexts and meanings survive', () => {
  let result = C.saveEntry([], sample()).entries;
  result = C.saveEntry(result, sample({ word: 'resilient', sentence: 'She is resilient.', translation: 'dayanıklı' })).entries;
  assert.equal(result.length, 1); assert.equal(result[0].occurrences.length, 2);
  assert.deepEqual(result[0].occurrences.map(o => o.translation), ['dirençli', 'dayanıklı']);
});
test('repeat saves update the same occurrence and preserve original timestamp', () => {
  const before = C.saveEntry([], sample(), '2026-12-01T00:00:00Z').entries;
  const after = C.saveEntry(before, sample({ note: 'technical context' })).entries;
  assert.equal(after[0].occurrences.length, 1); assert.equal(after[0].occurrences[0].note, 'technical context');
  assert.equal(after[0].occurrences[0].capturedAt, '2026-12-01T00:00:00Z'); assert.equal(before[0].occurrences[0].note, '');
});
test('editing an occurrence replaces it without losing other contexts', () => {
  let a = C.saveEntry([], sample()).entries;
  a = C.saveEntry(a, sample({ sentence: 'Second context.' })).entries;
  const first = a[0].occurrences[0];
  const b = C.saveEntry(a, sample({ occurrenceId: first.id, sentence: 'Corrected context.', translation: 'esnek' })).entries;
  assert.equal(b[0].occurrences.length, 2); assert.equal(b[0].occurrences[0].sentence, 'Corrected context.');
});
test('import roundtrip and repeated import are lossless and idempotent', () => {
  const a = C.saveEntry([], sample({ mediaTime: 23, sentenceTranslation: 'Dirençli bir sistem kurduk.', note: 'note' })).entries;
  a[0].learned = true;
  const payload = { format: 'baglam', version: 1, entries: a };
  const result = C.mergeImport([], payload);
  assert.equal(result.count, 1); assert.equal(result.entries[0].learned, true);
  assert.deepEqual(result.entries[0].occurrences, a[0].occurrences);
  assert.equal(C.mergeImport(result.entries, payload).count, 0);
});
test('merge preserves local edits, combines additional contexts, rejects invalid files atomically', () => {
  const a = C.saveEntry([], sample({ note: 'local' })).entries;
  const b = C.saveEntry(a, sample({ sentence: 'New imported context.' })).entries;
  b[0].occurrences[0].note = 'remote';
  const merged = C.mergeImport(a, { format: 'baglam', version: 1, entries: b }).entries;
  assert.equal(merged[0].occurrences[0].note, 'local'); assert.equal(merged[0].occurrences.length, 2);
  assert.throws(() => C.mergeImport(a, { format: 'baglam', version: 1, entries: [...b, { word: 'bad', occurrences: [{ translation: '' }] }] }));
  assert.equal(a[0].occurrences.length, 1);
});
test('source URLs reject unsafe schemes; Markdown preserves content safely', () => {
  const a = C.saveEntry([], sample({ word: '<img>', sentence: '<script>alert(1)</script>', url: 'javascript:alert(1)', note: '[evil](javascript:alert(1))' })).entries;
  assert.equal(a[0].occurrences[0].url, '');
  const text = C.markdown(a); assert.ok(text.includes('\\<script\\>')); assert.ok(text.includes('\\[evil\\]'));
  assert.equal(C.safeURL('data:text/html,test'), ''); assert.equal(C.safeURL('https://example.com/'), 'https://example.com/');
});
test('sentence extraction uses the selected position, including repeated words and nested text', () => {
  const text = 'First resilient example. Another resilient example! Last sentence.';
  assert.equal(C.sentenceAt(text, text.indexOf('resilient', 20)), 'Another resilient example!');
  assert.equal(C.sentenceAt('Dr. Smith is resilient. He knows.', 15), 'Smith is resilient.');
});
test('invalid saves do not mutate the dictionary', () => {
  assert.throws(() => C.saveEntry([], sample({ word: '' })));
  assert.throws(() => C.saveEntry([], sample({ translation: '' })));
  assert.equal(C.normalize('  FIGURE   Out '), 'figure out');
});
