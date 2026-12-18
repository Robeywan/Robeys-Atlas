import assert from 'node:assert/strict'

// The Study Guides alias shares the same controls and complete HTML list.
// People already has crawlable links below the results on every collection page.
export function collectionPaging(html, name) {
  const studies = /^(?:study-guides|reading-leads)\/index\.html$/.test(name)
  const people = /^famous-people\/(?:women\/|men\/)?(?:page\/\d+\/)?index\.html$/.test(name)
  if ((!studies && !people) || html.includes('data-collection-pages')) return html

  if (studies) {
    // Without the enhancement all entries are visible, so leave this hidden.
    const pager = '<nav data-collection-pages hidden aria-label="Study guide pages after results">' +
      '<button type="button" data-study-step="-1">Previous</button>' +
      '<span></span><button type="button" data-study-step="1">Next</button></nav>'
    html = html.replace('data-study-status role=', 'data-study-status tabindex="-1" role=')
      .replace('</article></main>', pager + '</article></main>')
      .replace(/study-guides-browse\.js(?:\?v=[\w-]+)?"/, 'study-guides-browse.js?v=paging-1"')
  } else {
    html = html.replace('<nav class="people-pages"', '<nav data-collection-pages class="people-pages"')
      .replace(/famous-people-search\.js(?:\?v=[\w-]+)?"/, 'famous-people-search.js?v=paging-1"')
  }
  assert(html.includes('data-collection-pages') && html.includes('.js?v=paging-1"'),
    'Check collection pagination template in ' + name)
  const base = '../'.repeat(name.split('/').length - 1)
  return html.replace('</head>', '<link rel="stylesheet" href="' + base +
    'assets/collection-paging.css?v=1"></head>')
}
