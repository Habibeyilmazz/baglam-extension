(function () {
  globalThis.BaglamCapture = function () {
    const selection = window.getSelection();
    const word = BaglamCore.clean(selection?.toString(), 120);
    let sentence = '';
    const node = selection?.anchorNode;
    if (word && node && selection.rangeCount) {
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      const block = element?.closest('p, li, blockquote, figcaption, td, h1, h2, h3, h4, article, section') || element;
      if (block && !block.closest('input, textarea, [contenteditable="true"]')) {
        try {
          const prefix = document.createRange(); prefix.selectNodeContents(block);
          const range = selection.getRangeAt(0); prefix.setEnd(range.startContainer, range.startOffset);
          const offset = prefix.toString().length;
          const text = block.textContent || '';
          // Bound work on very long article containers, preserving the selection offset.
          const start = Math.max(0, offset - 1500);
          sentence = BaglamCore.sentenceAt(text.slice(start, offset + 2000), offset - start);
        } catch { sentence = word; }
      }
    }
    const isYouTube = /(^|\.)youtube\.com$/.test(location.hostname);
    const isYouTubePlayer = !isYouTube || location.pathname === '/watch' || location.pathname.startsWith('/shorts/');
    const candidates = [...document.querySelectorAll('video, audio')].filter(v => v.currentTime > 0 && !v.ended);
    // Homepage preview videos must not leak unrelated captions into a lookup.
    const media = isYouTubePlayer ? candidates.find(v => !v.paused) || candidates[0] : null;
    if (media && (!sentence || sentence === word)) {
      let captionText = '';
      try {
        const captions = [...media.textTracks].filter(t => t.mode !== 'disabled').flatMap(t => [...(t.activeCues || [])].map(c => c.text));
        captionText = captions.join(' ');
      } catch {}
      if (!captionText) captionText = [...document.querySelectorAll('.ytp-caption-segment')].map(e => e.textContent).join(' ');
      if (captionText) sentence = captionText;
    }
    const url = new URL(location.href);
    if (media && /(^|\.)youtube\.com$/.test(url.hostname)) url.searchParams.set('t', String(Math.floor(media.currentTime)));
    return { word, sentence: sentence || word, title: document.title, url: url.href, mediaTime: media ? Math.floor(media.currentTime) : null };
  };
})();
