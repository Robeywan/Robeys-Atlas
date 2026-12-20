// Run against the locally served Pages package only.
// node timeline/test-browser.mjs http://127.0.0.1:4385/ PATH_OUTSIDE_REPO
// Optional ATLAS_CHECK_TRIBE=1 checks the public purchase announcement once.
// ATLAS_PLAYWRIGHT and ATLAS_BROWSER work as in scripts/test-access-browser.mjs.
import assert from 'node:assert/strict'
import { mkdir, realpath } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4385/')
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use the local Atlas preview')
assert(process.argv[3], 'Supply a screenshot directory outside the repository')
const repository = await realpath(fileURLToPath(new URL('../', import.meta.url)))
const assertOutside = path => {
  const rel = relative(repository, path)
  assert(isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep), 'Screenshots belong outside the repository')
}
const output = resolve(process.argv[3])
assertOutside(output)
await mkdir(output, { recursive: true })
assertOutside(await realpath(output))
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')

const urls = {
  home: '/timeline/',
  treaty: '/timeline/treaties/nez-perce-1863/',
  guide: '/treaties/nez-perce-1863/',
  nation: '/timeline/nations/nez-perce-nimiipuu/',
  valley: '/timeline/places/wallowa-valley/',
  purchase: '/timeline/events/nez-amsaaxpa-purchase/',
  dug: '/timeline/events/dug-bar/',
  bear: '/timeline/events/bear-paw/',
  many: '/timeline/treaties/walla-walla-umatilla-1855/',
  peace: '/timeline/treaties/peace-and-friendship-1752/'
}
const tribalSource = 'https://nezperce.org/arts-events/nez-perce-tribe-purchases-148-acres-in-joseph-oregon/'
const modes = ['history', 'compare', 'routes', 'treaty', 'nation', 'place']
const captured = new Set()
const tests = [
  ['nez-perce-1863', '1863-06-09'], ['nez-1863-consent', '1867-04-17'],
  ['nez-1863-ratification', '1867-04-20'], ['nez-1863-proclamation', '1867-04-20'],
  ['dug-bar', '1877-05-31'], ['white-bird', '1877-06-17'], ['big-hole', '1877-08-09'],
  ['bear-paw', '1877-09-30'], ['leavenworth', '1877-11-26'], ['lapwai-return', '1885-06-01'],
  ['nez-amsaaxpa-purchase', '2020-12-09']
]

const pageSize = 15
const data = await fetch(new URL('/timeline/events.json', base), { redirect: 'error' })
assert(data.ok, 'Could not load the packaged Timeline index')
const events = await data.json()
assert(events.filter(e => e.date).length > 100, 'Expected the complete public chronology')
const treatyEvents = events.filter(e => Object.hasOwn(e.treaties, 'nez-perce-1863'))
const nationEvents = events.filter(e => e.nations.includes('nez-perce-nimiipuu'))
const eventSlice = (rows, number) => rows.slice((number - 1) * pageSize, number * pageSize)
const textPath = (path, number) => number === 1 ? path : path + 'page/' + number + '/'

