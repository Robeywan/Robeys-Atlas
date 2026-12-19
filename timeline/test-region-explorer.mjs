// node timeline/test-region-explorer.mjs http://127.0.0.1:4400/
// Exercise the actual polygons, native controls and no-script regional index.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4400/')
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname) &&
  ['http:', 'https:'].includes(base.protocol) && !base.username && !base.password, 'Local Atlas preview only')
const url = path => new URL('/timeline/' + path, base).href
async function read(path) {
  const response = await fetch(url(path), { redirect: 'error' })
  assert(response.ok, 'Missing ' + path)
  return response.json()
}
const [regions, { features }, events] = await Promise.all(
  ['region-index.json', 'geo/modern.geojson', 'events.json'].map(read))
const ids = Object.keys(regions).sort()
assert(ids.length >= 106)
assert.deepEqual(ids, features.map(f => f.id).sort())
const names = new Map(features.map(f => [f.id, f.properties.name]))
const eventIds = events.map(e => e.id)
const valid = new Map(eventIds.map((id, i) => [id, i]))
for (const id of ids) {
  const list = regions[id].events
  assert(Array.isArray(list) && list.every(k => valid.has(k)), 'Unknown event for ' + id)
  assert.equal(new Set(list).size, list.length, 'Duplicate event for ' + id)
  assert(list.every((k, i) => i === 0 || valid.get(list[i - 1]) < valid.get(k)), 'Event order for ' + id)
}
const idaho = 'US-ID', bc = 'CA-BC'
assert(regions[idaho].reservations.includes('2445R') && regions[idaho].places.includes('lapwai'))
assert.equal(regions[bc].reservations.length, 0)
const links = ['/regions/us-id/', '/timeline/reservations/2445r/', '/timeline/places/lapwai/']
const axe = readFileSync(process.env.ATLAS_AXE || '.wcag/node_modules/axe-core/axe.min.js')
assert.equal(createHash('sha256').update(axe).digest('hex'),
  '29348999450cdf2849a8e70b7912fc2da85a849da39c0d0d5394f51d4a9ed95c', 'Expected axe-core 4.14.1')
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
const totals = { regions: ids.length, gestures: 0, resultPages: 0, axeScans: 0, staticIndexes: 0 }
const manual = new Set()
const area = page => new URL(page.url()).searchParams.get('area')
const shape = id => '.tc-stage path.tc-region[data-region="' + id + '"]'
const current = '.tc-stage path.tc-region.is-current'
const visibleEvents = page => page.locator('#tl-items [data-event]').evaluateAll(bs => bs.map(b => b.dataset.event))
const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))

async function checkWidth(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'Horizontal overflow at ' + page.viewportSize().width + 'px on ' + page.url())
}
async function scan(page) {
  await page.evaluate(axe.toString('utf8'))
  const data = await page.evaluate(async () => {
    const r = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      resultTypes: ['violations', 'incomplete']
    })
    return { passes: r.passes.length, manual: r.incomplete.map(v => v.id),
      failures: r.violations.map(v => [v.id, v.nodes.slice(0, 4).map(n => n.target)]) }
  })
  assert(data.passes > 0)
  for (const k of data.manual) manual.add(k)
  assert.deepEqual(data.failures, [], page.url() + ' ' + JSON.stringify(data.failures))
  totals.axeScans++
}

// Use screen coordinates from the rendered polygon. Its bounding box may also
// contain neighboring regions. Reject edges, holes and overlaid controls.
async function spot(page) {
  const path = page.locator(shape(idaho))
  await page.locator('.tc-stage').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await settle(page)
  return path.evaluate(el => {
    const inverse = el.getScreenCTM().inverse()
    const inside = (x, y) => el.isPointInFill(new DOMPoint(x, y).matrixTransform(inverse))
    const rect = el.getBoundingClientRect()
    const stage = el.closest('.tc-stage')
    const box = stage.getBoundingClientRect()
    const l = Math.ceil(Math.max(0, rect.left, box.left)), t = Math.ceil(Math.max(0, rect.top, box.top))
    const r = Math.min(innerWidth, rect.right, box.right), b = Math.min(innerHeight, rect.bottom, box.bottom)
    for (const d of [5, 3, 1]) {
      for (let y = t + d; y < b - d; y += d) for (let x = l + d; x < r - d; x += d) {
        if ([-d, 0, d].every(a => [-d, 0, d].every(c => inside(x + a, y + c) &&
          stage.contains(document.elementFromPoint(x + a, y + c))))) return { x, y }
      }
    }
    throw Error('No unobstructed interior of Idaho for pointer selection')
  })
}

