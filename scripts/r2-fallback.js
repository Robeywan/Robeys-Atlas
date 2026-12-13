// Loaded with the install helper on the published site, also available offline.
(() => {
  function usePreview(img) {
    const preview = img.dataset.atlasPreview;
    if (!preview) return;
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
