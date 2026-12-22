// node timeline/test-place-zoom.mjs http://127.0.0.1:4385/ [--all]
// Cross-check the public coordinates, then measure actual DOM marker positions
// before and after zoom and a round trip through the continental view.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4385/')
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname) &&
  ['http:', 'https:'].includes(base.protocol) && !base.username && !base.password, 'Local Atlas preview only')
const read = async path => {
  const response = await fetch(new URL('/timeline/' + path, base), { redirect: 'error' })
  assert(response.ok, 'Missing ' + path)
  return response.json()
}
const [{ features }, { places }, { frames }, { towns }, continent] = await Promise.all(
  ['geo/places.geojson', 'catalog.json', 'geo/detail.json', 'geo/towns.json', 'geo/continent.json'].map(read))
const ids = features.map(f => f.id)
assert.equal(new Set(ids).size, ids.length)
assert(ids.length >= 49)
assert.deepEqual([...ids].sort(), Object.keys(places).filter(k => Number.isFinite(places[k].lon)).sort())
for (const { id, geometry, properties } of features) {
  assert(/^[a-z0-9-]+$/.test(id))
  const { lon, lat, name } = places[id]
  assert.equal(properties.name, name)
  assert.equal(geometry.type, 'Point')
  assert.deepEqual(geometry.coordinates, [lon, lat])
  const frame = frames[id]
  assert.equal(frame?.file, 'relief/' + id + '.webp')
  const [w, s, e, n] = frame.bbox
  assert([w, s, e, n].every(Number.isFinite) && w < lon && lon < e && s < lat && lat < n, 'Bounds for ' + id)
  for (const i of frame.towns) assert(towns[i], 'Town index for ' + id)
}
// Dillingham is linked as context in its first record, rather than as the venue.
// On narrow screens, Tuntutuliak and Northway need a clear target near the zoom controls.
const alaskaCases = ['ak-reviewed-dillingham', 'ak-reviewed-tuntutuliak', 'ak-reviewed-northway']
const sample = ['walla-walla', 'lapwai', 'quapaw', 'bahamas', 'tolo-lake', 'temecula', 'chico', ...alaskaCases]
const cases = process.argv.includes('--all') ? ids : sample
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
const totals = { points: ids.length, pages: 0, frames: 0, pins: 0, leaders: 0, townDots: 0, maxErrorPx: 0 }
const image = '.tc-graphic > image.tc-relief'
const src = frame => '/timeline/geo/' + frame.file

async function measure(root, id, frame) {
  const data = await root.evaluate(async el => {
    const relief = el.querySelector('.tc-graphic > image.tc-relief')
    const img = new Image()
    img.src = relief.getAttribute('href')
    await img.decode()
    const rect = e => {
      const r = e.getBoundingClientRect()
      return [r.left, r.top, r.width, r.height]
    }
    const center = e => {
      const [x, y, w, h] = rect(e)
      return [x + w / 2, y + h / 2]
    }
    const controls = [...el.querySelectorAll('.tc-scale,.tc-zoom,.tc-view,.tc-compass,.tc-legend,.tc-credits summary,.tc-layers summary')]
    const targetable = e => document.elementFromPoint(...center(e)) === e
    const pins = [...el.querySelectorAll('button.tc-pin[data-place]:not([hidden])')].map(pin => {
      const [x, y] = center(pin)
      const overlap = controls.filter(c => {
        const [l, t, w, h] = rect(c)
        // The scale label sits above its bar.
        const above = c.matches('.tc-scale') ? parseFloat(getComputedStyle(c).fontSize) * 1.15 : 0
        return w && h && x > l - 5 && x < l + w + 5 && y > t - above - 5 && y < t + h + 5
      }).map(c => c.getAttribute('class') || c.parentElement.className)
      const leader = el.querySelector('[data-place-anchor="' + pin.dataset.place + '"]')
      let anchor
      if (leader) {
        const dot = leader.querySelector('circle')
        const line = leader.querySelector('line')
        const screen = line.getScreenCTM()
        const endpoint = (x, y) => {
          const point = new DOMPoint(line[x].baseVal.value, line[y].baseVal.value).matrixTransform(screen)
          return [point.x, point.y]
        }
        anchor = { point: center(dot), start: endpoint('x1', 'y1'), end: endpoint('x2', 'y2'),
          visible: getComputedStyle(dot).visibility === 'visible' && dot.getBoundingClientRect().width > 0 }
      }
      return { id: pin.dataset.place, x, y, overlap, current: pin.getAttribute('aria-current'),
        label: pin.getAttribute('aria-label'), target: targetable(pin), anchor }
    })
    return {
      path: relief.getAttribute('href'), rect: rect(relief), size: [img.naturalWidth, img.naturalHeight],
      aspect: relief.getAttribute('preserveAspectRatio'), visible: getComputedStyle(relief).visibility,
      map: rect(el), label: el.getAttribute('aria-label'), pins,
      controlsReachable: [...el.querySelectorAll('.tc-zoom button:not(:disabled),button.tc-view')].every(targetable),
      dots: [...el.querySelectorAll('circle.tc-town-dot')].map(dot => [...center(dot), dot.previousElementSibling?.textContent]),
      status: el.querySelector('.tc-status')?.textContent, overflow: document.documentElement.scrollWidth - innerWidth
    }
  })
  assert.equal(data.path, src(frame))
  assert.equal(data.visible, 'visible')
  assert.equal(data.aspect, 'none')
  assert.deepEqual(data.size, [frame.width, frame.height])
  assert(!/unavailable/i.test(data.status || ''), data.status)
  assert(data.overflow <= 1, id + ' overflow ' + data.overflow)
  const [x, y, w, h] = data.rect
  const [left, top, width, height] = data.map
  const [west, south, east, north] = frame.bbox
  assert(w > 0 && h > 0)
  const error = (a, b, lon, lat) =>
    Math.hypot(a - x - (lon - west) * w / (east - west), b - y - (north - lat) * h / (north - south))
  const check = (d, label) => {
    assert(d <= 1, id + ' misaligned ' + label + ' by ' + d + ' CSS pixels')
    totals.maxErrorPx = Math.max(totals.maxErrorPx, d)
  }
  const selected = data.pins.filter(p => p.current === 'location')
  assert.deepEqual(selected.map(p => p.id), [id], 'Expected selected location')
  assert(selected[0].target, id + ' selected marker is covered')
  assert(data.controlsReachable, id + ' a zoom or map switch control is covered')
  if (frame !== continent) assert(data.label.includes(places[id].name), 'Missing place in map name')
  for (const pin of data.pins) {
    const place = places[pin.id]
    assert(pin.label.includes(place.name))
    assert(pin.x >= left - 1 && pin.y >= top - 1 && pin.x <= left + width + 1 && pin.y <= top + height + 1)
    if (frame !== continent || pin.current === 'location') {
      assert.deepEqual(pin.overlap, [], id + ' marker ' + pin.id + ' overlaps ' + pin.overlap)
    }
    const center = [pin.x, pin.y]
    const anchor = pin.anchor?.point || center
    check(error(...anchor, place.lon, place.lat), pin.id)
    if (pin.anchor) {
      assert(pin.anchor.visible, id + ' marker has no visible map anchor')
      check(Math.hypot(anchor[0] - pin.anchor.start[0], anchor[1] - pin.anchor.start[1]), pin.id + ' leader start')
      check(Math.hypot(center[0] - pin.anchor.end[0], center[1] - pin.anchor.end[1]), pin.id + ' leader end')
      totals.leaders++
    }
    totals.pins++
  }
  for (const [a, b, label] of data.dots) {
    const matches = frame.towns.map(i => towns[i]).filter(t => t[2] === label)
    check(Math.min(...matches.map(([lon, lat]) => error(a, b, lon, lat))), label)
    totals.townDots++
  }
  totals.frames++
  return w
}

