const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const code = fs.readFileSync(require.resolve('../extension/content.js'), 'utf8');
test('panel keyboard and pointer events stop before page shortcuts without preventing text editing', () => {
  const events = {}, message = {}, styles = {};
  const host = { setAttribute() {}, addEventListener(type, callback) { events[type] = callback; }, style: { setProperty(k, v) { styles[k] = v; } }, remove() {} };
  const document = { createElement: () => host, documentElement: { append() {} }, addEventListener() {}, removeEventListener() {} };
  const context = vm.createContext({ document, chrome: { runtime: { onMessage: { addListener(fn) { message.callback = fn; } } } }, BaglamCore: require('../extension/core.js'), BaglamCapture: () => ({ word: 'example' }), BaglamUI: { editor() {} } });
  vm.runInContext(code, context); message.callback({ type: 'showCapture' });
  for (const type of ['keydown', 'keyup', 'keypress', 'click', 'pointerdown', 'mousedown', 'input']) {
    let stopped = false, prevented = false;
    events[type]({ key: ' ', stopPropagation() { stopped = true; }, preventDefault() { prevented = true; } });
    assert.equal(stopped, true, type); assert.equal(prevented, false, type);
  }
  assert.equal(styles['overscroll-behavior'], 'contain');
});
