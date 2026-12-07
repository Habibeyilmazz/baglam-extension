(async function () {
  const api = globalThis.browser || chrome;
  const { request, element: el } = BaglamUI;
  const $ = id => document.getElementById(id);
  let entries = [], filter = 'all', undoEntry = null;
  const notify = (text, error = false, settings = false) => { const node = $(settings ? 'settings-status' : 'status'); node.textContent = text; node.dataset.error = String(error); };
  const date = value => { const d = new Date(value); return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }).format(d) : ''; };
  function highlight(text, word) {
    const p = el('p', { class: 'quote' });
    const lower = text.toLocaleLowerCase('en-US'), key = word.toLocaleLowerCase('en-US');
    let offset = 0, index;
    while (key && (index = lower.indexOf(key, offset)) >= 0) { p.append(document.createTextNode(text.slice(offset, index)), el('mark', {}, text.slice(index, index + word.length))); offset = index + word.length; }
    p.append(document.createTextNode(text.slice(offset))); return p;
  }
  function openEditor(draft = {}) {
    BaglamUI.editor($('editor'), draft, { close: () => $('editor-dialog').close(), autoTranslate: false, onSaved: async () => { await refresh(); } });
    $('editor-dialog').showModal();
  }
  function renderOccurrence(entry, o) {
    const box = el('div', { class: 'occurrence' });
    if (o.sentence) box.append(highlight(o.sentence, entry.word));
    if (o.sentenceTranslation) box.append(el('div', { class: 'context-translation' }, o.sentenceTranslation));
    if (o.note) box.append(el('div', { class: 'note' }, o.note));
    const source = el('div', { class: 'source-line' });
    if (BaglamCore.safeURL(o.url)) source.append(el('a', { href: o.url, target: '_blank', rel: 'noopener noreferrer' }, o.title || new URL(o.url).hostname));
    if (o.mediaTime !== null) source.append(el('span', {}, `▶ ${Math.floor(o.mediaTime / 60)}:${String(o.mediaTime % 60).padStart(2, '0')}`));
    source.append(el('span', {}, date(o.capturedAt))); box.append(source);
    const actions = el('div', { class: 'entry-actions' });
    const edit = el('button', {}, 'Bu kaydı düzenle'); edit.onclick = () => openEditor({ ...o, occurrenceId: o.id, word: entry.word }); actions.append(edit);
    box.append(actions); return box;
  }
  function render() {
    $('all-count').textContent = entries.length;
    const learned = entries.filter(e => e.learned).length;
    $('learning-count').textContent = entries.length - learned; $('learned-count').textContent = learned;
    const contexts = entries.reduce((n, e) => n + e.occurrences.length, 0);
    $('summary').textContent = `${entries.length} kelime · ${contexts} karşılaşma · ${learned} öğrenildi`;
    const query = $('search').value.trim().toLocaleLowerCase('tr');
    let visible = entries.filter(e => (filter === 'all' || (filter === 'learned' ? e.learned : !e.learned)) && (!query || [e.word, ...e.occurrences.flatMap(o => [o.translation, o.sentence, o.note, o.title, o.sentenceTranslation])].join(' ').toLocaleLowerCase('tr').includes(query)));
    visible.sort($('sort').value === 'alpha' ? (a, b) => a.word.localeCompare(b.word, 'en') : (a, b) => b.updatedAt.localeCompare(a.updatedAt));
    $('entries').replaceChildren(); $('empty').hidden = visible.length > 0;
    $('empty').querySelector('h2').textContent = entries.length ? 'Burada henüz bir kelime yok.' : 'İlk kelimene yer aç.';
    $('empty').querySelector('p').textContent = entries.length ? 'Aramayı veya filtreyi değiştirerek tekrar bak.' : 'Bir sayfada İngilizce kelimeyi seç. Sağ tık → Bağlam ile cümlesini de sakla.';
    for (const entry of visible) {
      const article = el('article', { class: 'entry' }), head = el('div');
      head.append(el('h2', { class: 'word' }, entry.word), el('div', { class: 'meaning' }, [...new Set(entry.occurrences.map(o => o.translation))].join(' · ')), el('div', { class: 'meta' }, `${entry.occurrences.length} karşılaşma`));
      const body = el('div'), latest = entry.occurrences.at(-1);
      if (latest) body.append(renderOccurrence(entry, latest));
      if (entry.occurrences.length > 1) {
        const details = el('details'); details.append(el('summary', {}, `Diğer ${entry.occurrences.length - 1} karşılaşmayı göster`));
        for (const o of entry.occurrences.slice(0, -1).reverse()) { const box = renderOccurrence(entry, o); box.prepend(el('div', { class: 'meaning' }, o.translation)); details.append(box); }
        body.append(details);
      }
      const actions = el('div', { class: 'entry-actions' });
      const known = el('button', { class: entry.learned ? 'learned' : '', 'aria-pressed': String(entry.learned) }, entry.learned ? '✓ Öğrendim' : 'Öğrendim olarak işaretle');
      known.onclick = async () => { try { await request('learned', { id: entry.id, value: !entry.learned }); await refresh(); } catch (e) { notify(e.message, true); } };
      const remove = el('button', { 'aria-label': `${entry.word} kelimesini sil` }, 'Sil');
      remove.onclick = async () => { try { undoEntry = await request('delete', { id: entry.id }); $('undo').hidden = false; notify(`“${entry.word}” silindi. Geri alabilirsin.`); await refresh(); } catch (e) { notify(e.message, true); } };
      actions.append(known, remove); body.append(actions); article.append(head, body); $('entries').append(article);
    }
  }
  async function refresh() { entries = await request('list'); render(); }
  for (const button of document.querySelectorAll('[data-filter]')) button.onclick = () => {
    filter = button.dataset.filter;
    for (const b of document.querySelectorAll('[data-filter]')) { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); } render();
  };
  $('search').oninput = render; $('sort').onchange = render;
  $('add').onclick = $('empty-add').onclick = () => openEditor();
  $('undo').onclick = async () => { if (!undoEntry) return; try { await request('restore', { entry: undoEntry }); undoEntry = null; $('undo').hidden = true; notify('Kelime geri alındı.'); await refresh(); } catch (e) { notify(e.message, true); } };
  $('settings-open').onclick = () => $('settings').showModal(); $('settings-close').onclick = () => $('settings').close();
  const settings = await api.storage.local.get('onlineTranslation'); $('online').checked = settings.onlineTranslation !== false;
  $('online').onchange = async () => { try { await api.storage.local.set({ onlineTranslation: $('online').checked }); notify($('online').checked ? 'Çevrimiçi çeviri açıldı.' : 'Çevrimiçi çeviri kapatıldı. Elle kayıt ekleyebilirsin.', false, true); } catch (e) { notify(e.message, true, true); } };
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = el('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  $('export-json').onclick = async () => { try { const data = await request('list'); download(`baglam-yedek-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ format: 'baglam', version: 1, exportedAt: new Date().toISOString(), entries: data }, null, 2), 'application/json'); notify('JSON yedeği indirildi.', false, true); } catch (e) { notify(e.message, true, true); } };
  $('export-md').onclick = async () => { try { download('İngilizce–Türkçe Sözlüğüm.md', BaglamCore.markdown(await request('list')), 'text/markdown;charset=utf-8'); notify('Markdown çıktısı indirildi.', false, true); } catch (e) { notify(e.message, true, true); } };
  $('import-button').onclick = () => $('import-file').click();
  $('import-file').onchange = async () => {
    const file = $('import-file').files[0]; if (!file) return;
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Yedek en fazla 20 MB olabilir.');
      const payload = JSON.parse(await file.text()); const count = await request('import', { payload });
      notify(`${count} yeni karşılaşma aktarıldı. Mevcut kayıtların korundu.`, false, true); await refresh();
    } catch (e) { notify(e instanceof SyntaxError ? 'Dosya geçerli JSON içermiyor.' : e.message, true, true); }
    finally { $('import-file').value = ''; }
  };
  api.storage.onChanged.addListener((changes, area) => { if (area === 'local' && changes.entries) refresh().catch(e => notify(e.message, true)); });
  try { await refresh(); } catch (e) { notify(e.message, true); }
})();
