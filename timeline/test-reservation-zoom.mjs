// node timeline/test-reservation-zoom.mjs http://127.0.0.1:4385/ [--all]
// The default journeys cover a compact outline, multipart shapes, interior
// holes and a large area. --all also renders and zooms every published map.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4385/')
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname) &&
  ['http:', 'https:'].includes(base.protocol) && !base.username && !base.password, 'Local Atlas preview only')
const all = process.argv.includes('--all')
const response = await fetch(new URL('/timeline/geo/reservations.geojson', base), { redirect: 'error' })
assert(response.ok, 'Missing public reservation data')
const { features } = await response.json()
const catalog = new Map(features.map(f => [f.id, f]))
assert.equal(catalog.size, features.length)
assert(catalog.size >= 322)
const detail = await fetch(new URL('/timeline/geo/detail.json', base), { redirect: 'error' })
assert(detail.ok, 'Missing local relief index')
const { frames } = await detail.json()
const townFile = await fetch(new URL('/timeline/geo/towns.json', base), { redirect: 'error' })
assert(townFile.ok, 'Missing local town index')
const { towns } = await townFile.json()
for (const [id, f] of catalog) {
  const layer = frames[id]
  assert.equal(layer?.file, 'relief/' + id + '.webp', 'Relief image for ' + id)
  const [w, s, e, n] = layer.bbox
  assert([w, s, e, n].every(Number.isFinite) && w < e && s < n, 'Invalid bounds for ' + id)
  const points = f.geometry.coordinates.flat(f.geometry.type === 'Polygon' ? 1 : 2)
  assert(points.every(([x, y]) => w <= x && x <= e && s <= y && y <= n), 'Relief excludes part of ' + id)
}
const sample = ['2445R', '1955R', '3100R', '2175R', '2430R', '1590R', '1770R', '2980R', '3285R',
  '2550R', '2810R', '3565R', '4625R', '2595R', '0050R', '1775R', '4755R',
  '0335R', '1125R', '1355R', '1940R', '2055R', '2270R', '2985R', '3680R', '4445R', '4595R',
  '0110R']
const axe = readFileSync(process.env.ATLAS_AXE || '.wcag/node_modules/axe-core/axe.min.js')
assert.equal(createHash('sha256').update(axe).digest('hex'),
  '29348999450cdf2849a8e70b7912fc2da85a849da39c0d0d5394f51d4a9ed95c', 'Expected axe-core 4.14.1')
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
const mount = '#tl-reservation-map.tl-map'
const boundary = mount + ' .tc-reserve-boundary[data-geoid]'
const outline = '.tl-outline svg'
const totals = { pages: 0, frames: 0, townLabels: 0, axeScans: 0, maxErrorPx: 0, maxReliefErrorPx: 0 }
const manual = new Set()

// Compare every path vertex to the GeoJSON at its published precision. Fit a
// single origin and scale for all parts, including holes, and reject warping.
function checkPath(f, d, precision, image) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  const rings = polys.flat()
  const fragments = d.trim().match(/M[^M]*/g)
  assert.equal(fragments?.length, rings.length, 'Ring count for ' + f.id)
  const pairs = rings.flatMap((ring, i) => {
    const commands = fragments[i].trim()
    assert(commands.endsWith('Z'), 'Unclosed polygon in ' + f.id)
    const vertices = commands.slice(1, -1).split('L')
    assert(vertices.length === ring.length || vertices.length === ring.length - 1, 'Vertex count for ' + f.id)
    return vertices.map((vertex, j) => [...ring[j], ...vertex.split(',').map(Number)])
  })
  const extent = axis => {
    const values = pairs.map(p => p[axis])
    const lo = Math.min(...values), hi = Math.max(...values)
    assert(hi > lo, 'Degenerate axis for ' + f.id)
    return { lo, hi, mid: (lo + hi) / 2, span: hi - lo }
  }
  const [lon, lat, x, y] = [0, 1, 2, 3].map(extent)
  const cos = Math.cos(lat.mid * Math.PI / 180)
  const sy = x.span > y.span ? x.span / (lon.span * cos) : y.span / lat.span
  const sx = sy * cos
  let error = 0
  for (const [a, b, left, top] of pairs) {
    error = Math.max(error, Math.abs(left - x.mid - sx * (a - lon.mid)),
      Math.abs(top - y.mid + sy * (b - lat.mid)))
  }
  // Allow rounding in both the fitted extent and each rendered vertex.
  assert(error <= precision * 1.51, f.id + ' projection error ' + error + 'px')
  totals.maxErrorPx = Math.max(totals.maxErrorPx, error)
  if (image) {
    const [west, south, east, north] = frames[f.id].bbox
    const projectX = lon => image.x + (lon - west) * image.width / (east - west)
    const projectY = lat => image.y + (north - lat) * image.height / (north - south)
    let residual = 0
    for (const [a, b, left, top] of pairs) {
      residual = Math.max(residual, Math.abs(projectX(a) - left), Math.abs(projectY(b) - top))
    }
    assert(residual < 0.051, f.id + ' relief differs from boundary by ' + residual + 'px')
    totals.maxReliefErrorPx = Math.max(totals.maxReliefErrorPx, residual)
  }
  return { x, y, lat, sx, sy }
}

