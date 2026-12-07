(async function () {
  const api = globalThis.browser || chrome;
  const params = new URLSearchParams(location.search);
  let sourceTab, captured = {}, editor;
  const childDraftKey = params.get('draft');
  let draft = {};
  try {
    if (childDraftKey?.startsWith('lookupDraft:')) {
      draft = (await api.storage.local.get(childDraftKey))[childDraftKey] || {};
      await api.storage.local.remove(childDraftKey);
    } else if (!params.has('window') && !params.has('manual')) {
      [sourceTab] = await api.tabs.query({ active: true, currentWindow: true });
      captured = { url: sourceTab?.url || '', title: sourceTab?.title || '', mediaTime: null };
      const { captureDraft } = await api.storage.local.get('captureDraft');
      const sameSource = captureDraft?.tabId === sourceTab?.id && captureDraft.url === captured.url;
      draft = sameSource ? { ...captured, ...captureDraft } : captured;
    }
  } catch { /* Lookup remains available even if this page cannot be inspected. */ }
  async function captureSource() {
    if (!sourceTab?.id) return;
    try {
      await api.scripting.executeScript({ target: { tabId: sourceTab.id }, files: ['core.js', 'capture.js'] });
      const results = await api.scripting.executeScript({ target: { tabId: sourceTab.id }, func: () => globalThis.BaglamCapture() });
      if (results[0]?.result) editor.applyCapture(results[0].result);
    } catch { /* Browser PDF viewers can reject scripts; the word input still works. */ }
  }
  editor = BaglamUI.editor(document.getElementById('editor'), draft, {
    popout: !params.has('window'),
    afterPopout: () => window.close(),
    onDraft: value => api.storage.local.set({ captureDraft: { ...value, tabId: sourceTab?.id ?? draft.tabId } }),
    onSaved: () => api.storage.local.remove('captureDraft'),
    onReset: captureSource
  });
  captureSource();
})();