async function gesture(page, mobile, pt, zoom) {
  const { x, y } = pt
  if (mobile) {
    const session = await page.context().newCDPSession(page)
    const send = (type, offsets) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: offsets.map((dx, id) => ({ id, x: x + dx, y, radiusX: 2, radiusY: 2 }))
    })
    try {
      await send('touchStart', zoom ? [-15, 15] : [0])
      for (const n of [20, 27, 34]) await send('touchMove', zoom ? [-n, n] : [n])
      await send('touchEnd', [])
    } finally {
      await session.detach()
    }
  } else {
    await page.mouse.move(x, y)
    if (zoom) await page.mouse.wheel(0, -115)
    else {
      await page.mouse.down()
      await page.mouse.move(x + 34, y, { steps: 5 })
      await page.mouse.up()
    }
  }
  await settle(page)
  totals.gestures++
}

async function regional(page, id, initial) {
  await page.locator(shape(id) + '.is-current').waitFor()
  assert.equal(area(page), id)
  assert.equal(await page.locator('#tl-map-region').inputValue(), id)
  assert.equal(await page.locator(current).count(), 1)
  const box = await page.locator(current).boundingBox()
  assert(box.width > initial.width + 1 && box.height > initial.height + 1, 'Map did not zoom to ' + id)
  const reader = page.locator('#tl-reader')
  assert((await reader.innerText()).includes(names.get(id)), 'Missing region name ' + id)
  const hrefs = await reader.locator('a[href]').evaluateAll(as => as.map(a => new URL(a.href).pathname))
  assert(hrefs.includes('/regions/' + id.toLowerCase() + '/'), 'Missing regional directory for ' + id)
  if (id === idaho) for (const href of links) assert(hrefs.includes(href), 'Missing Idaho link ' + href)
  if (id === bc) assert(!hrefs.some(p => /^\/timeline\/reservations\/[^/]+/.test(p)), 'U.S. outline shown for BC')
  const paths = page.locator('.tc-components path[data-reservation]')
  if (regions[id].reservations.length) await paths.first().waitFor({ state: 'attached' })
  assert.deepEqual(await paths.evaluateAll(nodes => nodes.map(p => p.dataset.reservation)), regions[id].reservations)
  assert.deepEqual(await visibleEvents(page), regions[id].events.slice(0, 15), 'Filtered events for ' + id)
  await checkWidth(page)
}

async function results(page, id) {
  const list = regions[id].events
  const next = page.locator('#tl-next-page')
  const prev = page.locator('#tl-prev-page')
  for (let i = 0; i < list.length; i += 15) {
    if (i) await next.press('Enter')
    assert.equal(area(page), id)
    assert.deepEqual(await visibleEvents(page), list.slice(i, i + 15), id + ' result offset ' + i)
    assert.equal(await next.isEnabled(), i + 15 < list.length)
    totals.resultPages++
  }
  for (let i = 15; i < list.length; i += 15) await prev.press('Enter')
  assert.deepEqual(await visibleEvents(page), list.slice(0, 15))
}