async function staticPage(page, feature, scripted) {
  const figure = page.locator(outline)
  await figure.waitFor({ state: 'visible' })
  assert.equal(await figure.getAttribute('role'), 'img')
  assert(await figure.evaluate(svg => svg.getAttribute('aria-labelledby')?.split(/\s+/)
    .every(id => document.getElementById(id)?.textContent.trim())), 'Missing outline name or description')
  const d = await figure.locator('path[fill-rule="evenodd"]').getAttribute('d')
  checkPath(feature, d, 0.01)
  assert((await page.locator('.tl-outline figcaption').innerText()).includes(feature.properties.name))
  assert.equal(await page.locator('h1').count(), 1)
  assert(await page.locator('main a[href="/timeline/geo/reservations.geojson"]:visible').count() >= 1)
  if (!scripted) assert(!await page.locator(mount + ' .tc-stage').isVisible(), 'Inert controls without JavaScript')
  await checkWidth(page)
}
async function checkWidth(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'Horizontal overflow at ' + page.viewportSize().width + 'px on ' + page.url())
}
async function scan(page) {
  await page.evaluate(axe.toString('utf8'))
  const result = await page.evaluate(async () => {
    const data = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      resultTypes: ['violations', 'incomplete']
    })
    return {
      passes: data.passes.length, incomplete: data.incomplete.map(r => r.id),
      errors: data.violations.map(r => [r.id, r.nodes.slice(0, 3).map(n => n.target)])
    }
  })
  assert(result.passes > 0)
  for (const id of result.incomplete) manual.add(id)
  assert.deepEqual(result.errors, [], 'axe violations at ' + page.url() + ' ' + JSON.stringify(result.errors))
  totals.axeScans++
}

async function frame(page, f, fitted = false) {
  const state = await page.locator(mount + ' .tc-root').evaluate(root => {
    const svg = root.querySelector('.tc-graphic')
    const path = svg.querySelector('.tc-reserve-boundary')
    const relief = svg.querySelector(':scope > image.tc-relief')
    const scale = root.querySelector('.tc-scale')
    return {
      id: path.dataset.geoid, d: path.getAttribute('d'), fill: getComputedStyle(path).fillRule,
      width: root.clientWidth, height: root.clientHeight,
      image: {
        href: relief.getAttribute('href'), visible: getComputedStyle(relief).visibility,
        x: Number(relief.getAttribute('x')), y: Number(relief.getAttribute('y')),
        width: Number(relief.getAttribute('width')), height: Number(relief.getAttribute('height')),
        aspect: relief.getAttribute('preserveAspectRatio')
      },
      distance: scale.innerText.trim(), bar: parseFloat(scale.style.width),
      towns: [...svg.querySelectorAll('circle.tc-town-dot')].map(c => [
        c.previousElementSibling?.textContent, Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))
      ]),
      status: root.querySelector('.tc-status')?.innerText,
      bad: [...svg.querySelectorAll('path')].some(p => /NaN|Infinity|undefined/.test(p.getAttribute('d')))
    }
  })
  assert(!state.bad && !/unavailable/i.test(state.status || ''), state.status || 'Invalid map path')
  assert.equal(state.id.toUpperCase(), f.id)
  assert.equal(state.fill, 'evenodd', 'Interior rings must stay open')
  const { image } = state
  assert.equal(image.href, '/timeline/geo/' + frames[f.id].file)
  assert.equal(image.visible, 'visible')
  assert.equal(image.aspect, 'none')
  assert(image.width > 0 && image.height > 0)
  const shape = checkPath(f, state.d, 0.1, image)
  const { x, y } = shape
  if (fitted) {
    assert(x.lo >= -1 && y.lo >= -1 && x.hi <= state.width + 1 && y.hi <= state.height + 1,
      f.id + ' initial extents are clipped')
    assert(Math.max(x.span, y.span) >= 10, 'Map too small at initial zoom')
  }
  const [west, south, east, north] = frames[f.id].bbox
  const localTowns = frames[f.id].towns.map(i => towns[i])
  for (const [label, x, y] of state.towns) {
    assert(localTowns.some(([lon, lat, name]) => name === label &&
      Math.abs(image.x + (lon - west) * image.width / (east - west) - x) < 0.051 &&
      Math.abs(image.y + (north - lat) * image.height / (north - south) - y) < 0.051),
    'Town label and marker must agree with the reference in ' + f.id)
    totals.townLabels++
  }
  const center = north - (state.height / 2 - image.y) * (north - south) / image.height
  const kmPerPixel = 111.32 * Math.cos(center * Math.PI / 180) * (east - west) / image.width
  const match = state.distance.replace(/,/g, '').match(/^([\d.]+)\s*(km|m)$/)
  assert(match, 'Unexpected scale ' + state.distance)
  const expected = Number(match[1]) * (match[2] === 'm' ? 0.001 : 1) / kmPerPixel
  assert(Math.abs(state.bar - expected) < 1, f.id + ' scale mismatch for ' + state.distance)
  totals.frames++
  return { ...shape, d: state.d, canPanX: image.width > state.width + 4, canPanY: image.height > state.height + 4 }
}

