/* Pure data operations; shared by the extension and Node tests. */
(function (root) {
  const clean = (value, max = 4000) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const normalize = value => clean(value, 120).normalize('NFKC').toLocaleLowerCase('en-US').replace(/\s+/g, ' ');
  const id = () => globalThis.crypto.randomUUID();
  const safeURL = value => { try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
  function decode(text) {
    return String(text || '').replace(/&(#\d+|#x[0-9a-f]+|amp|quot|apos|lt|gt);/gi, (match, token) => {
      if (token[0] === '#') { const code = token[1].toLowerCase() === 'x' ? parseInt(token.slice(2), 16) : parseInt(token.slice(1), 10); return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match; }
      return ({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'})[token.toLowerCase()] || match;
    });
  }
  const translationKey = text => decode(clean(text)).normalize('NFKC').toLocaleLowerCase('en-US').replace(/[\p{P}\p{Z}\s]/gu, '');
  function usableTranslation(source, translated) {
    return !!clean(translated) && translationKey(source) !== translationKey(translated) && !/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR/i.test(translated);
  }
  function selectTranslation(text, data) {
    const matches = Array.isArray(data.matches) ? data.matches : [];
    const exact = matches.filter(m => /^en(?:-|$)/i.test(m.source || '') && /^tr(?:-|$)/i.test(m.target || '') && translationKey(m.segment) === translationKey(text) && usableTranslation(text, m.translation));
    exact.sort((a, b) => (Number(b.match || 0) + Number(b.quality || 0) / 1000) - (Number(a.match || 0) + Number(a.quality || 0) / 1000));
    if (exact.length) return decode(clean(exact[0].translation, 3000));
    // A fuzzy sentence containing a word is not that word's translation.
    const value = decode(clean(data.responseData?.translatedText, 3000));
    return !matches.length && usableTranslation(text, value) ? value : '';
  }
  function sentenceAt(text, offset) {
    if (!text) return '';
    const pos = Math.min(Math.max(0, offset), text.length);
    if (typeof Intl.Segmenter === 'function') {
      for (const segment of new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)) {
        if (pos < segment.index + segment.segment.length) return clean(segment.segment, 3000).replace(/\s+/g, ' ');
      }
    }
    const start = Math.max(text.lastIndexOf('.', pos - 1), text.lastIndexOf('!', pos - 1), text.lastIndexOf('?', pos - 1), text.lastIndexOf('\n', pos - 1)) + 1;
    const tail = text.slice(pos).search(/[.!?\n]/);
    return clean(text.slice(start, tail < 0 ? text.length : pos + tail + 1), 3000).replace(/\s+/g, ' ');
  }
  function occurrence(raw, now) {
    return {
      id: clean(raw.id, 100) || id(),
      sentence: clean(raw.sentence, 3000), translation: clean(raw.translation, 1000),
      sentenceTranslation: clean(raw.sentenceTranslation, 3000), note: clean(raw.note, 4000),
      url: safeURL(raw.url), title: clean(raw.title, 500),
      mediaTime: Number.isFinite(raw.mediaTime) && raw.mediaTime >= 0 ? Math.floor(raw.mediaTime) : null,
      capturedAt: clean(raw.capturedAt, 50) || now
    };
  }
  function saveEntry(entries, raw, now = new Date().toISOString()) {
    const word = clean(raw.word, 120), key = normalize(word);
    if (!key || !clean(raw.translation, 1000)) throw new Error('İngilizce kelime ve Türkçe karşılık gerekli.');
    const list = structuredClone(entries);
    let entry = list.find(item => item.key === key);
    if (!entry) { entry = { id: id(), key, word, createdAt: now, updatedAt: now, learned: false, occurrences: [] }; list.push(entry); }
    const item = occurrence(raw, now);
    const existing = raw.occurrenceId ? entry.occurrences.find(o => o.id === raw.occurrenceId) : entry.occurrences.find(o => o.sentence === item.sentence && o.url === item.url && o.mediaTime === item.mediaTime);
    if (existing) Object.assign(existing, item, { id: existing.id, capturedAt: existing.capturedAt });
    else entry.occurrences.push(item);
    entry.updatedAt = now;
    return { entries: list, entry };
  }
  function mergeImport(entries, payload) {
    if (payload?.format !== 'baglam' || payload.version !== 1 || !Array.isArray(payload.entries)) throw new Error('Geçerli bir Bağlam yedeği seç.');
    if (payload.entries.length > 20000) throw new Error('Bir seferde en fazla 20.000 kelime aktarılabilir.');
    let merged = structuredClone(entries), count = 0;
    for (const raw of payload.entries) {
      if (!clean(raw?.word, 120) || !Array.isArray(raw.occurrences) || raw.occurrences.length > 1000) throw new Error('Yedekte geçersiz kelime kaydı var.');
      for (const o of raw.occurrences) {
        if (!o || !clean(o.translation, 1000)) throw new Error('Yedekte Türkçe karşılığı eksik bir kayıt var.');
        const old = merged.find(e => e.key === normalize(raw.word));
        // Import is idempotent; existing local edits win on identical occurrences.
        if (old?.occurrences.some(x => x.id === o.id || (x.sentence === clean(o.sentence, 3000) && x.url === safeURL(o.url) && x.mediaTime === (Number.isFinite(o.mediaTime) ? Math.floor(o.mediaTime) : null)))) continue;
        const result = saveEntry(merged, { ...o, word: raw.word }, clean(raw.updatedAt, 50) || new Date().toISOString());
        merged = result.entries;
        if (!old) { result.entry.learned = raw.learned === true; result.entry.createdAt = clean(raw.createdAt, 50) || result.entry.createdAt; }
        count++;
      }
    }
    return { entries: merged, count };
  }
  function markdown(entries) {
    const esc = value => String(value || '').replace(/[\\`*_[\]<>#]/g, '\\$&');
    const lines = ['---', 'tags: [ingilizce, kisisel-sozluk]', '---', '# İngilizce–Türkçe sözlüğüm', '', 'Bağlam eklentisinden dışa aktarıldı.', ''];
    for (const entry of entries) {
      lines.push(`## ${esc(entry.word)}`, '', `Durum: ${entry.learned ? 'Öğrendim' : 'Öğreniyorum'}`, '');
      for (const o of entry.occurrences) {
        lines.push(`**Türkçe:** ${esc(o.translation)}`, '');
        if (o.sentence) lines.push(...o.sentence.split('\n').map(line => `> ${esc(line)}`), '');
        if (o.sentenceTranslation) lines.push(`Cümle çevirisi: ${esc(o.sentenceTranslation)}`, '');
        if (o.note) lines.push(`Notum: ${esc(o.note)}`, '');
        if (o.url) lines.push(`Kaynak: [${esc(o.title || new URL(o.url).hostname)}](<${o.url.replace(/[<>\n\r]/g, '')}>)`, '');
        if (o.mediaTime !== null) lines.push(`Video zamanı: ${Math.floor(o.mediaTime / 60)}:${String(o.mediaTime % 60).padStart(2, '0')}`, '');
        lines.push(`Kaydedildi: ${esc(o.capturedAt)}`, '');
      }
    }
    return lines.join('\n');
  }
  root.BaglamCore = { clean, normalize, safeURL, sentenceAt, saveEntry, mergeImport, markdown, decode, translationKey, usableTranslation, selectTranslation };
  if (typeof module !== 'undefined') module.exports = root.BaglamCore;
})(globalThis);