async function journey(width, javaScriptEnabled) {
  const mobile = width <= 390
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 960 }, javaScriptEnabled,
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  page.setDefaultNavigationTimeout(45000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname) })
  await context.route('**/*', route => {
    const request = route.request()
    return new URL(request.url()).origin === base.origin && ['GET', 'HEAD'].includes(request.method())
      ? route.continue() : route.abort()
  })
  try {
    const response = await page.goto(url(''))
    assert(response.ok())
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
    if (!javaScriptEnabled) {
      const index = page.locator('main a[href="/timeline/regions/"]').first()
      assert(await index.isVisible(), 'No-script regional text index')
      await index.press('Enter')
      await page.waitForURL(url('regions/'))
      assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
      const anchors = await page.locator('main section[id]').evaluateAll(els => els.map(el => ({
        id: el.id, title: el.querySelector('h2')?.textContent,
        links: [...el.querySelectorAll('a[href]')].map(a => a.pathname + a.search)
      })))
      const jumps = await page.locator('#region-list a').evaluateAll(els => els.map(el => el.hash.slice(1)))
      assert.deepEqual(jumps.sort(), ids, 'Every region has a navigation link')
      for (const id of ids) {
        const rows = anchors.filter(row => row.id === id)
        assert.equal(rows.length, 1, 'Text anchor ' + id)
        assert.equal(rows[0].title, names.get(id))
        const targets = new Set(rows[0].links)
        assert(targets.has('/timeline/?area=' + id), 'Missing interactive link for ' + id)
        assert(targets.has('/regions/' + id.toLowerCase() + '/'), 'Missing directory link for ' + id)
        for (const k of regions[id].places) assert(targets.has('/timeline/places/' + k + '/'), id + ' place ' + k)
        for (const k of regions[id].reservations) {
          assert(targets.has('/timeline/reservations/' + k.toLowerCase() + '/'), id + ' reservation ' + k)
        }
      }
      await page.locator('#region-list a[href="#US-ID"]').press('Enter')
      await page.waitForURL(url('regions/#US-ID'))
      assert(await page.locator('#US-ID a[href="/regions/us-id/"]').isVisible())
      await checkWidth(page)
      assert.deepEqual(errors, [])
      totals.staticIndexes++
      return
    }
    const root = page.locator('.tl-map .tc-root')
    const stage = root.locator('.tc-stage')
    const select = page.locator('select#tl-map-region')
    const open = page.locator('button#tl-open-region')
    const clear = page.locator('button#tl-all-regions')
    await page.locator(shape(idaho)).waitFor()
    const box = id => page.locator(shape(id)).boundingBox()
    const initial = { [idaho]: await box(idaho), [bc]: await box(bc) }
    assert.deepEqual(await select.locator('option').evaluateAll(opts => opts.filter(o => o.value)
      .map(o => o.textContent.trim() && !o.disabled ? o.value : null).sort()), ids)
    assert(await select.and(page.getByRole('combobox', { name: /region/i })).isVisible())
    assert(await open.and(page.getByRole('button', { name: /region/i })).isVisible())
    assert((await select.boundingBox()).y < (await stage.boundingBox()).y)
    const reset = root.getByRole('button', { name: 'Reset map view', exact: true })
    assert(await root.locator('.tc-zoom').isVisible())
    const layers = root.locator('.tc-layers summary')
    await layers.press('Enter')
    await root.locator('.tc-layers .tc-sheet').waitFor()
    await page.keyboard.press('Escape')
    assert(await layers.evaluate(el => el === document.activeElement))
    const unselected = async () => {
      assert.equal(area(page), null)
      assert.equal(await page.locator(current).count(), 0)
      assert.deepEqual(await visibleEvents(page), eventIds.slice(0, 15))
    }
    await unselected()
    await checkWidth(page)
    await scan(page)
    const start = await spot(page)
    await gesture(page, mobile, start, true)
    await page.waitForFunction(([sel, before]) => document.querySelector(sel).getBoundingClientRect().width > before + 1,
      [shape(idaho), initial[idaho].width])
    await unselected()
    const zoomed = await box(idaho)
    await gesture(page, mobile, await spot(page), false)
    assert(Math.abs((await box(idaho)).x - zoomed.x) > 1, 'Drag did not pan')
    await unselected()
    if (mobile) await reset.tap()
    else await stage.press('0')
    await settle(page)
    assert(Math.abs((await box(idaho)).width - initial[idaho].width) < 1, 'Reset did not restore the map')
    await unselected()
    const p = await spot(page)
    if (mobile) await page.touchscreen.tap(p.x, p.y)
    else await page.mouse.click(p.x, p.y)
    await regional(page, idaho, initial[idaho])
    await scan(page)
    await page.goBack()
    await unselected()
    await page.goForward()
    await regional(page, idaho, initial[idaho])
    await page.reload()
    await regional(page, idaho, initial[idaho])
    await results(page, idaho)
    await page.locator('#tl-items button').first().press('Enter')
    await page.locator('#tl-region-return').press('Enter')
    await regional(page, idaho, initial[idaho])
    await page.locator('#tl-reader a[href="/timeline/reservations/2445r/"]').press('Enter')
    await page.locator('.tc-reserve-boundary[data-geoid="2445R"]').waitFor()
    await page.goBack()
    await regional(page, idaho, initial[idaho])
    assert(await clear.and(page.getByRole('button', { name: /region/i })).isVisible())
    await clear.press('Enter')
    await unselected()
    await select.focus()
    await page.keyboard.press('Home')
    const offset = await select.evaluate(el => [...el.options].findIndex(o => o.value === 'US-ID') - el.selectedIndex)
    for (let i = 0; i < offset; i++) await page.keyboard.press('ArrowDown')
    assert.equal(await select.inputValue(), idaho)
    await unselected()
    await page.keyboard.press('Tab')
    assert(await open.evaluate(el => el === document.activeElement), 'Open region should follow the select')
    await page.keyboard.press('Enter')
    await regional(page, idaho, initial[idaho])
    await select.selectOption(bc)
    assert.equal(area(page), idaho, 'A pending choice must not navigate')
    if (mobile) await open.tap()
    else await open.press('Enter')
    await regional(page, bc, initial[bc])
    await scan(page)
    await results(page, bc)
    await clear.press('Enter')
    await unselected()
    await checkWidth(page)
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error({ width, javaScriptEnabled, url: page.url(), errors })
    throw error
  } finally {
    await context.close()
  }
}

try {
  for (const width of [1280, 320]) {
    await journey(width, true)
    await journey(width, false)
  }
  console.log('Timeline region explorer', { ...totals, axeManualReview: [...manual].sort() })
} finally {
  await browser.close()
}