async function journey(width) {
  const mobile = width <= 390
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 960 },
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', reducedMotion: 'reduce' })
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
  const root = page.locator('.tl-map .tc-root')
  const change = async (label, frame) => {
    const control = root.locator('.tc-view').and(root.getByRole('button', { name: label, exact: true }))
    if (mobile) await control.tap()
    else await control.press('Enter')
    await root.locator(image + '[href="' + src(frame) + '"]').waitFor()
    assert(await root.locator('.tc-view').evaluate(b => b === document.activeElement), 'Switch should keep focus')
  }
  try {
    for (const id of [...cases, null]) {
      const slug = id || 'quapaw'
      const frame = frames[slug]
      // A query on the general timeline must work without a place in the path.
      const route = id ? '/timeline/places/' + id + '/?mode=place' : '/timeline/?mode=place&place=quapaw'
      const url = new URL(route, base)
      const response = await page.goto(url.href)
      assert(response.ok() && new URL(page.url()).pathname === url.pathname)
      assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
      const name = id ? places[id].name : 'Historical Timeline · All North America'
      if (!id) assert.equal(await page.locator('.tl-heading, .tl-tools').count(), 0, 'Place queries retain the banner-free overview')
      assert(await page.getByRole('heading', { level: 1, name, exact: true }).isVisible(), name)
      await root.locator(image + '[href="' + src(frame) + '"]').waitFor()
      await root.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      assert.equal(await page.locator('#tl-place').inputValue(), slug)
      const start = await measure(root, slug, frame)
      if (mobile) await root.getByRole('button', { name: 'Zoom in', exact: true }).tap()
      else await root.locator('.tc-stage').press('=')
      await page.waitForFunction(({ image, start }) =>
        document.querySelector(image)?.getBoundingClientRect().width > start + 1, { image, start })
      assert(await measure(root, slug, frame) > start + 1)
      await change('North America', continent)
      await measure(root, slug, continent)
      await change('Local map', frame)
      await measure(root, slug, frame)
      assert.equal(await page.locator('#tl-place').inputValue(), slug)
      assert.deepEqual(errors, [])
      totals.pages++
    }
  } catch (error) {
    console.error({ width, url: page.url(), errors })
    throw error
  } finally {
    await context.close()
  }
}
try {
  await Promise.all([1280, 320].map(journey))
  assert.equal(totals.pages, 2 * (cases.length + 1))
  assert(totals.leaders > 0, 'Expected coverage for a marker with a nearby map control')
  totals.maxErrorPx = Number(totals.maxErrorPx.toFixed(4))
  console.log('Place maps', totals)
} finally {
  await browser.close()
}
