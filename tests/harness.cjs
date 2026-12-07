const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
function harness(fetcher = fetch) {
  const data = {}, listeners = {}, changes = [];
  const on = name => ({ addListener(fn) { listeners[name] = fn; } });
  const api = {
    runtime: { id: 'test-extension', onMessage: on('message'), onInstalled: on('installed'), getURL: name => `http://127.0.0.1:4178/${name}` },
    storage: { local: {
      async get(key) { if (key === null) return structuredClone(data); return { [key]: structuredClone(data[key]) }; },
      async set(values) { Object.assign(data, structuredClone(values)); changes.push(values); },
      async remove(keys) { for (const key of Array.isArray(keys) ? keys : [keys]) delete data[key]; }
    } },
    contextMenus: { onClicked: on('menu'), removeAll: async () => {}, create: () => {} },
    commands: { onCommand: on('command') },
    tabs: { query: async () => [], create: async () => {} },
    scripting: { executeScript: async () => {} }
  };
  const context = vm.createContext({ chrome: api, crypto, structuredClone, URL, URLSearchParams, TextEncoder, AbortController, setTimeout, clearTimeout, console, fetch: fetcher });
  context.importScripts = file => vm.runInContext(fs.readFileSync(path.join(__dirname, '../extension', file), 'utf8'), context);
  context.importScripts('background.js');
  const request = (message, sender = { id: api.runtime.id }) => new Promise(resolve => {
    const accepted = listeners.message(message, sender, resolve); if (accepted !== true) resolve(undefined);
  });
  return { data, api, request, context };
}
module.exports = { harness };
