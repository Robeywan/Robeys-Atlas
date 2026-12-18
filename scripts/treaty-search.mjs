// Shared by a full rebuild and the publication pass over older listing snapshots.
import assert from 'node:assert/strict';

const listings = /^treaties\/(?:records\/)?(?:page\/\d+\/)?index\.html$/;
export function treatySearch(html, name) {
  if (!listings.test(name) || html.includes('id="treaty-search"')) return html;
  const start = '<div class="treaty-controls">';
  const clean = html.replace(/<nav class="treaty-pagination" aria-label="Treaty guides by title">[^]*?<\/nav>/,'');
  const marker = clean.indexOf(start);
  const cards = clean.indexOf('<article class="treaty-card"',marker);
  const end = clean.indexOf('</section>',cards);
  assert(marker > 0 && cards > marker && end > cards, 'Unknown treaty list structure '+name);
  const controls = clean.slice(marker,cards);
  const range = controls.match(/<p>Showing [^<]+<\/p>/)?.[0];
  assert(range && controls.includes('Treaty collections') && clean.slice(cards,end).includes('Treaty pages'),name);
  const form = '<form role="search" id="treaty-finder" hidden>' +
    '<label for="treaty-search">Search treaties</label>' +
    '<div><input id="treaty-search" type="search" name="q" maxlength="160" placeholder="Name, nation, year or place" aria-describedby="treaty-help" aria-controls="treaty-results">' +
    '<button type="submit">Search</button><button type="button" id="treaty-clear">Clear</button></div>' +
    '<p id="treaty-help">Search all study guides and treaty records.</p></form>';
  const additions = '<p id="treaty-status" role="status" tabindex="-1" aria-atomic="true"></p>' +
    '<div id="treaty-results" hidden></div>' +
    '<nav id="treaty-steps" class="treaty-pagination" aria-label="Search results pages" hidden>' +
    '<button id="treaty-prev" type="button">Previous</button><span></span>' +
    '<button id="treaty-next" type="button">Next</button></nav>';
  return (clean.slice(0,marker)+controls.replace(range,'')+form+additions+
    '<div id="treaty-browse">'+range+clean.slice(cards,end)+'</div>'+clean.slice(end))
    .replace('</head>','<link rel="stylesheet" href="/treaties/search.css"><script defer src="/treaties/search.js"></script></head>');
}

export function treatyCatalog(source) {
  const {guides, records, pageSize} = JSON.parse(source);
  assert.equal(pageSize,10);
  const items = [...guides,...records].map(item=>{
    const u = new URL(item.url);
    assert(u.origin==='https://indigenousnorthamerica.org' && /^\/treaties\/(?:records\/)?[a-z0-9-]+\/$/.test(u.pathname),item.url);
    const {name,region,date,parties,documentType,catalogueId,summary,directoryProfiles} = item;
    const related = Object.values(directoryProfiles||{}).flat().map(p=>p.name);
    return {path:u.pathname,name,region,date,parties,documentType,catalogueId,summary,related};
  });
  assert.equal(new Set(items.map(i=>i.path)).size,items.length);
  return JSON.stringify(items)+'\n';
}

export function checkTreatyListing(name,html){
  if(!listings.test(name))return;
  assert(html.includes('id="treaty-search"')&&!html.includes('Treaty titles beginning')&&!html.includes('Treaty guides by title'),name);
  const cards=html.match(/data-treaty-card/g)?.length;
  assert(cards>0 && cards<=10,name);
  const pages=html.match(/<span>Page (\d+) of (\d+)<\/span>/);
  assert(pages && html.lastIndexOf('aria-label="Treaty pages"')>html.lastIndexOf('data-treaty-card'),name);
  assert.equal(/rel="next"[^>]*>Next<\/a>/.test(html),+pages[1]<+pages[2],name);
}
