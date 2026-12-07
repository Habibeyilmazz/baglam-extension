const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const C = require('../extension/core.js');
const script = fs.readFileSync(require.resolve('../extension/capture.js'), 'utf8');
function capture(url, media) {
  const context = vm.createContext({ BaglamCore: C, URL, Node: { ELEMENT_NODE: 1 }, location: new URL(url), window: { getSelection: () => ({ toString: () => '' }) }, document: { title: 'Test source', querySelectorAll: selector => selector === 'video, audio' ? [media] : [{ textContent: 'Current caption line.' }] } });
  vm.runInContext(script, context); return context.BaglamCapture();
}
test('YouTube homepage preview never becomes a lookup context', () => {
  const result = capture('https://www.youtube.com/', { currentTime: 20, paused: false, ended: false, textTracks: [] });
  assert.equal(result.sentence, ''); assert.equal(result.mediaTime, null);
});
test('watch page preserves current caption and timestamp', () => {
  const result = capture('https://www.youtube.com/watch?v=abc', { currentTime: 2793, paused: true, ended: false, textTracks: [] });
  assert.equal(result.sentence, 'Current caption line.'); assert.equal(result.mediaTime, 2793);
  assert.equal(new URL(result.url).searchParams.get('t'), '2793');
});
