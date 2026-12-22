// node scripts/test-r2-media.mjs LOCAL_URL PACKAGE_DIRECTORY
// Serve original bytes only for exact versioned URLs in the verified manifest.
// Do not contact Cloudflare or third parties. r2-online.mjs checks the real host.
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2])
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname) &&
  ['http:', 'https:'].includes(base.protocol) && !base.username && !base.password, 'Local Atlas preview only')
assert(process.argv[3], 'Supply the packaged Atlas folder')
const dest = resolve(process.argv[3])
const load = name => JSON.parse(readFileSync(join(dest, name + '.json'), 'utf8'))
const { local, origin } = load('summary')
assert.equal(origin, 'https://media.robeys-atlas.workers.dev')
const items = load('items'), changed = load('changed')
const moved = new Map(items.map(row => [row.name, row]))
const remote = new Map(items.map(row => [row.url, row]))
assert.equal(remote.size, items.length)
assert.equal(Boolean(local), !items.length)
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const axe = readFileSync(process.env.ATLAS_AXE || '.wcag/node_modules/axe-core/axe.min.js')
assert.equal(sha(axe), '29348999450cdf2849a8e70b7912fc2da85a849da39c0d0d5394f51d4a9ed95c',
  'Expected axe-core 4.14.1')
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const url = path => new URL(path, base).href
const preview = row => url('/' + row.card)
const asset = name => {
  if (local) return { name, url: url('/' + name), card: name }
  const row = moved.get(name)
  assert(row, 'Missing verified media ' + name)
  return row
}
const homeMap = asset('assets/indigenous-american-nations-16th-century-2024.jpg')
const historic = asset('assets/historical-maps/nez-perce-wallowa-1873.jpg')
const cherokee = asset('assets/historical-maps/cherokee-kitchin-1760.jpg')
const nez = '/nations/nez-perce-nimiipuu/'
const mapSelector = '#historical-nez-perce-wallowa-1873'
const sample = () => {
  if (local) return { path: nez, row: asset('assets/profile-visuals/p100-nimiipuu-place-history-locator.jpg'), index: 0 }
  // Use the first eligible in-text photo on a multi-image profile. Keep it among
  // the first four content images so the first-visit cache budget includes it.
  for (const [name, hits] of Object.entries(changed)) {
    if (!/^nations\/[\w-]+\/index\.html$/.test(name)) continue
    const candidates = hits.map(path => moved.get(path)).filter(row =>
      row && row.name === row.card && row.name.startsWith('assets/profile-visuals/'))
    if (!candidates.length) continue
    const html = readFileSync(join(dest, 'pages', name), 'utf8')
    const images = [...html.matchAll(/<figure\b[^>]*\bprofile-reading-image\b[^>]*>\s*(<img\b[^>]*>)/gi)]
    if (images.length < 2) continue
    for (const row of candidates) {
      const index = images.findIndex(m => m[1].includes('src="' + row.url + '"'))
      if (index < 0 || (html.slice(0, images[index].index).match(/<img\b/gi) || []).length >= 5) continue
      return { path: '/' + name.replace(/index\.html$/, ''), row, index }
    }
  }
  assert.fail('Expected a new Directory photo with a same-path preview')
}
const photo = sample()
const portrait = items.find(row => /^assets\/famous-people\/[a-z0-9-]+\.jpg$/.test(row.name))
const portraitFile = portrait && Object.entries(changed).find(([file, assets]) =>
  /^famous-people\/[a-z0-9-]+\/index\.html$/.test(file) && assets.includes(portrait.name))?.[0]
if (portrait) assert(portraitFile, 'Missing profile for portrait ' + portrait.name)
for (const row of [homeMap, historic, cherokee, photo.row]) {
  assert.equal(row.card, row.name)
  const size = statSync(join(dest, 'pages', row.card)).size
  assert(size > 0 && (local || size < row.bytes), 'Expected a smaller local image for ' + row.name)
}
const manual = new Set()
const totals = { local, served: 0, blocked: 0, zoom: 0, maps: 0, photos: 0, offline: 0, scans: 0 }
const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
const settle = page => page.evaluate(() => new Promise(resolve => {
  // Chromium can suspend animation frames on an unfocused tab after an image
  // popup closes. A repaint or a short timer can both complete this wait.
  const timer = setTimeout(resolve, 250)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clearTimeout(timer)
    resolve()
  }))
}))

