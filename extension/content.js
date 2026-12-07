(function () {
  if (globalThis.__baglamListenerInstalled) return;
  globalThis.__baglamListenerInstalled = true;
  const api = globalThis.browser || chrome;
  let host, previousFocus, escapeHandler;
  function close() { host?.remove(); host = null; document.removeEventListener('keydown', escapeHandler, true); previousFocus?.focus?.(); }
  api.runtime.onMessage.addListener(message => {
    if (message.type !== 'showCapture') return false;
    const draft = BaglamCapture(); if (message.selectionText) draft.word = BaglamCore.clean(message.selectionText, 120);
    close(); previousFocus = document.activeElement;
    host = document.createElement('div');
    host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'Bağlam kelime kaydı');
    // Shadow DOM retargets an input event to this div outside the shadow root.
    // Page shortcuts therefore mistake typing for a page-level Space/K/F/etc.
    // Stop propagation, not the browser's default editing behavior.
    for (const type of ['keydown', 'keyup', 'keypress', 'click', 'dblclick', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'beforeinput', 'input', 'compositionstart', 'compositionupdate', 'compositionend']) {
      host.addEventListener(type, event => event.stopPropagation());
    }
    const declarations = { position: 'fixed', top: '16px', right: '16px', width: '420px', 'max-width': 'calc(100vw - 32px)', 'max-height': 'calc(100vh - 32px)', overflow: 'auto', 'overscroll-behavior': 'contain', 'z-index': '2147483647', 'border-radius': '14px', 'box-shadow': '0 14px 70px #0009', border: '1px solid #476172', background: '#101f2b', display: 'block', 'color-scheme': 'dark' };
    for (const [key, value] of Object.entries(declarations)) host.style.setProperty(key, value, 'important');
    document.documentElement.append(host);
    BaglamUI.editor(host, draft, { close });
    escapeHandler = event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } };
    document.addEventListener('keydown', escapeHandler, true);
    return false;
  });
})();