async function journey(browser, width, javaScriptEnabled) {
  const mobile = width <= 390
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 1050 },
    isMobile: mobile, hasTouch: mobile, javaScriptEnabled, serviceWorkers: 'block' })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.setDefaultNavigationTimeout(120000)
  const errors = []
  const loc = selector => page.locator(selector)
  const reader = loc('#tl-reader')
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', response => {
    const url = new URL(response.url())
    if (url.origin === base.origin && response.status() >= 400)
      errors.push(response.status() + ' ' + url.pathname)
  })
  // Keep navigations and subresources local. The opt-in external read uses
  // a separate request, without executing any remote script or tracking code.
  await context.route('**/*', route => {
    const req = route.request()
    return new URL(req.url()).origin === base.origin && ['GET','HEAD'].includes(req.method())
      ? route.continue() : route.abort()
  })
  async function open(path) {
    const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' })
    assert(response?.ok(), 'Could not load ' + path)
    await page.waitForLoadState('load')
  }
  async function key(item, keyName = 'Enter') {
    await item.waitFor({ state: 'visible' })
    await item.focus()
    assert(await item.evaluate(el => el === document.activeElement && (el.tabIndex >= 0 || el.matches('svg a[href]'))),
      'Expected a keyboard-operable control ' + item)
    await page.keyboard.press(keyName)
  }
  const href = path => 'a[href="' + path + '"]'
  async function follow(path, scope = 'main') {
    const link = loc(scope + ' ' + href(path) + ':visible').first()
    await link.waitFor()
    assert.equal(await link.getAttribute('target'), null, 'Keep the same tab for ' + path)
    await key(link)
    await page.waitForURL(u => u.pathname === path, { waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('load')
  }
  async function audit(active = true) {
    const summary = await page.evaluate(() => {
      const ids = Array.from(document.querySelectorAll('[id]'), el => el.id)
      const seen = new Set()
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        duplicate: ids.filter(id => seen.has(id) || !seen.add(id)).slice(0, 6),
        title: document.title, h1: document.querySelectorAll('h1').length,
        unnamed: [...document.querySelectorAll('main img:not([alt])')].map(n => n.src),
        badPaths: [...document.querySelectorAll('.tc-graphic path[d]')].some(n => /NaN|Infinity|undefined/.test(n.getAttribute('d')))
      }
    })
    const here = page.url()
    assert(summary.overflow <= 1, here + ' overflows ' + width + ' by ' + summary.overflow)
    assert.deepEqual(summary.duplicate, [], 'Duplicate IDs on ' + here + ' ' + summary.duplicate)
    assert.deepEqual(summary.unnamed, [], 'Image without alternative text on ' + here)
    assert(!summary.badPaths, 'Invalid SVG on ' + here)
    assert.equal(summary.h1, 1, here)
    assert(summary.title.trim(), here)
    const nav = loc('header a.nav-timeline')
    assert.equal(await nav.count(), 1, 'A single Timeline destination on ' + here)
    assert(await nav.evaluate(el => el.previousElementSibling?.matches('a.nav-map') &&
      new URL(el.href).pathname === '/timeline/' && !el.target), 'Timeline beside The Map on ' + here)
    if (active) {
      assert.equal(await nav.getAttribute('aria-current'), 'page', here)
      const { pathname } = new URL(here)
      const canonical = await loc('link[rel=canonical]').getAttribute('href')
      assert.equal(canonical, 'https://indigenousnorthamerica.org' + pathname)
      const schemas = await loc('script[type="application/ld+json"]').allTextContents()
      assert(schemas.length && schemas.every(json => JSON.parse(json)), 'JSON-LD on ' + here)
      if (/^\/timeline\/(?:page\/\d+\/)?$/.test(pathname)) {
        assert.equal(await loc('.tl-heading, .tl-tools, .tl-credit, main [aria-label="Breadcrumb"]').count(), 0, here)
        assert.equal(await page.getByRole('heading', { level: 1, name: /Historical Timeline.*All North America/ }).count(), 1)
        assert(await loc('main h1').evaluate(el => el.offsetWidth <= 1 && el.offsetHeight <= 1), here)
        assert(await loc('#tl-text .tl-landscape-credit[href^="https://"]').isVisible(), here)
        for (const path of [urls.treaty, '/timeline/reservations/', ...(pathname === urls.home ? ['#tl-text', '#tl-notes'] : [])]) {
          assert(await loc('#tl-text nav ' + href(path)).first().isVisible(), 'Missing index link to ' + path)
        }
      } else if (pathname.startsWith(urls.home)) {
        assert(await loc('.tl-heading h1').isVisible(), here)
        assert(await loc('.tl-heading .tl-credit').isVisible(), here)
      }
    }
  }
  async function textView() {
    if (javaScriptEnabled && !/^#(?:tl-text|event-.*)$/.test(new URL(page.url()).hash)) {
      await key(loc('.tl-tools a[href="#tl-text"], #tl-text nav a[href="#tl-text"]'))
      await page.waitForURL(u => u.hash === '#tl-text')
    }
    await loc('#tl-text .tl-seq').waitFor()
    assert(!await loc('#tl-results').isVisible(), 'Only the text list should be visible')
  }
  async function textPage(path, rows, number) {
    assert.equal(new URL(page.url()).pathname, textPath(path, number))
    await textView()
    const expected = eventSlice(rows, number)
    assert.equal(await loc('#tl-text .tl-seq').getAttribute('start'), String(1 + (number - 1) * pageSize))
    const actual = await loc('#tl-text .tl-seq > li').evaluateAll(items => items.map(n => ({
      id: n.id.slice(6), date: n.querySelector('.tl-date time')?.dateTime ?? null,
      text: n.innerText, link: n.querySelector('h3 a')?.getAttribute('href')
    })))
    assert.deepEqual(actual.map(e => e.id), expected.map(e => e.id), 'Text page ' + number + ' of ' + path)
    for (const [i, row] of actual.entries()) {
      assert.equal(row.date, expected[i].date ?? null, row.id)
      if (expected[i].url !== path) assert.equal(row.link, expected[i].url, 'Permanent link for ' + row.id)
    }
    for (const [rel, target] of [['prev', number - 1], ['next', number + 1]]) {
      const links = loc('#tl-text nav.tl-pages a[rel="' + rel + '"]')
      if (target < 1 || target > Math.ceil(rows.length / pageSize)) assert.equal(await links.count(), 0)
      else {
        assert(await links.first().isVisible(), 'Missing ' + rel + ' link on ' + page.url())
        assert.equal(await links.first().getAttribute('href'), textPath(path, target) + '#tl-text')
      }
    }
    await audit()
    return actual
  }
  async function turnTextPage(path, rows, number, rel = 'next') {
    const link = loc('#tl-text nav.tl-pages a[rel="' + rel + '"]').first()
    assert.equal(await link.getAttribute('target'), null)
    await key(link)
    await page.waitForURL(u => u.pathname === textPath(path, number) && u.hash === '#tl-text')
    await page.waitForLoadState('load')
    return textPage(path, rows, number)
  }
  async function legacyLink() {
    const number = Math.floor(treatyEvents.findIndex(e => e.id === 'dug-bar') / pageSize) + 1
    assert(number > 1, 'Legacy fragment should target a later page')
    const hash = '#event-dug-bar'
    await page.goto(new URL(urls.treaty + hash, base).href, { waitUntil: 'domcontentloaded' })
    if (!javaScriptEnabled) {
      const link = loc('a.tl-forward:target')
      assert.equal(await link.getAttribute('href'), textPath(urls.treaty, number) + hash)
      await key(link)
    }
    await page.waitForURL(u => u.pathname === textPath(urls.treaty, number) && u.hash === hash)
    await textPage(urls.treaty, treatyEvents, number)
    assert(await loc('#tl-text .tl-seq > #event-dug-bar:target').isVisible())
  }
  async function locateTextEvent(path, rows, id) {
    const target = Math.floor(rows.findIndex(e => e.id === id) / pageSize) + 1
    assert(target > 0, 'Event missing from public data ' + id)
    await textPage(path, rows, 1)
    for (let n = 2; n <= target; ++n) await turnTextPage(path, rows, n)
    assert(await loc('#tl-text .tl-seq > #event-' + id).isVisible(), 'Could not reach ' + id + ' by keyboard')
  }
  async function verifyChronology() {
    const rows = await textPage(urls.treaty, treatyEvents, 1)
    const last = Math.ceil(treatyEvents.length / pageSize)
    for (let n = 2; n <= last; ++n) rows.push(...await turnTextPage(urls.treaty, treatyEvents, n))
    let position = -1
    for (const [id, date] of tests) {
      const found = rows.findIndex(row => row.id === id)
      assert(found > position, 'Missing or misplaced ' + id)
      assert.equal(rows[found].date, date, 'Incorrect date for ' + id)
      position = found
    }
    const text = id => rows.find(row => row.id === id).text
    assert.match(text('dug-bar'), /Snake River/)
    assert.match(text('bear-paw'), /Miles/)
    assert.match(text('nez-amsaaxpa-purchase'), /ownership|purchase/i)
    for (let n = last - 1; n > 0; --n) await turnTextPage(urls.treaty, treatyEvents, n, 'prev')
  }
  async function source() {
    const anchor = loc('main ' + href(tribalSource)).first()
    await anchor.waitFor()
    assert.match(await anchor.innerText(), /Nez Perce Tribe|148 Acres/i)
    if (!mobile && !javaScriptEnabled && process.env.ATLAS_CHECK_TRIBE === '1') {
      const response = await fetch(tribalSource, { signal: AbortSignal.timeout(25000) })
      assert(response.ok, 'Tribal announcement returned ' + response.status)
      assert.match(await response.text(), /December 9, 2020/i)
      console.log('Tribal announcement', response.status)
    }
  }
  async function staticReading() {
    await follow(urls.treaty)
    await audit()
    await verifyChronology()
    await locateTextEvent(urls.treaty, treatyEvents, 'dug-bar')
    await follow(urls.dug, '#tl-text')
    await audit()
    assert.match(await loc('main').innerText(), /May 31, 1877/i)
    assert(await loc('.tl-notes a[href^="https://nezperce.org/"]').count() > 0)
    const part = Math.floor(events.findIndex(e => e.id === 'dug-bar') / pageSize) + 1
    const jump = textPath(urls.home, part) + '#event-dug-bar'
    await key(loc('#tl-text ' + href(jump)))
    await page.waitForURL(u => u.pathname + u.hash === jump)
    await textPage(urls.home, events, part)
    assert(await loc('#event-dug-bar:target').isVisible(), 'The continental chronology targets Dug Bar')
    await page.goBack()
    assert.equal(new URL(page.url()).pathname, urls.dug)
    await follow(urls.treaty)
    await locateTextEvent(urls.treaty, treatyEvents, 'bear-paw')
    await follow(urls.bear, '#tl-text')
    await audit()
    assert.match(await loc('#tl-text .tl-seq > #event-bear-paw').innerText(), /September 30, 1877.*October 5, 1877/is)
    await follow(urls.nation)
    await audit()
    await locateTextEvent(urls.nation, nationEvents, 'nez-amsaaxpa-purchase')
    await follow(urls.purchase, '#tl-text')
    await audit()
    await source()
    await follow(urls.valley)
    await audit()
    assert(await loc('#tl-text .tl-seq > #event-nez-amsaaxpa-purchase').isVisible())
    await follow(urls.treaty, '#tl-text')
    await follow(urls.guide, '#tl-text')
    await audit(false)
    assert.match(await loc('h1').innerText(), /1863/)
    await follow(urls.treaty, '[data-tl-link]')
    await follow('/timeline/routes/', '#tl-text')
    await audit()
    assert.match(await loc('main').innerText(), /schematic/i)
    assert.match(await loc('main').innerText(), /Colville/)
    assert.match(await loc('main').innerText(), /Canada/)
  }
  async function modernReference() {
    const outline = '/timeline/reservations/2445r/'
    const place = '/timeline/places/nez-perce-reservation/'
    await open('/timeline/reservations/')
    await audit()
    const link = loc('main ' + href(outline))
    assert.equal(await link.count(), 1)
    assert.match(await link.innerText(), /Nez Perce Reservation/i)
    const entries = loc('#tl-reserves li:visible a')
    assert(await entries.count() > 1, 'Browsable reservation directory')
    if (javaScriptEnabled) {
      const search = loc('#tl-reserve-filter')
      await search.fill('Nez Perce')
      await page.waitForFunction(() => document.querySelectorAll('#tl-reserves li:not([hidden])').length === 1)
      assert.equal(await entries.count(), 1)
      assert(await link.isVisible(), 'Filter retains the expected reservation')
    }
    await follow(outline)
    await audit()
    const graphic = loc('.tl-outline svg')
    await graphic.waitFor()
    const geometry = graphic.locator('path[fill-rule="evenodd"]')
    assert(await geometry.evaluate(p => p.getAttribute('d').trim() &&
      !/NaN|Infinity|undefined/.test(p.getAttribute('d')) && p.getBoundingClientRect().width > 0 &&
      p.getBoundingClientRect().height > 0), 'Reservation outline has visible geometry')
    assert(await loc('main ' + href(place)).first().isVisible(), 'Current reservation reference')
    const compareURL = urls.treaty + '?mode=compare'
    const compareLink = loc('main ' + href(compareURL)).first()
    assert.equal(await compareLink.getAttribute('target'), null)
    await key(compareLink)
    await page.waitForURL(u => u.pathname + u.search === compareURL)
    await page.waitForLoadState('load')
    if (javaScriptEnabled) {
      await ready()
      assert.equal(await modeButton('compare').getAttribute('aria-pressed'), 'true')
    } else await textPage(urls.treaty, treatyEvents, 1)
  }
  async function homeMap() {
    const nav = loc('header a.nav-timeline')
    await nav.waitFor()
    assert(await nav.evaluate(el => el.previousElementSibling?.matches('a.nav-map') &&
      !el.target && new URL(el.href).pathname === '/timeline/'))
    assert.equal(await nav.count(), 1)
    const map = loc('#region-map')
    await map.waitFor()
    const initial = await map.getAttribute('viewBox')
    const idaho = map.locator('[data-map-region="US-ID"]')
    assert(await idaho.evaluate(el => new URL(el.getAttribute('href'), document.baseURI).pathname === '/regions/us-id/'))
    if (javaScriptEnabled) {
      await key(map, '=')
      assert.notEqual(await map.getAttribute('viewBox'), initial)
      await key(map, '0')
      assert.equal(await map.getAttribute('viewBox'), initial)
      await key(idaho)
      await page.waitForURL(u => u.searchParams.get('place') === 'US-ID')
      await loc('#map-results-list').waitFor()
      assert.equal(await loc('#map-results-list > li').count(), 20)
      assert.equal(await loc('#map-results [role="tab"][aria-selected="true"]').innerText(), 'Tribes')
      assert.equal(await loc('#map-results [role="tab"][data-map-tab="Treaties"]').count(), 1)
      assert(await map.isVisible())
    }
    await key(nav)
    await page.waitForURL(u => u.pathname === urls.home)
    await page.waitForLoadState('load')
    await audit()
    assert.match(await loc('h1').innerText(), /All North America/i)
  }
  async function ready() {
    await loc('.tc-stage').waitFor()
    await reader.waitFor()
    await page.waitForFunction(() => document.querySelector('#tl-reader')?.innerText.trim().length > 0)
  }
  function modeButton(mode) {
    return loc('.tl-modes button[data-mode="' + mode + '"]')
  }
  async function mode(mode) {
    const button = modeButton(mode)
    assert.equal(await button.count(), 1, 'Exactly one ' + mode + ' mode')
    await key(button)
    await page.waitForURL(u => u.searchParams.get('mode') === mode ||
      (mode === 'history' && !u.searchParams.has('mode')))
  }
  // Measure both panels in one frame. Keyboard scrolling or a loading image
  // can change the viewport offset between two Playwright protocol calls.
  async function panelGeometry() {
    const boxes = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return ['.tc-root', '#tl-reader'].map(selector => {
        const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect()
        return { x, y, width, height }
      })
    })
    assert(boxes.every(b => b.width > 0 && b.height > 0), JSON.stringify(boxes))
    return boxes
  }
  async function screenshot(name) {
    await audit()
    if (mobile) {
      const [map, panel] = await panelGeometry()
      assert(panel.y >= map.y + map.height - 2, 'Reading panel follows map on mobile ' + JSON.stringify({name,map,panel}))
      return
    }
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.querySelectorAll('.tc-graphic image')].map(el => {
        const image = new Image()
        image.src = el.getAttribute('href')
        return image.decode()
      }))
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const box = document.querySelector('#tl-app').getBoundingClientRect()
      window.scrollTo({ top: Math.max(0, box.top + scrollY - 80), behavior: 'instant' })
    })
    const [map, panel] = await panelGeometry()
    assert(panel.x >= map.x + map.width - 2, 'Reading panel to the right of desktop map')
    assert(!/Unavailable/i.test(await loc('.tc-status').innerText()))
    const file = String(modes.indexOf(name) + 1).padStart(2, '0') + '-' + name + '.png'
    await page.screenshot({ path: join(output, file), animations: 'disabled' })
    captured.add(name)
  }
  async function compare() {
    await mode('compare')
    const divider = loc('.tc-range')
    for (const year of [1855, 1863]) await loc('.tc-area-' + year + ' path').waitFor()
    await loc('.tc-stream').first().waitFor()
    const pin = loc('.tc-pin[data-place="wallowa-valley"]')
    await pin.waitFor()
    assert.match(await pin.getAttribute('aria-label'), /Wallowa Valley/i)
    const start = Number(await divider.inputValue())
    await key(divider, 'ArrowRight')
    assert(Number(await divider.inputValue()) > start, 'Keyboard moves the divider')
    await key(divider, 'ArrowLeft')
    for (const year of [1855, 1863]) {
      await key(loc('.tc-compare button[aria-label="Show ' + year + ' outline"]'))
      await loc('.tc-area-' + year + ' path').waitFor()
      await loc('.tc-area-' + (year === 1855 ? 1863 : 1855)).waitFor({ state: 'detached' })
    }
    await key(loc('.tc-compare button[aria-label="Compare both outlines"]'))
    await divider.waitFor()
    const map = loc('.tc-stage')
    const initial = await loc('.tc-graphic image').getAttribute('width')
    await key(map, '=')
    await page.waitForFunction(w => document.querySelector('.tc-graphic image').getAttribute('width') !== w, initial)
    await key(map, '0')
    await page.waitForFunction(w => document.querySelector('.tc-graphic image').getAttribute('width') === w, initial)
    await key(loc('.tc-layers summary'))
    const recent = page.getByRole('checkbox', {name:'2024 Census reservation outline'})
    assert(!await recent.isChecked())
    await key(recent,'Space')
    const reference = loc('.tc-census-boundary[data-geoid="2445R"]')
    await reference.waitFor()
    assert.equal(await reference.getAttribute('clip-path'), null)
    assert(await loc('.tc-legend').getByText('2024 Census reference').isVisible())
    await key(recent,'Space')
    await reference.waitFor({state:'detached'})
    const modern = page.getByRole('checkbox', { name: 'Present-day borders' })
    const initialState = await modern.isChecked()
    for (const enabled of [!initialState, initialState]) {
      await key(modern, 'Space')
      assert.equal(await modern.isChecked(), enabled)
      await loc('.tc-border').first().waitFor({ state: enabled ? 'attached' : 'detached' })
    }
    await key(loc('.tc-layers summary'))
    await screenshot('compare')
  }
  async function event(id) {
    await page.waitForURL(u => u.searchParams.get('event') === id)
    await ready()
  }
  async function noInheritedMap(path) {
    await open(path)
    await audit()
    if (javaScriptEnabled) await ready()
    await textView()
    const text = await loc('#tl-text').innerText()
    if (path === urls.many) {
      for (const nation of ['Cayuse', 'Umatilla', 'Walla Walla']) assert(text.includes(nation))
    } else {
      assert.match(text, /Mi.kma/i)
      assert.match(text, /Simon/)
    }
    assert.equal(await loc('#event-dug-bar,#event-bear-paw,#event-nez-amsaaxpa-purchase').count(), 0)
    if (!javaScriptEnabled) return
    for (const name of ['compare','routes']) {
      const button = modeButton(name)
      if (await button.isEnabled() && await button.getAttribute('aria-disabled') !== 'true') await mode(name)
      assert.equal(await loc('.tc-graphic .tc-route,.tc-area-1855,.tc-area-1863,.tc-divider').count(), 0)
      assert.equal(await loc('.tc-pin[data-place="dug-bar"],.tc-pin[data-place="bear-paw"]').count(), 0)
      // The Walla Walla council can legitimately appear in multiple histories.
      const relevant = await reader.innerText()
      assert.doesNotMatch(relevant, /Dug Bar|Bear Paw|Nimiipuu journeys|Wallowa Valley/i)
      if (path === urls.peace) assert.doesNotMatch(relevant, /Nimiipuu|Nez Perce/i)
      assert(relevant.trim().length > 0)
    }
  }
  async function search(term) {
    await loc('#tl-search').fill(term)
    await key(loc('#tl-search'))
    await page.waitForURL(u => u.searchParams.get('q') === term ||
      (term === 'Wallowa Valley' && u.searchParams.get('place') === 'wallowa-valley'))
    const count = await loc('#tl-items ol > li').count()
    assert(count > 0 && count <= pageSize, 'Search ' + term)
  }
  async function filter(values) {
    const details = loc('#tl-filters')
    if (await details.getAttribute('open') === null) await key(details.locator('summary'))
    for (const [name, value] of Object.entries(values)) {
      const control = loc('#tl-' + name)
      if (['from', 'to'].includes(name)) await control.fill(value)
      else await control.selectOption(value)
    }
    await key(details.locator('button'))
    await page.waitForURL(u => Object.entries(values).every(([k, v]) => u.searchParams.get(k) === v ||
      (u.pathname === '/timeline/' + (k === 'treaty' ? 'treaties' : k + 's') + '/' + v + '/')))
    if (await details.getAttribute('open') !== null) await key(details.locator('summary'))
  }
  async function results(rows, number, turned = false) {
    const params = new URL(page.url()).searchParams
    assert.equal(params.get('page'), number === 1 ? null : String(number), 'Page in ' + page.url())
    await loc('#tl-results').waitFor()
    assert(!await loc('#tl-text .tl-seq').isVisible(), 'Avoid duplicate lists in the interactive view')
    const cards = loc('#tl-items ol > li')
    const expected = eventSlice(rows, number)
    assert.equal(await loc('#tl-items ol').getAttribute('start'), String(1 + (number - 1) * pageSize))
    assert.equal(await loc('#tl-page-label').innerText(), 'Page ' + number + ' of ' + Math.ceil(rows.length / pageSize))
    assert.deepEqual(await cards.evaluateAll(items => items.map(item => [
      item.querySelector('button[data-event]')?.dataset.event, item.querySelector('a')?.getAttribute('href')
    ])), expected.map(e => [e.id, e.url]), 'Loaded only the expected records on ' + page.url())
    if (turned) {
      assert(await loc('#tl-result-title').evaluate(el => el === document.activeElement),
        'Page changes put focus on the results heading')
      assert.equal(await cards.first().locator('button').getAttribute('aria-current'), 'true')
    }
    for (const [id, available] of [['prev', number > 1], ['next', number * pageSize < rows.length]]) {
      const control = loc('#tl-' + id + '-page')
      assert.equal(await control.isVisible() && await control.isEnabled(), available, id + ' on ' + page.url())
      if (available) {
        // Compare both edges in one layout snapshot, even during smooth scrolling.
        const gap = await control.evaluate(button => button.getBoundingClientRect().top -
          document.querySelector('#tl-items ol > li:last-child').getBoundingClientRect().bottom)
        assert(gap >= -1, 'Pagination controls follow the last record')
      }
    }
    await audit()
  }
  async function turnPage(direction, rows, number) {
    await key(loc('#tl-' + direction + '-page'))
    await page.waitForURL(u => u.searchParams.get('page') === (number === 1 ? null : String(number)))
    await results(rows, number, true)
  }
  async function checkPagination() {
    const skip = loc('main > .tl-skip[href="#tl-text"]')
    if (javaScriptEnabled) await ready()
    await key(skip)
    await page.waitForURL(u => u.hash === '#tl-text')
    await textPage(urls.home, events, 1)
    if (!javaScriptEnabled) {
      await turnTextPage(urls.home, events, 2)
      await turnTextPage(urls.home, events, 1, 'prev')
      return
    }
    await key(loc('#tl-text .tl-return'))
    await page.waitForURL(u => u.hash === '#tl-app')
    await open(urls.home + '?area=US-ID')
    await ready()
    await audit()
    assert.equal(await loc('#tl-map-region').inputValue(), 'US-ID')
    await key(loc('#tl-all-regions'))
    await page.waitForURL(u => u.pathname === urls.home && !u.searchParams.has('area'))
    await ready()
    await results(events, 1)
    await turnPage('next', events, 2)
    await page.goBack()
    await results(events, 1)
    await page.goForward()
    await results(events, 2)
    await page.reload()
    await ready()
    await results(events, 2)
    // Playback moves one event at a time even at a page boundary.
    await key(loc('#tl-back'))
    await event(events[pageSize - 1].id)
    await results(events, 1)
    await key(loc('#tl-next'))
    await event(events[pageSize].id)
    await results(events, 2)
    await turnPage('prev', events, 1)
    await turnPage('next', events, 2)
    // Apply a bounded range from the second page. This must start a fresh
    // list and include events that overlap the chosen year.
    const year = '1877'
    const matches = events.filter(e => e.date && e.date.slice(0, 4) <= year &&
      (e.end || e.date).slice(0, 4) >= year)
    assert(matches.length > pageSize, 'Need at least two filtered pages')
    await filter({ from: year, to: year })
    await results(matches, 1)
    for (let n = 2; n <= Math.ceil(matches.length / pageSize); ++n) {
      await turnPage('next', matches, n)
      for (const name of ['from', 'to']) assert.equal(new URL(page.url()).searchParams.get(name), year)
    }
    await key(loc('#tl-reset'))
    await results(events, 1)
  }
  const current = () => new URL(page.url()).searchParams.get('event')
  const selectEvent = async (id, scope = '#tl-reader') => {
    await key(loc(scope + ' button[data-event="' + id + '"]').first())
    await event(id)
    assert.equal(await loc('#tl-steps [aria-current=true]').getAttribute('data-event'), id)
  }
  async function playback() {
    await loc('#tl-speed').selectOption('4')
    const initial = await loc('#tl-slider').inputValue()
    await key(loc('#tl-play'))
    assert.match(await loc('#tl-play').innerText(), /pause/i)
    await page.waitForFunction(n => document.getElementById('tl-slider').value !== n, initial)
    await key(loc('#tl-play'))
    assert.match(await loc('#tl-play').innerText(), /play/i)
    const paused = current()
    await key(loc('#tl-back'))
    assert.notEqual(current(), paused)
    await key(loc('#tl-next'))
    assert.equal(current(), paused)
    await key(loc('#tl-restart'))
    assert.equal(await loc('#tl-slider').inputValue(), '0')
    await key(loc('#tl-slider'), 'ArrowRight')
    assert.equal(await loc('#tl-slider').inputValue(), '1')
    await loc('#tl-year').selectOption('1877')
    assert.match(await reader.locator('time').first().getAttribute('datetime'), /^1877/)
  }
  async function interactive() {
    await ready()
    assert.equal(await modeButton('history').getAttribute('aria-pressed'), 'true')
    assert.equal(await loc('.tl-modes button').count(), 6)
    assert.equal(await loc('#tl-treaty').inputValue(), '')
    assert.equal(await loc('#tl-nation').inputValue(), '')
    assert.equal(await loc('#tl-place').inputValue(), '')
    await search(mobile ? 'Nimiipuu' : 'Nez Perce')
    await filter({ treaty: 'nez-perce-1863', from: '1863', to: '1867' })
    assert.equal(await loc('#tl-items ' + href(urls.treaty)).count(), 1)
    await key(loc('#tl-reset'))
    for (const id of ['search','treaty','nation','place','region','type','from','to'])
      assert.equal(await loc('#tl-' + id).inputValue(), '')
    await search('Nimiipuu')
    await filter({ treaty: 'nez-perce-1863' })
    await follow(urls.treaty, '#tl-items')
    await ready()
    await results(treatyEvents, 1)
    assert.equal(await loc('#tl-treaty').inputValue(), 'nez-perce-1863')
    assert.equal(await reader.locator('time').first().getAttribute('datetime'), '1863-06-09')
    assert.match(await reader.locator('.tl-date').first().innerText(), /signing/i)
    await loc('.tc-area-1863 path').waitFor()
    await screenshot('history')
    await compare()
    assert.match(await reader.innerText(), /1859.*1867/s)
    await mode('treaty')
    assert((await reader.locator('.tl-articles > li').count()) >= 10)
    assert((await reader.locator('.tl-notes a').count()) > 0)
    await screenshot('treaty')
    await mode('nation')
    assert((await reader.locator(href(urls.nation)).count()) > 0)
    await screenshot('nation')
    await mode('routes')
    await loc('.tc-graphic .tc-route').first().waitFor({ state: 'attached' })
    await selectEvent('dug-bar')
    assert.match(await reader.locator('h2').innerText(), /Dug Bar/)
    assert.equal(await reader.locator('time').first().getAttribute('datetime'), '1877-05-31')
    await loc('.tc-pin[data-place="dug-bar"][aria-current="location"]').waitFor()
    await screenshot('routes')
    const copied = page.url()
    await page.reload()
    await ready()
    assert.equal(page.url(), copied)
    assert.equal(await modeButton('routes').getAttribute('aria-pressed'), 'true')
    assert.match(await reader.locator('h2').innerText(), /Dug Bar/)
    for (const id of ['white-bird','weippe','big-hole','yellowstone-crossing','bear-paw']) await selectEvent(id)
    assert.match(await reader.locator('h2').innerText(), /Bear Paw/)
    await page.goBack()
    await event('yellowstone-crossing')
    assert.match(await reader.locator('h2').innerText(), /Yellowstone/)
    await page.goForward()
    await event('bear-paw')
    assert.match(await reader.locator('h2').innerText(), /Bear Paw/)
    for (const id of ['canada-refuge','vancouver-imprisonment','leavenworth','lapwai-return','nespelem-return'])
      await selectEvent(id)
    assert.match(await reader.innerText(), /Colville/)
    await mode('place')
    await search('Wallowa Valley')
    assert.equal(await loc('#tl-place').inputValue(), 'wallowa-valley')
    await selectEvent('nez-amsaaxpa-purchase', '#tl-items')
    assert.match(await reader.innerText(), /ownership.*unchanged/is)
    assert.equal(await reader.locator('time').first().getAttribute('datetime'), '2020-12-09')
    assert(await reader.locator(href(tribalSource)).count() >= 1)
    await screenshot('place')
    const purchaseLink = page.url()
    await open(purchaseLink)
    await ready()
    assert.equal(await loc('#tl-place').inputValue(), 'wallowa-valley')
    assert.equal(await loc('#tl-treaty').inputValue(), 'nez-perce-1863')
    assert.match(await reader.locator('h2').innerText(), /148 acres/i)
    await follow(urls.purchase, '#tl-reader')
    await source()
    await follow(urls.valley, '#tl-text')
    await ready()
    await textView()
    await audit()
    assert(await loc('#tl-text .tl-seq > #event-nez-amsaaxpa-purchase').isVisible())
    await follow(urls.treaty, '#tl-text')
    await ready()
    await playback()
    await verifyChronology()
    await follow(urls.guide, '#tl-text')
    await audit(false)
    await follow(urls.treaty, '[data-tl-link]')
    await ready()
    await follow(urls.nation, '#tl-text')
    await ready()
    assert.equal(await loc('#tl-nation').inputValue(), 'nez-perce-nimiipuu')
    await locateTextEvent(urls.nation, nationEvents, 'nez-amsaaxpa-purchase')
  }

  try {
    await open('/')
    await homeMap()
    await checkPagination()
    if (javaScriptEnabled) await interactive()
    else await staticReading()
    await legacyLink()
    await modernReference()
    for (const route of [urls.many, urls.peace]) await noInheritedMap(route)
    assert.deepEqual([...new Set(errors)], [])
    console.log({ width, javaScriptEnabled, result: 'pass' })
  } catch (error) {
    console.error({ width, javaScriptEnabled, url: page.url(), errors: errors.slice(0, 8),
      cause: error.stack?.slice(0, 500) })
    throw error
  } finally {
    await context.close()
  }
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
try {
  for (const width of [1440, 390, 320]) {
    for (const enabled of [true, false]) await journey(browser, width, enabled)
  }
  assert.equal(captured.size, 6)
  console.log('Six Timeline views saved in', output)
} finally {
  await browser.close()
}