async function scan(page, scope) {
  await settle(page)
  if (!await page.evaluate(() => Boolean(window.axe))) await page.evaluate(axe.toString('utf8'))
  const report = await page.evaluate(async selector => {
    const el = document.querySelector(selector)
    if (!el?.getClientRects().length) throw Error('Missing scan scope ' + selector)
    const data = await window.axe.run(el, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      resultTypes: ['violations', 'incomplete']
    })
    return { passes: data.passes.length, manual: data.incomplete.map(r => r.id),
      errors: data.violations.map(r => [r.id, r.nodes.slice(0, 3).map(n => n.target)]) }
  }, scope)
  assert(report.passes > 0, scope)
  for (const rule of report.manual) manual.add(rule)
  assert.deepEqual(report.errors, [], scope + ' ' + JSON.stringify(report.errors))
  totals.scans++
}

async function decoded(image, expected) {
  await image.scrollIntoViewIfNeeded()
  await image.evaluate(async (img, src) => {
    if (!img.alt.trim()) throw Error('Missing image alternative')
    if (img.src !== src || !img.complete) {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Did not load ' + src + ' (saw ' + img.src + ')')), 12000)
        const ready = () => {
          if (img.src !== src || !img.complete) return
          clearTimeout(timer)
          img.removeEventListener('load', ready)
          resolve()
        }
        img.addEventListener('load', ready)
        ready()
      })
    }
    await img.decode()
    if (img.currentSrc !== src || img.naturalWidth < 2 || img.naturalHeight < 2) throw Error('Bad image ' + src)
  }, expected)
  assert(await image.isVisible())
}

async function openPage(page, path, waitUntil = 'load') {
  const response = await page.goto(url(path), { waitUntil })
  assert(response.ok() && page.url() === url(path), path)
  assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
}

// Without scripts the full image can fail before there is a listener. The
// labeled local link should still work using only the browser's navigation.
async function noScript(page, image, row, blocked) {
  const target = page.locator('noscript a[href="/' + row.card + '"]').first()
  assert(await target.isVisible() && (await target.innerText()).trim(), 'Missing local no-script link ' + row.card)
  assert((await image.getAttribute('alt'))?.trim(), 'Missing alternative for ' + row.name)
  await target.focus()
  assert(await target.evaluate(el => el === document.activeElement))
  if (blocked) {
    const offline = await page.context().newPage()
    try {
      const response = await offline.goto(await target.evaluate(el => el.href))
      assert(response.ok() && offline.url() === preview(row))
      assert(await offline.evaluate(() => document.images[0]?.naturalWidth > 0), 'Unreadable local image ' + row.card)
    } finally { await offline.close() }
  }
}
async function checkWidth(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'Overflow at ' + page.viewportSize().width + 'px ' + page.url())
}

async function profile(page, blocked, js) {
  const { row, index } = photo
  await openPage(page, photo.path)
  const figure = page.locator('figure.profile-reading-image').filter({ has: page.locator('img') }).nth(index)
  const img = figure.locator('img').first()
  const alt = await img.getAttribute('alt')
  const caption = await figure.locator('figcaption').innerText()
  assert(alt?.trim() && caption.trim(), 'Missing photo description or credit')
  const expected = blocked ? preview(row) : row.url
  if (!local && !js) await noScript(page, img, row, blocked)
  if (!blocked || js) await decoded(img, expected)
  if (!local && !blocked) assert.equal(await img.getAttribute('data-atlas-preview'), '/' + row.card)
  if (js) {
    const button = figure.getByRole('button', { name: /enlarge (photo|image)/i })
    assert((await button.getAttribute('aria-label')).includes(alt))
    await button.press('Enter')
    const dialog = page.getByRole('dialog', { name: /profile (photographs|images)/i })
    await dialog.waitFor()
    const big = dialog.locator('img')
    await decoded(big, expected)
    assert.equal(await big.getAttribute('alt'), alt)
    assert.equal(await dialog.locator('figcaption').innerText(), caption)
    const close = dialog.getByRole('button', { name: 'Close', exact: true })
    assert(await close.evaluate(el => el === document.activeElement))
    await scan(page, 'dialog.profile-photo-viewer[open]')
    assert(await dialog.getByRole('button', { name: /^Next (image|photo)$/ }).isVisible())
    await page.keyboard.press('ArrowRight')
    assert.notEqual(await dialog.locator('figcaption').innerText(), caption)
    await page.keyboard.press('ArrowLeft')
    await decoded(big, expected)
    assert.equal(await big.getAttribute('alt'), alt)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert(await button.evaluate(el => el === document.activeElement), 'Restore focus after closing the photo')
  } else assert.equal(await figure.locator('button.profile-photo-open').count(), 0)
  await checkWidth(page)
  totals.photos++
}