async function changed(page, previous) {
  await page.waitForFunction(({ selector, old }) =>
    document.querySelector(selector)?.getAttribute('d') !== old, { selector: boundary, old: previous.d })
}
async function pinch(page, center) {
  const session = await page.context().newCDPSession(page)
  const dispatch = (type, delta) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: delta ? [-1, 1].map((sign, id) =>
      ({ id, x: center.x + sign * delta, y: center.y, radiusX: 3, radiusY: 3 })) : []
  })
  try {
    await dispatch('touchStart', 24)
    for (const x of [30, 42, 56]) await dispatch('touchMove', x)
    await dispatch('touchEnd', 0)
  } finally {
    await session.detach()
  }
}

async function interactive(page, feature, detailed, mobile) {
  const root = page.locator(mount + ' .tc-root')
  const stage = root.locator('.tc-stage')
  await page.locator(boundary).waitFor({ state: 'visible' })
  const relief = root.locator('.tc-graphic > image.tc-relief')
  await relief.waitFor({ state: 'visible' })
  const dimensions = await relief.evaluate(async el => {
    const image = new Image()
    image.src = el.getAttribute('href')
    await image.decode()
    return [image.naturalWidth, image.naturalHeight]
  })
  const layer = frames[feature.id]
  assert.deepEqual(dimensions, [layer.width, layer.height], 'Relief dimensions for ' + feature.id)
  const start = await frame(page, feature, true)
  if (feature.id === '0110R') {
    assert.match(await root.locator('.tc-legend').innerText(), /Reservation outline\s+2024 Census/)
  }
  assert(await root.evaluate(el => Boolean(el.compareDocumentPosition(
    document.querySelector('.tl-outline')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Static map follows interactive map')
  await stage.focus()
  await page.keyboard.press('=')
  await changed(page, start)
  let zoomed = await frame(page, feature)
  assert(zoomed.sx > start.sx, 'Keyboard zoom')
  assert(await stage.evaluate(el => el === document.activeElement))
  if (!detailed) return

  assert.match(await stage.getAttribute('aria-label'), /pan/i)
  assert(await root.locator('.tc-scale').isVisible())
  assert(await root.locator('.tc-legend').isVisible())
  const plus = root.getByRole('button', { name: 'Zoom in', exact: true })
  const minus = root.getByRole('button', { name: 'Zoom out', exact: true })
  const reset = root.getByRole('button', { name: 'Reset map view', exact: true })
  for (const button of [plus, minus, reset]) {
    const box = await button.boundingBox()
    assert(box && box.width >= 24 && box.height >= 24, 'Too small or missing zoom control')
  }
  async function restored() {
    await page.waitForFunction(({ selector, d }) => document.querySelector(selector)?.getAttribute('d') === d,
      { selector: boundary, d: start.d })
  }
  // A fitted map can have empty margins on one axis. Panning on that axis
  // becomes meaningful only after the image grows beyond the visible frame.
  for (let n = 0; n < 4 && !zoomed.canPanX; n++) {
    await page.keyboard.press('=')
    await changed(page, zoomed)
    zoomed = await frame(page, feature)
  }
  assert(zoomed.canPanX)
  await page.keyboard.press('ArrowRight')
  await changed(page, zoomed)
  const panned = await frame(page, feature)
  assert(panned.x.mid < zoomed.x.mid && Math.abs(panned.y.mid - zoomed.y.mid) < 0.2, 'Eastward pan')
  await page.keyboard.press('0')
  await restored()
  await page.keyboard.press('Tab')
  assert(await root.evaluate(el => el.contains(document.activeElement) &&
    document.activeElement.matches(':focus-visible')), 'Keyboard focus remains visible in controls')
  await plus.click()
  await changed(page, start)
  assert((await frame(page, feature)).sx > start.sx)
  await minus.click()
  await restored()

  await stage.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const rect = await stage.boundingBox()
  const center = { x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) }
  if (mobile) {
    await pinch(page, center)
  } else {
    await page.mouse.move(center.x, center.y)
    await page.mouse.wheel(0, -135)
  }
  await changed(page, start)
  let gesture = await frame(page, feature)
  assert(gesture.sx > start.sx, mobile ? 'Two-finger pinch' : 'Wheel zoom')
  if (!mobile) {
    for (let n = 0; n < 4 && !(gesture.canPanX && gesture.canPanY); n++) {
      await page.mouse.wheel(0, -135)
      await changed(page, gesture)
      gesture = await frame(page, feature)
    }
    assert(gesture.canPanX && gesture.canPanY)
    await page.mouse.down()
    await page.mouse.move(center.x + 32, center.y + 20, { steps: 4 })
    await page.mouse.up()
    await changed(page, gesture)
    const dragged = await frame(page, feature)
    assert(dragged.x.mid > gesture.x.mid && dragged.y.mid > gesture.y.mid, 'Drag pans the outline')
  }
  await reset.click()
  await restored()

  for (const section of ['layers', 'credits']) {
    const panel = root.locator('.tc-' + section)
    const trigger = panel.locator('summary')
    await trigger.focus()
    await page.keyboard.press('Enter')
    await panel.locator('.tc-sheet').waitFor()
    if (section === 'layers') {
      const line = panel.getByRole('checkbox', { name: /2024 reservation outline/i })
      assert(await line.isChecked())
      await line.focus()
      await page.keyboard.press('Space')
      await page.locator(boundary).waitFor({ state: 'hidden' })
      await page.keyboard.press('Space')
      await restored()
      const towns = panel.getByRole('checkbox', { name: /Nearby towns/i })
      const before = await towns.isChecked()
      await towns.focus()
      await page.keyboard.press('Space')
      assert.equal(await towns.isChecked(), !before)
      if (before) await root.locator('.tc-town').first().waitFor({ state: 'hidden' })
      await page.keyboard.press('Space')
      assert.equal(await towns.isChecked(), before)
    } else {
      assert.match(await panel.innerText(), /Census/i)
    }
    await checkWidth(page)
    await page.keyboard.press('Escape')
    await panel.locator('.tc-sheet').waitFor({ state: 'hidden' })
    assert(await trigger.evaluate(el => el === document.activeElement), 'Return focus to ' + section)
  }
  await scan(page)
  await page.emulateMedia({ media: 'print' })
  assert(!await stage.isVisible(), 'Print should omit interactive controls')
  await staticPage(page, feature, true)
  await page.emulateMedia({ media: 'screen' })
  await stage.waitFor()
  await checkWidth(page)
}

async function journey(ids, width, javaScriptEnabled, full = false) {
  const mobile = width <= 390
  const context = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 960 }, javaScriptEnabled,
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', reducedMotion: 'reduce'
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  page.setDefaultNavigationTimeout(45000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname)
  })
  await context.route('**/*', route => {
    const request = route.request()
    return new URL(request.url()).origin === base.origin && ['GET', 'HEAD'].includes(request.method())
      ? route.continue() : route.abort()
  })
  try {
    for (const id of ids) {
      const feature = catalog.get(id)
      assert(feature && /^\d{4}R$/.test(id), 'Check reservation identifier ' + id)
      const url = new URL('/timeline/reservations/' + id.toLowerCase() + '/', base)
      const response = await page.goto(url.href)
      assert(response.ok() && page.url() === url.href, url.pathname)
      await staticPage(page, feature, javaScriptEnabled)
      if (javaScriptEnabled) await interactive(page, feature, full && id === '2445R', mobile)
      await checkWidth(page)
      assert.deepEqual(errors, [])
      totals.pages++
    }
  } catch (error) {
    console.error({ width, javaScriptEnabled, path: new URL(page.url()).pathname, errors })
    throw error
  } finally {
    await context.close()
  }
}

try {
  for (const width of [1280, 320]) {
    await journey(sample, width, true, true)
    await journey(['2445R', '3100R', '1590R', '3285R', '0110R'], width, false)
  }
  if (all) {
    const more = [...catalog.keys()].filter(id => !sample.includes(id))
    await Promise.all([0, 1].map(i => journey(more.filter((_, n) => n % 2 === i), i ? 320 : 1280, true)))
  }
  assert(totals.townLabels > 0, 'Expected labels for nearby communities')
  totals.maxErrorPx = Number(totals.maxErrorPx.toFixed(4))
  totals.maxReliefErrorPx = Number(totals.maxReliefErrorPx.toFixed(4))
  console.log('Reservation maps', { ...totals, distinct: all ? catalog.size : sample.length,
    axeManualReview: [...manual].sort() })
} finally {
  await browser.close()
}
