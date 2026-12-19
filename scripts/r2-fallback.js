// Loaded with the install helper on the published site, also available offline.
(() => {
  const links = new Map();
  for (const a of document.querySelectorAll('a[data-atlas-preview]')) links.set(a, a.href);
  const failed = new Set();
  function refreshLinks() {
    for (const [a, full] of links) {
      a.href = !navigator.onLine || failed.has(full) ? a.dataset.atlasPreview : full;
    }
  }
  refreshLinks();
  window.addEventListener('online', refreshLinks);
  window.addEventListener('offline', refreshLinks);
  function usePreview(img) {
    const preview = img.dataset.atlasPreview;
    if (!preview) return;
    failed.add(img.src);
    refreshLinks();
    delete img.dataset.atlasPreview;
    const link = img.closest('a[href]');
    if (link && link.href === img.src) link.href = preview;
    img.src = preview;
  }

  for (const img of document.querySelectorAll('img[data-atlas-preview]')) {
    img.addEventListener('error', () => usePreview(img), {once: true});
    if (img.complete && !img.naturalWidth) usePreview(img);
  }
})();