async function landscape(page, blocked, js) {
  // With scripting off, Chromium loads unrelated lazy directory cards eagerly.
  // Wait for the document, then verify the map and its stylesheet and image.
  await openPage(page, '/', 'domcontentloaded')
  await page.evaluate(() => document.fonts.ready.then(() => true))
  const view = page.locator('[data-historical-map-viewer]')
  const img = view.locator('img')
  assert(await view.and(page.getByRole('region', { name: /zoom.*map/i })).isVisible())
  const full = page.locator('#full-resolution-map > a').and(page.getByRole('link', { name: /image|map/i }))
  const expected = blocked ? preview(homeMap) : homeMap.url
  if (!local && !js) await noScript(page, img, homeMap, blocked)
  if (!blocked || js) await decoded(img, expected)
  assert.equal(await full.evaluate(a => a.href), js ? expected : homeMap.url)
  if (!local && !blocked) assert.equal(await img.getAttribute('data-atlas-preview'), '/' + homeMap.card)
  if (js) {
    const transform = () => img.evaluate(el => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform)
      return [matrix.a, matrix.e, matrix.f]
    })
    await view.focus()
    assert(await view.evaluate(el => el === document.activeElement))
    const initial = await transform()
    await page.keyboard.press('=')
    await page.keyboard.press('=')
    const zoomed = await transform()
    assert(zoomed[0] > initial[0], 'Historical map keyboard zoom')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    assert.notDeepEqual(await transform(), zoomed, 'Historical map keyboard pan')
    await page.keyboard.press('-')
    assert((await transform())[0] < zoomed[0])
    await page.keyboard.press('0')
    assert.deepEqual(await transform(), initial)
    const box = await view.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.wheel(0, -115)
    await page.waitForSelector('[data-historical-map-viewer].is-zoomed')
    await scan(page, '.historic-map-figure')
    await page.keyboard.press('0')
    assert.deepEqual(await transform(), initial)
    totals.zoom++
  }
  await checkWidth(page)
}

async function gallery(page, blocked, js) {
  await openPage(page, '/historical-maps/')
  const other = page.locator('#historical-cherokee-kitchin-1760 .historic-image')
  await decoded(other.locator('img'), preview(cherokee))
  assert.equal(await other.evaluate(a => a.href), cherokee.url)
  if (!local) assert.equal(await other.getAttribute('data-atlas-preview'), '/' + cherokee.card)
  const card = page.locator(mapSelector)
  const image = card.locator('a.historic-image img')
  await decoded(image, preview(historic))
  assert(await card.getByRole('heading', { name: /Wallowa Valley/i }).isVisible())
  assert((await card.locator('.historic-image-credit').innerText()).trim().length > 0)
  assert(await card.getByRole('link', { name: /Original archive/i }).isVisible())
  const link = card.locator('a.historic-image')
  assert(await link.and(card.getByRole('link', { name: /Wallowa Valley/i })).isVisible())
  const second = card.locator('.historic-actions').getByRole('link', { name: /open image/i })
  for (const anchor of [link, second]) {
    assert.equal(await anchor.evaluate(a => a.href), historic.url)
    if (!local) assert.equal(await anchor.getAttribute('data-atlas-preview'), '/' + historic.card)
  }
  await link.focus()
  assert(await link.evaluate(el => el === document.activeElement))
  if (js) await scan(page, mapSelector)
  if (!blocked) {
    const popup = page.waitForEvent('popup')
    await page.keyboard.press('Enter')
    const opened = await popup
    try {
      await opened.waitForLoadState('load')
      assert.equal(opened.url(), historic.url)
      assert(await opened.evaluate(() => document.images[0]?.naturalWidth > 0), 'Full historical image did not decode')
    } finally { await opened.close() }
  }
  await checkWidth(page)
  totals.maps++
}

async function saved(page, path, row) {
  // A Promise is truthy even when the cache checks inside it resolve to false.
  // Inspect the resolved result before disconnecting from the preview.
  const deadline = Date.now() + 15000
  do {
    const ready = await page.evaluate(async ([path, thumb]) => Boolean(navigator.serviceWorker.controller &&
      await caches.match(path) && await caches.match(thumb)), [url(path), preview(row)])
    if (ready) return
    await new Promise(resolve => setTimeout(resolve, 100))
  } while (Date.now() < deadline)
  assert.fail('Missing offline page or preview for ' + path)
}

async function linkedMap(page) {
  await openPage(page, nez)
  const card = page.locator('.profile-map-card').filter({ hasText: 'Wallowa Valley' }).first()
  const link = card.locator('.profile-map-image')
  assert(await link.and(card.getByRole('link', { name: /Wallowa Valley/i })).isVisible())
  await decoded(link.locator('img'), preview(historic))
  assert.equal(await link.evaluate(a => a.href), historic.url)
  if (!local) assert.equal(await link.getAttribute('data-atlas-preview'), '/' + historic.card)
  assert(await card.locator('.profile-map-credit').isVisible())
  assert(await card.locator('a[href$="/historical-maps/#historical-nez-perce-wallowa-1873"]').isVisible())
  await checkWidth(page)
}

