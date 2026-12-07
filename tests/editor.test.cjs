const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const Core = require('../extension/core.js');
const code = fs.readFileSync(require.resolve('../extension/ui.js'), 'utf8');
function editor(translate = async () => ({ ok: true, value: 'dayanıklı' })) {
  const fields = {}, calls = [];
  const node = () => ({ value: '', hidden: false, disabled: false, dataset: {}, setAttribute() {}, append() {}, focus() {}, addEventListener() {}, querySelector: () => node() });
  const form = node();
  Object.defineProperty(form, 'innerHTML', { set(html) {
    for (const match of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)) fields[match[1]] = { ...node(), hidden: /\shidden(?:\s|>)/.test(match[0]) };
  } });
  const shadow = { replaceChildren() {}, append() {}, getElementById: id => fields[id] };
  const context = vm.createContext({ BaglamCore: Core, document: { createElement: tag => tag === 'form' ? form : node() }, chrome: { runtime: { sendMessage: async message => { calls.push(message); return message.type === 'translate' ? translate() : { ok: true, value: {} }; } } } });
  vm.runInContext(code, context);
  context.BaglamUI.editor({ attachShadow: () => shadow }, {}, { popout: false });
  return { fields, calls, submit: () => form.onsubmit({ preventDefault() {} }) };
}
test('save remains visible on an empty editor and saves a newly translated word with one click', async () => {
  const ui = editor();
  assert.equal(ui.fields['save-row'].hidden, false);
  ui.fields.word.value = 'resilient';
  await ui.submit();
  assert.deepEqual(ui.calls.map(c => c.type), ['translate', 'save']);
  assert.equal(ui.calls[1].entry.translation, 'dayanıklı');
  assert.equal(ui.fields.save.textContent, 'Kaydedildi ✓');
  assert.equal(ui.fields['save-row'].hidden, false);
});
test('failed translation does not save an empty entry and save stays available', async () => {
  const ui = editor(async () => ({ ok: false, error: 'Çeviri alınamadı.' }));
  ui.fields.word.value = 'resilient';
  await ui.submit();
  assert.deepEqual(ui.calls.map(c => c.type), ['translate']);
  assert.equal(ui.fields.status.textContent, 'Çeviri alınamadı.');
  assert.equal(ui.fields.save.disabled, false);
  assert.equal(ui.fields['save-row'].hidden, false);
});
test('manual translation saves directly without an external translation request', async () => {
  const ui = editor();
  ui.fields.word.value = 'resilient'; ui.fields.translation.value = 'dayanıklı';
  await ui.submit();
  assert.deepEqual(ui.calls.map(c => c.type), ['save']);
});
