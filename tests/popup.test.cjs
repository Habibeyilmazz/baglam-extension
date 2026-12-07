const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const code = fs.readFileSync(require.resolve('../extension/popup.js'), 'utf8');
async function run({ url = 'https://example.com/paper.pdf', execute = async () => { throw Error('Cannot access PDF viewer'); }, search = '' } = {}) {
  const record = {}, data = {};
  const chrome = { runtime: {}, tabs: { query: async () => [{ id: 7, url, title: 'An academic paper' }] }, storage: { local: { get: async key => ({ [key]: data[key] }), set: async value => Object.assign(data, value), remove: async key => delete data[key] } }, scripting: { executeScript: execute } };
  const context = vm.createContext({ chrome, URLSearchParams, location: { search }, document: { getElementById: () => ({}) }, window: {}, BaglamUI: { editor(node, draft, options) { record.draft = draft; record.options = options; return { applyCapture(value) { record.capture = value; } }; } } });
  await vm.runInContext(code, context); await new Promise(resolve => setImmediate(resolve)); return record;
}
test('blocked PDF injection leaves manual lookup available with source URL', async () => {
  const result = await run();
  assert.equal(result.draft.url, 'https://example.com/paper.pdf'); assert.equal(result.draft.title, 'An academic paper');
  assert.equal(typeof result.options.onDraft, 'function');
});
test('editor appears while page capture is still pending', async () => {
  const result = await run({ execute: () => new Promise(() => {}) });
  assert.ok(result.options); assert.equal(result.draft.title, 'An academic paper');
});
test('standalone lookup is available without reading any page', async () => {
  const result = await run({ search: '?window=1' });
  assert.equal(result.options.popout, false); assert.equal(Object.keys(result.draft).length, 0);
});