async function portraitGuide(page) {
  const figure = page.locator('figure.person-picture')
  await openPage(page, '/' + portraitFile.replace(/index\.html$/, ''))
  const image = figure.getByRole('img')
  await decoded(image, preview(portrait))
  assert.equal(await image.getAttribute('width'), String(portrait.width))
  assert.equal(await image.getAttribute('height'), String(portrait.height))
  const link = figure.getByRole('link', {name: /Open the image of/})
  assert.equal(await link.evaluate(el => el.href), portrait.url)
  await link.focus()
  assert(await link.evaluate(el => el === document.activeElement))
  assert.equal(await link.getAttribute('data-atlas-preview'), '/' + portrait.card)
  assert(await figure.getByRole('link', {name: 'Image record'}).isVisible())
  assert(await figure.locator('figcaption a').last().isVisible())
  await checkWidth(page)
}

async function exercise(width, js, blocked, offline = false) {
  const mobile = width === 320
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 960 },
    isMobile: mobile, hasTouch: mobile, javaScriptEnabled: js,
    reducedMotion: 'reduce', serviceWorkers: offline ? 'allow' : 'block' })
  const errors = [], seen = new Set()
  let disconnected = false
  await context.route('**/*', async route => {
    const req = route.request(), target = new URL(req.url())
    if (disconnected || !['GET', 'HEAD'].includes(req.method())) return route.abort()
    if (target.origin === base.origin) {
      if (!offline) return route.continue()
      // The test server sets no-store. Simulate cacheable public hosting
      // without changing the site's service worker or its size limits.
      const response = await route.fetch({ maxRedirects: 0 })
      return route.fulfill({ response, headers: { ...response.headers(), 'cache-control': 'public, max-age=0' } })
    }
    if (target.origin !== origin) return route.abort()
    const row = remote.get(req.url())
    if (!row || !/^assets\/(?:[\w-]+\/)*[\w.-]+\.jpe?g$/.test(row.name)) {
      errors.push('Unverified media URL ' + req.url())
      return route.abort()
    }
    seen.add(row.name)
    if (blocked) {
      totals.blocked++
      return route.abort()
    }
    const bytes = readFileSync(new URL('../dist/' + row.name, import.meta.url))
    assert.equal(sha(bytes), row.sha256)
    totals.served++
    return route.fulfill({ status: 200, contentType: 'image/jpeg',
      headers: { 'access-control-allow-origin': '*', 'cross-origin-resource-policy': 'cross-origin' }, body: bytes })
  })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.setDefaultNavigationTimeout(45000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname) })
  try {
    if (offline) {
      await openPage(page, photo.path)
      await decoded(page.locator('figure.profile-reading-image img').nth(photo.index), photo.row.url)
      await saved(page, photo.path, photo.row)
      disconnected = true
      await context.setOffline(true)
      await profile(page, true, true)
      totals.offline++

      // This map is beyond the first-visit image limit. View it online
      // under worker control before testing the saved gallery and its links.
      disconnected = false
      await context.setOffline(false)
      const path = '/historical-maps/'
      await openPage(page, path)
      const card = page.locator(mapSelector)
      const image = card.locator('.historic-image img')
      await decoded(image, preview(historic))
      await saved(page, path, historic)
      disconnected = true
      await context.setOffline(true)
      await openPage(page, path)
      await decoded(image, preview(historic))
      const link = card.locator('a.historic-image')
      assert.equal(await link.evaluate(a => a.href), preview(historic))
      const second = card.locator('.historic-actions').getByRole('link', { name: /open image/i })
      assert.equal(await second.evaluate(a => a.href), preview(historic))
      totals.offline++
    } else {
      await profile(page, blocked, js)
      await linkedMap(page)
      if (portrait) {
        await portraitGuide(page)
        if (js) await scan(page, 'figure.person-picture')
      }
      await gallery(page, blocked, js)
      await landscape(page, blocked, js)
      if (!local) for (const row of [photo.row, homeMap]) assert(seen.has(row.name), 'Untested ' + row.name)
    }
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error({ width, js, blocked, offline, path: page.url(), errors })
    throw error
  } finally {
    await context.close()
  }
}

try {
  for (const width of [1280, 320]) {
    await exercise(width, true, false)
    if (!local) await exercise(width, true, true)
    await exercise(width, false, false)
    if (!local) await exercise(width, false, true)
  }
  await exercise(320, true, false, true)
  console.log('Local media simulations', { ...totals, profile: photo.path, axeManualReview: [...manual].sort() })
} finally {
  await browser.close()
}
