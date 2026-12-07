(function (root) {
  const api = globalThis.browser || chrome;
  const request = async (type, payload = {}) => {
    const result = await api.runtime.sendMessage({ type, ...payload });
    if (!result?.ok) throw new Error(result?.error || 'İşlem tamamlanamadı. Eklentiyi yeniden açmayı dene.');
    return result.value;
  };
  const style = `
    :host{display:block;min-width:0;color-scheme:dark;color:#edf3f7;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}*{box-sizing:border-box}[hidden]{display:none!important}
    .editor{margin:0;background:#101f2b;color:#edf3f7;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:flex;flex-direction:column;max-height:580px;min-width:0}
    .top{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #2b4252;flex-shrink:0}.brand{font-weight:700;font-size:20px;letter-spacing:-.7px;margin-right:auto}.lang{font-size:10px;color:#a9c0cf;letter-spacing:1px;margin-left:8px;font-weight:500}.top a{color:#a8d4e8;font-size:12px;text-decoration:none;white-space:nowrap}.body{padding:18px 20px;overflow-y:auto;min-height:0;overscroll-behavior:contain}
    button,input,textarea{font:inherit}button{cursor:pointer;border:1px solid #426173;border-radius:8px;background:transparent;color:#eaf2f8;min-height:40px;padding:8px 12px;transition:background .15s}button:hover{background:#234356}button:active{transform:translateY(1px)}button:disabled{opacity:.55;cursor:wait}button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid #75c9ee;outline-offset:3px}.icon{font-size:18px;min-width:34px;min-height:34px;padding:3px 8px;border-color:transparent}
    label{display:block;color:#b9cdd9;font-size:12px;font-weight:600;margin:0 0 8px}.search{display:flex;align-items:center;gap:8px;background:#0b1620;border:1px solid #476475;border-radius:10px;padding:5px}.search:focus-within{border-color:#75c9ee;box-shadow:0 0 0 2px #75c9ee33}.search input{width:0;min-width:0;flex:1;background:transparent;color:#edf3f7;border:0;padding:8px;font-size:18px;font-weight:550;outline:none}.search button{background:#087aa6;border-color:#087aa6;padding:8px 15px;flex-shrink:0;font-weight:600}.search button:hover{background:#0b91c1}input::placeholder,textarea::placeholder{color:#8ea8b9;font-weight:400}
    .hint{font-size:12px;color:#9eb6c6;margin:12px 0 0}.result{margin-top:18px;padding:15px;background:#173345;border-radius:10px;border:1px solid #31566d}.result label{font-size:10px;letter-spacing:1px;color:#8ecbe7;text-transform:uppercase;margin-bottom:5px}.result textarea{display:block;width:100%;background:transparent;color:#f1f6f9;border:0;resize:none;min-height:38px;padding:0;font-size:22px;font-weight:550;line-height:1.45}.result textarea:focus{outline:1px solid #75c9ee;outline-offset:3px}.result-hint{font-size:10px;color:#9ab9ca;margin:5px 0 0}
    details{margin-top:15px}summary{cursor:pointer;color:#b7d6e7;font-size:12px;min-height:36px;display:flex;align-items:center;gap:7px;list-style:none}summary::-webkit-details-marker{display:none}summary:before{content:'+';font-size:18px;color:#7cc5e5}details[open] summary:before{content:'−'}.badge{font-size:9px;border:1px solid #416478;border-radius:4px;padding:1px 5px;color:#a5c5d7;margin-left:auto;white-space:nowrap}.context-fields{padding-top:10px}.context-fields label{margin-top:14px}.context-fields label:first-child{margin-top:0}.context-fields textarea{width:100%;min-height:70px;resize:vertical;background:#0b1620;color:#e8f1f7;border:1px solid #3a5669;border-radius:8px;padding:10px;font-size:13px;display:block}.context-fields textarea:focus{outline:2px solid #75c9ee;outline-offset:2px}.small-button{font-size:11px;min-height:34px;padding:5px 9px;margin-top:8px}
    .source{display:flex;align-items:center;gap:8px;border-top:1px solid #294250;padding-top:12px;margin-top:14px;font-size:11px;color:#91b7ca;min-width:0}.source a{color:#aac8d9;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-decoration:none;min-width:0;flex:1}.source a:hover{text-decoration:underline}.source .time{white-space:nowrap;font-variant-numeric:tabular-nums;font-size:10px}.status{font-size:12px;line-height:1.5;color:#acd2e4;margin:10px 0 0;overflow-wrap:anywhere}.status:empty{display:none}.status[data-error=true]{color:#ffc0b5}
    .footer{padding:0 20px 15px;flex-shrink:0}.save-row{display:flex;gap:8px;padding-bottom:12px}.primary{flex:1;background:#087aa6;border-color:#087aa6;font-weight:650;min-height:43px}.primary:hover{background:#0b91c1}.next{font-size:12px}.privacy{font-size:10px;color:#94afc0;margin:0;line-height:1.5}.manual{font-size:11px;color:#a7cce0;border:0;padding:3px 0;min-height:28px}.manual:hover{background:transparent;text-decoration:underline}@media(prefers-reduced-motion:reduce){button{transition:none}}
  `;
  function element(tag, props = {}, text) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  async function openWindow(draft) {
    const key = 'lookupDraft:' + crypto.randomUUID();
    await api.storage.local.set({ [key]: draft });
    const url = api.runtime.getURL('popup.html') + '?window=1&draft=' + encodeURIComponent(key);
    try { await api.windows.create({ url, type: 'popup', width: 460, height: 650 }); }
    catch { try { await api.tabs.create({ url }); } catch (error) { await api.storage.local.remove(key); throw error; } }
  }
  function editor(container, initial = {}, options = {}) {
    let draft = { ...initial }, generation = 0, sentenceGeneration = 0, touchedWord = false, touchedSentence = false;
    if (!draft.occurrenceId && draft.word && draft.translation && !BaglamCore.usableTranslation(draft.word, draft.translation)) draft.translation = '';
    const shadow = container.shadowRoot || container.attachShadow({ mode: 'open' });
    shadow.replaceChildren(element('style', {}, style));
    const form = element('form', { class: 'editor', 'aria-label': 'Kelimeyi sözlüğe kaydet' });
    form.innerHTML = `<div class="top"><div class="brand">bağlam<span class="lang">EN → TR</span></div><a id="dictionary" href="#">Sözlüğüm</a></div>
      <div class="body"><label for="word">İngilizce kelime veya ifade</label><div class="search"><input id="word" name="word" maxlength="120" autocomplete="off" spellcheck="false" placeholder="Kelimeyi yaz…" aria-label="İngilizce kelime veya ifade"><button type="button" id="translate">Çevir</button></div>
      <p id="helper" class="hint">Bir kelime yaz, Enter’a bas. Seçim yapman gerekmiyor.</p>
      <div id="result" class="result" hidden><label for="translation">Türkçe karşılığı</label><textarea id="translation" rows="2" maxlength="1000" aria-label="Bu bağlamdaki Türkçe karşılığı" placeholder="Türkçe karşılığını yaz…"></textarea><p class="result-hint">Karşılığı bağlama göre düzenleyebilirsin.</p></div>
      <p class="status" id="status" role="status" aria-live="polite"></p><button type="button" class="manual" id="manual">Çeviriyi kendim yazayım</button>
      <details id="context"><summary>Cümle ve not ekle <span id="context-badge" class="badge" hidden>Cümle hazır</span></summary><div class="context-fields"><label for="sentence">Karşılaştığım cümle</label><textarea id="sentence" maxlength="3000" placeholder="Duyduğun veya okuduğun cümleyi ekle…"></textarea><button type="button" id="sentence-translate" class="small-button">Cümleyi de çevir</button><div id="sentence-result" hidden><label for="sentenceTranslation">Cümlenin Türkçesi</label><textarea id="sentenceTranslation" maxlength="3000"></textarea></div><label for="note">Kendi notum · isteğe bağlı</label><textarea id="note" maxlength="4000" placeholder="Bu kullanımda neyi hatırlamak istiyorum?"></textarea></div></details>
      <div id="source-area" class="source" hidden><span aria-hidden="true">↗</span><a id="source" target="_blank" rel="noopener noreferrer"></a><span id="time" class="time"></span></div></div>
      <div class="footer"><div id="save-row" class="save-row"><button type="submit" class="primary" id="save">Sözlüğüme kaydet</button><button type="button" id="next" class="next" hidden>Yeni kelime</button></div><p class="privacy">Çeviri için kelime MyMemory’ye gönderilir. Notların bu tarayıcıda kalır.</p></div>`;
    shadow.append(form);
    const $ = id => shadow.getElementById(id);
    const fields = ['word', 'translation', 'sentence', 'sentenceTranslation', 'note'];
    const value = () => ({ ...draft, ...Object.fromEntries(fields.map(f => [f, $(f).value])) });
    const status = (text, error = false) => { $('status').textContent = text; $('status').dataset.error = String(error); };
    const changed = () => { $('save').textContent = 'Sözlüğüme kaydet'; $('next').hidden = true; options.onDraft?.(value()); };
    function renderResult() { const visible = !!$('translation').value.trim(); $('result').hidden = !visible; $('save-row').hidden = false; $('helper').hidden = visible; $('manual').hidden = visible; }
    function renderSource() {
      const url = BaglamCore.safeURL(draft.url); $('source-area').hidden = !url;
      if (url) { $('source').href = url; $('source').textContent = draft.title || new URL(url).hostname; $('source').title = new URL(url).hostname; }
      $('time').textContent = Number.isFinite(draft.mediaTime) && draft.mediaTime >= 0 ? '▶ ' + Math.floor(draft.mediaTime / 60) + ':' + String(Math.floor(draft.mediaTime) % 60).padStart(2, '0') : '';
      $('context-badge').hidden = !$('sentence').value.trim();
    }
    for (const field of fields) $(field).value = draft[field] || '';
    if (draft.occurrenceId) { $('word').readOnly = true; $('context').open = true; }
    if (draft.note || draft.sentenceTranslation) $('context').open = true;
    $('sentence-result').hidden = !draft.sentenceTranslation;
    renderResult(); renderSource();
    function topButton(label, glyph, action) { const button = element('button', { type: 'button', class: 'icon', title: label, 'aria-label': label }, glyph); button.onclick = action; form.querySelector('.top').append(button); }
    if (options.popout !== false) topButton('Ayrı pencerede aç', '↗', async () => { try { await openWindow(value()); options.afterPopout?.(); } catch (error) { status(error.message, true); } });
    if (options.close) topButton('Pencereyi kapat', '×', options.close);
    form.addEventListener('input', event => {
      const field = event.target.id;
      if (field === 'word') { touchedWord = true; generation++; $('translation').value = ''; renderResult(); status(''); }
      if (field === 'sentence') { touchedSentence = true; sentenceGeneration++; $('sentenceTranslation').value = ''; $('sentence-result').hidden = true; renderSource(); }
      if (field === 'translation') { $('result').hidden = false; $('save-row').hidden = false; $('helper').hidden = true; $('manual').hidden = true; }
      changed();
    });
    async function translateWord(force = true) {
      const text = $('word').value.trim(), current = ++generation;
      if (!text) { status('Çevirmek istediğin kelimeyi yaz.'); $('word').focus(); return false; }
      const original = $('translation').value;
      $('translate').disabled = true; $('translate').textContent = '…'; status('Çevriliyor…');
      try {
        const translated = BaglamCore.decode(await request('translate', { text, force }));
        if (current !== generation || text !== $('word').value.trim() || $('translation').value !== original) return false;
        $('translation').value = translated; renderResult(); status(''); changed();
        return true;
      } catch (error) { if (current === generation) { status(error.message, true); $('manual').hidden = false; } return false; }
      finally { $('translate').disabled = false; $('translate').textContent = 'Çevir'; }
    }
    $('translate').onclick = () => translateWord(true);
    $('word').onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); translateWord(true); } };
    $('manual').onclick = () => { $('result').hidden = false; $('save-row').hidden = false; $('helper').hidden = true; $('manual').hidden = true; $('translation').focus(); };
    $('sentence-translate').onclick = async () => {
      const text = $('sentence').value.trim(), current = ++sentenceGeneration, original = $('sentenceTranslation').value;
      if (!text) { status('Önce karşılaştığın cümleyi ekle.'); $('sentence').focus(); return; }
      $('sentence-translate').disabled = true; status('Cümle çevriliyor…');
      try {
        const translated = BaglamCore.decode(await request('translate', { text, force: true }));
        if (current !== sentenceGeneration || $('sentence').value.trim() !== text || $('sentenceTranslation').value !== original) return;
        $('sentenceTranslation').value = translated; $('sentence-result').hidden = false; status(''); changed();
      } catch (error) { if (current === sentenceGeneration) status(error.message, true); }
      finally { $('sentence-translate').disabled = false; }
    };
    $('dictionary').onclick = async event => { event.preventDefault(); await api.tabs.create({ url: api.runtime.getURL('dictionary.html') }); };
    form.onsubmit = async event => {
      event.preventDefault();
      if ($('save').disabled) return;
      $('save').disabled = true;
      try {
        if (!$('translation').value.trim() && !await translateWord()) return;
        generation++;
        await request('save', { entry: value() }); status('Sözlüğüne kaydedildi.'); $('save').textContent = 'Kaydedildi ✓'; $('next').hidden = !!draft.occurrenceId; await options.onSaved?.();
      } catch (error) { status(error.message, true); }
      finally { $('save').disabled = false; }
    };
    $('next').onclick = async () => {
      generation++; sentenceGeneration++; for (const field of fields) $(field).value = '';
      delete draft.occurrenceId; touchedWord = false; touchedSentence = false; $('context').open = false; $('sentence-result').hidden = true;
      renderResult(); renderSource(); status(''); changed(); $('word').focus(); await options.onReset?.();
    };
    const controller = {
      value, focus: () => $('word').focus(),
      applyCapture(captured) {
        draft = { ...draft, url: captured.url || draft.url, title: captured.title || draft.title, mediaTime: captured.mediaTime ?? draft.mediaTime };
        const differentSelection = !touchedWord && captured.word && BaglamCore.normalize(captured.word) !== BaglamCore.normalize($('word').value);
        if (differentSelection) {
          generation++; $('word').value = captured.word; $('translation').value = ''; $('note').value = ''; $('sentenceTranslation').value = ''; $('sentence-result').hidden = true;
          if (!touchedSentence) $('sentence').value = captured.sentence || '';
          renderResult(); if (options.autoTranslate !== false) translateWord(false);
        } else if (!touchedSentence && !$('sentence').value) $('sentence').value = captured.sentence || '';
        renderSource(); options.onDraft?.(value());
      }
    };
    if (draft.word && !draft.translation && options.autoTranslate !== false) translateWord(false);
    if (!options.noFocus) $('word').focus();
    return controller;
  }
  root.BaglamUI = { request, editor, element, openWindow };
})(globalThis);
