importScripts('core.js');
const api = globalThis.browser || chrome;
let mutations = Promise.resolve();
const mutate = fn => { const result = mutations.then(fn); mutations = result.catch(() => {}); return result; };
const read = async () => (await api.storage.local.get('entries')).entries || [];

async function translate(text, force = false) {
  text = BaglamCore.clean(text, 3000);
  if (!text) throw new Error('Önce çevrilecek metni yaz.');
  if (new TextEncoder().encode(text).length > 500) throw new Error('Tek çeviride en fazla 500 bayt kullanılabilir. Cümleyi kısaltabilir veya çeviriyi kendin yazabilirsin.');
  const { onlineTranslation = true } = await api.storage.local.get('onlineTranslation');
  if (!onlineTranslation) throw new Error('Çevrimiçi çeviri kapalı. Sözlüğüm → Ayarlar’dan açabilirsin.');
  const cacheKey = `translation:v2:${BaglamCore.clean(text).toLocaleLowerCase('en-US')}`;
  const cached = (await api.storage.local.get(cacheKey))[cacheKey];
  if (!force && cached && BaglamCore.usableTranslation(text, cached.value) && Date.now() - cached.at < 30 * 86400000) return cached.value;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const url = new URL('https://api.mymemory.translated.net/get');
    url.search = new URLSearchParams({ q: text, langpair: 'en|tr' }).toString();
    const response = await fetch(url.href, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) throw new Error('Çeviri servisine ulaşılamadı. Türkçe karşılığı kendin yazabilirsin.');
    const data = await response.json();
    if (data.quotaFinished || Number(data.responseStatus) === 429) throw new Error('Çeviri servisinin günlük kotası doldu. Türkçe karşılığı kendin yazabilirsin.');
    if (Number(data.responseStatus) !== 200 || !data.responseData?.translatedText) throw new Error('Çeviri alınamadı. Türkçe karşılığı kendin yazabilirsin.');
    const value = BaglamCore.selectTranslation(text, data);
    if (!value) throw new Error('Bu kelime için Türkçe karşılık bulunamadı. Servis İngilizce veya ilgisiz bir yanıt döndürdü. Yeniden deneyebilir ya da karşılığı kendin yazabilirsin.');
    // Small, bounded cache; dictionary entries are never evicted.
    const all = await api.storage.local.get(null);
    const stale = Object.keys(all).filter(k => k.startsWith('translation:')).sort((a, b) => all[a].at - all[b].at);
    if (stale.length >= 300) await api.storage.local.remove(stale.slice(0, stale.length - 299));
    await api.storage.local.set({ [cacheKey]: { value, at: Date.now() } });
    return value;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Çeviri zaman aşımına uğradı. Yeniden dene veya kendin yaz.');
    if (error.name === 'TypeError') throw new Error('İnternet bağlantısı veya servis kullanılamıyor. Türkçe karşılığı kendin yazabilirsin.');
    throw error;
  } finally { clearTimeout(timeout); }
}

async function dispatch(message) {
  if (message.type === 'translate') return translate(message.text, message.force === true);
  if (message.type === 'list') return read();
  if (message.type === 'save') return mutate(async () => {
    const result = BaglamCore.saveEntry(await read(), message.entry);
    await api.storage.local.set({ entries: result.entries }); return result.entry;
  });
  if (message.type === 'learned') return mutate(async () => {
    const entries = await read(), entry = entries.find(e => e.id === message.id);
    if (!entry) throw new Error('Kelime bulunamadı.');
    entry.learned = message.value === true; entry.updatedAt = new Date().toISOString();
    await api.storage.local.set({ entries }); return entry;
  });
  if (message.type === 'delete') return mutate(async () => {
    const entries = await read(), entry = entries.find(e => e.id === message.id);
    await api.storage.local.set({ entries: entries.filter(e => e.id !== message.id) }); return entry;
  });
  if (message.type === 'restore') return mutate(async () => {
    const result = BaglamCore.mergeImport(await read(), { format: 'baglam', version: 1, entries: [message.entry] });
    await api.storage.local.set({ entries: result.entries }); return true;
  });
  if (message.type === 'import') return mutate(async () => {
    const result = BaglamCore.mergeImport(await read(), message.payload);
    await api.storage.local.set({ entries: result.entries }); return result.count;
  });
  throw new Error('Bilinmeyen işlem.');
}
api.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== api.runtime.id) return false;
  dispatch(message).then(value => respond({ ok: true, value }), error => respond({ ok: false, error: error.message }));
  return true;
});
api.runtime.onInstalled.addListener(async () => {
  await api.contextMenus.removeAll();
  api.contextMenus.create({ id: 'baglam-capture', title: 'Bağlam: “%s” kelimesini kaydet', contexts: ['selection'] });
});
async function showCapture(tabId, selectionText) {
  try {
    await api.scripting.executeScript({ target: { tabId }, files: ['core.js', 'capture.js', 'ui.js', 'content.js'] });
    await api.tabs.sendMessage(tabId, { type: 'showCapture', selectionText });
  } catch {
    // Browser PDF viewers may reject scripts. Preserve the selected text and source.
    const tab = await api.tabs.get(tabId).catch(() => ({}));
    const key = 'lookupDraft:' + crypto.randomUUID();
    await api.storage.local.set({ [key]: { word: selectionText || '', url: tab.url || '', title: tab.title || '' } });
    await api.tabs.create({ url: api.runtime.getURL('popup.html') + '?window=1&draft=' + encodeURIComponent(key) });
  }
}
api.contextMenus.onClicked.addListener((info, tab) => { if (info.menuItemId === 'baglam-capture' && tab?.id) showCapture(tab.id, info.selectionText); });
api.commands?.onCommand.addListener(async command => {
  if (command !== 'capture') return;
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) await showCapture(tab.id);
});
