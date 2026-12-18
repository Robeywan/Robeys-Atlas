// node timeline/check-alignment.mjs [pages]
// Exercise the production renderer without a browser, network or external modules.
// Tests geometry relative to the documented geographic image edges. Historical
// interpretation, bearing in the field and legibility still need separate review.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

function dimensions(bytes) {
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  const kind = bytes.toString('ascii', 12, 16)
  if (kind === 'VP8X') return [24, 27].map(i => 1 + bytes.readUIntLE(i, 3))
  if (kind === 'VP8L') return [0, 14].map(n => 1 + ((bytes.readUInt32LE(21) >>> n) & 16383))
  assert.equal(kind, 'VP8 ')
  return [26, 28].map(i => bytes.readUInt16LE(i) & 16383)
}

// Record attributes and events. Layout of controls, text sizing and CSS are
// deliberately left to the separate Playwright checks in test-browser.mjs.
class Element {
  constructor(tag) { this.tag = tag }
  isConnected = true
  attrs = {}
  children = []
  style = {}
  dataset = {}
  classList = { toggle() {} }
  listeners = {}
  get childNodes() { return this.children }
  append(node) { node.parent = this; this.children.push(node) }
  replaceChildren() { this.children = [] }
  setAttribute(k, v) { this.attrs[k] = String(v) }
  getAttribute(k) { return this.attrs[k] }
  addEventListener(type, fn) { this.listeners[type] = fn }
  getContext() { return { measureText: s => ({ width: s.length * 7 }) } }
  getBoundingClientRect() { return { left: 0, top: 0 } }
  querySelectorAll() { return [] }
  remove() { this.parent.children = this.parent.children.filter(n => n !== this) }
  all() { return [this, ...this.children.flatMap(child => child.all())] }
  byClass(cls) { return this.all().filter(n => (n.className || n.attrs.class || '').split(' ').includes('tc-' + cls)) }
}

function fixture(source, geo) {
  const width = { w: 0, h: 0 }
  const queue = new Map()
  let next = 0
  class Node extends Element {
    get clientWidth() { return width.w }
    get clientHeight() { return width.h }
  }
  const context = {
    document: {
      createElement: tag => new Node(tag), createElementNS: (_, tag) => new Node(tag),
      createTextNode: s => Object.assign(new Node('text'), { textContent: s })
    },
    ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame(fn) { queue.set(++next, fn); return next },
    cancelAnimationFrame(id) { queue.delete(id) },
    fetch: async url => {
      assert.match(url, /^\/timeline\/geo\/[\w-]+\.geojson$/)
      return { ok: true, json: () => geo(url.split('/').pop()) }
    }
  }
  // Execute only the repository's map module, never code from an output path.
  const draw = runInNewContext(source.replace('export function drawMap', 'function drawMap') + '\ndrawMap',
    context, { filename: 'timeline/cartography.js' })
  async function flush() {
    await new Promise(resolve => setImmediate(resolve))
    for (const [id, fn] of queue) { queue.delete(id); fn() }
  }
  return async (w, h, options) => {
    width.w = w
    width.h = h
    const parent = new Node('div')
    draw(parent, options)
    await flush()
    const [root] = parent.byClass('root')
    assert(!root.byClass('status')[0].textContent, 'Failed to load map resources')
    const action = async (cls, name, detail) => {
      root.byClass(cls)[0].listeners[name]({ preventDefault() {}, ...detail })
      await flush()
    }
    const borders = async () => {
      const control = root.byClass('check').find(n => n.children.some(c => c.textContent === 'Present-day borders'))
      const input = control.children.find(n => n.tag === 'input')
      if (!input.checked) {
        input.checked = true
        input.listeners.change()
        await flush()
      }
    }
    return { root, action, borders }
  }
}

const paths = ({ type, coordinates }) => type === 'LineString' ? [coordinates]
  : type === 'MultiPolygon' ? coordinates.flat() : coordinates
const inFrame = ([x, y], [west, south, east, north]) =>
  west <= x && x <= east && south <= y && y <= north

export async function checkAlignment(pages) {
  const generated = pages ? null : (await import('./build.mjs')).generateTimeline().files
  const read = file => pages ? readFileSync(join(pages, 'timeline', file))
    : Buffer.from(generated.get('timeline/' + file))
  const json = file => JSON.parse(read(file))
  const files = new Map()
  const geo = file => {
    if (!files.has(file)) files.set(file, json('geo/' + file))
    return files.get(file)
  }
  const source = readFileSync(new URL('./cartography.js', import.meta.url))
  assert(read('cartography.js').equals(source), 'QA and packaged renderer differ')
  const draw = fixture(source.toString(), geo)
  const { places, routes } = json('catalog.json')
  const points = geo('places.geojson').features
  const coordinates = new Map(points.map(f => [f.id, f.geometry.coordinates]))
  assert.equal(coordinates.size, points.length, 'Duplicate public point ID')
  assert.equal(coordinates.size, Object.values(places).filter(p => Number.isFinite(p.lon)).length)
  const journeys = geo('routes.geojson').features
  const areas = geo('nez-perce.geojson').features
  const rivers = geo('rivers.geojson').features
  const modern = geo('modern.geojson').features
  const regions = new Map(modern.map(f => [f.id, f]))
  assert.equal(regions.size, modern.length, 'Region IDs must be unique')
  const continent = geo('continent.json'), terrain = geo('terrain.json')
  for (const map of [continent, terrain]) {
    assert.match(map.projection, /WGS 84/)
    assert.match(map.file, /^[\w-]+\.webp$/)
    assert.deepEqual(dimensions(read('geo/' + map.file)), [map.width, map.height], map.title)
  }
  assert.deepEqual(geo('rivers.geojson').bbox, terrain.bbox)
  for (const feature of [...areas, ...rivers]) {
    for (const pt of paths(feature.geometry).flat()) assert(inFrame(pt, terrain.bbox), feature.properties.name)
  }
  for (const [id, p] of Object.entries(places)) {
    if (p.regionIds) {
      const names = p.regionIds.map(code => regions.get(code)?.properties.name)
      assert(names.length && names.every(Boolean), 'Missing regional outline for ' + id)
      assert.deepEqual(names, p.regionNames, 'Modern regional labels for ' + id)
      assert(!coordinates.has(id), 'A regional context should not add a site marker: ' + id)
    }
    if (!Number.isFinite(p.lon) && !Number.isFinite(p.lat)) continue
    assert.deepEqual(coordinates.get(id), [p.lon, p.lat], id)
    assert(inFrame([p.lon, p.lat], continent.bbox), 'Outside overview frame: ' + id)
  }
  assert.equal(journeys.length, routes.length)
  for (const route of routes) {
    const ref = journeys.find(f => f.id === route.id)
    assert(ref && route.places.length > 1 && route.places.every(id => coordinates.has(id)), route.id)
    assert.deepEqual(ref.geometry.coordinates, route.places.map(id => coordinates.get(id)), route.id)
  }

  let maxError = 0, checks = 0, frames = 0, labels = 0
  function close(value, target, name, tolerance = 0.0001) {
    const error = Math.abs(value - target)
    assert(error <= tolerance, name + ' differs by ' + error.toFixed(3) + ' px')
    maxError = Math.max(maxError, error)
    checks++
  }
  function verify(root, map, full, compare, journey, highlights = []) {
    frames++
    const [image] = root.byClass('graphic')[0].all().filter(n => n.tag === 'image')
    assert.equal(image.attrs.href, '/timeline/geo/' + map.file)
    assert.equal(image.attrs.preserveAspectRatio, 'none')
    const { x, y, width, height } = image.attrs
    assert(+width > 0 && +height > 0)
    const [west, south, east, north] = map.bbox
    const aspect = (east - west) * Math.cos((north + south) * Math.PI / 360) / (north - south)
    close(+width, height * aspect, 'Aspect ratio at central latitude')
    const drawing = root.byClass('graphic')[0].children.find(n => n.tag === 'g')
    const clip = /^inset\(([^)]+)\) view-box$/.exec(drawing.attrs['clip-path'])
    assert(clip, 'Clip overlays to the raster')
    const insets = clip[1].split(' ').map(v => parseFloat(v))
    const edges = [+y, root.clientWidth - x - width, root.clientHeight - y - height, +x]
    edges.forEach((edge, i) => close(insets[i], Math.max(0, edge), 'Raster clipping edge'))
    // Use the raster rectangle as the independent reference in every frame.
    const project = ([lon, lat]) => [+x + width * (lon - west) / (east - west),
      +y + height * (north - lat) / (north - south)]
    const [scale] = root.byClass('scale')
    const centerLat = north - (root.clientHeight / 2 - y) * (north - south) / height
    const kmPerPixel = (east - west) / width * 111.32 * Math.cos(centerLat * Math.PI / 180)
    const distance = parseFloat(scale.textContent.replace(/,/g, ''))
    assert(distance > 0, 'Missing scale distance')
    close(parseFloat(scale.style.width), distance / kmPerPixel, 'Horizontal scale')
    const view = [0, 0, root.clientWidth, root.clientHeight]
    const pins = new Map(root.byClass('pin').map(pin => [pin.dataset.place, pin]))
    const stops = new Set(routes.flatMap(r => r.places))
    for (const [id, point] of coordinates) {
      if (!inFrame(point, map.bbox)) continue
      const pin = pins.get(id)
      assert(pin, 'Missing marker ' + id)
      const [px, py] = project(point)
      if (full && !highlights.length && (!journey || stops.has(id))) assert(!pin.hidden, 'Clipped marker ' + id)
      if (pin.hidden) continue
      assert(inFrame([px, py], view), 'Out-of-view marker ' + id)
      close(parseFloat(pin.style.left), px, id)
      close(parseFloat(pin.style.top), py, id)
    }
    function pathCheck(path, lines, name) {
      const fragments = path.attrs.d.match(/M[^M]*/g)
      assert.equal(fragments?.length, lines.length, name)
      for (const [index, line] of lines.entries()) {
        const vertices = fragments[index].slice(1).replace(/Z$/, '').split('L')
        assert.equal(vertices.length, line.length, name)
        for (const [i, p] of line.entries()) {
          const [px, py] = project(p)
          const [left, top] = vertices[i].split(',').map(Number)
          // SVG geographic paths are rounded to one decimal pixel.
          close(left, px, name, 0.05001)
          close(top, py, name, 0.05001)
        }
      }
    }
    const highlightsDrawn = drawing.byClass('area-context')
    assert.deepEqual(highlightsDrawn.map(n => n.attrs['data-region']).sort(), [...highlights].sort())
    for (const path of highlightsDrawn) {
      const region = regions.get(path.attrs['data-region'])
      pathCheck(path, paths(region.geometry), region.id)
      if (full) for (const p of paths(region.geometry).flat()) {
        assert(inFrame(project(p), view), 'Clipped highlight ' + region.id)
      }
    }
    if (map === continent && full && !journey && !highlights.length) {
      const borders = root.byClass('border')
      assert.equal(borders.length, modern.length, 'All present-day outlines when enabled')
      modern.forEach((f, i) => pathCheck(borders[i], paths(f.geometry), f.properties.name))
    }
    if (map === terrain) {
      const streams = root.byClass('stream')
      assert.equal(streams.length, rivers.length)
      rivers.forEach((f, i) => pathCheck(streams[i], paths(f.geometry), f.properties.name))
      for (const label of drawing.byClass('water')) {
        const vertices = rivers.filter(f => f.properties.name === label.textContent)
          .flatMap(f => paths(f.geometry).flat())
        const distance = vertices.map(p => {
          const [x, y] = project(p)
          return Math.hypot(label.attrs.x - x, label.attrs.y - y)
        })
        close(Math.min(...distance), 0, label.textContent + ' label anchor')
        labels++
      }
      const polygons = Object.fromEntries(areas.map(f => [f.properties.year, paths(f.geometry)]))
      for (const year of [1855, 1863]) {
        const [group] = root.byClass('area-' + year)
        const lines = !compare && year === 1855 ? [...polygons[1855], ...polygons[1863]] : polygons[year]
        pathCheck(group.children[0], lines, String(year))
        if (full) for (const p of lines.flat()) assert(inFrame(project(p), view), 'Clipped outline ' + year)
        if (!compare) continue
        const mask = root.all().find(n => n.tag === 'clipPath' &&
          group.attrs['clip-path'] === 'url(#' + n.attrs.id + ')')
        const rect = mask.children[0].attrs
        const split = +root.byClass('range')[0].value * root.clientWidth / 100
        close(+rect.x, year === 1855 ? 0 : split, 'Divider start')
        close(+rect.width, year === 1855 ? split : root.clientWidth - split, 'Divider width')
        close(+rect.height, root.clientHeight, 'Divider height')
      }
    }
    if (journey) {
      const lines = root.byClass('graphic')[0].byClass('route')
      assert.equal(lines.length, routes.length)
      routes.forEach((r, i) => pathCheck(lines[i], paths(journeys.find(f => f.id === r.id).geometry), r.id))
    }
    return [+x, +y, +width, +height]
  }
  const mapped = Object.fromEntries(Object.entries(places).filter(([id]) => coordinates.has(id)))
  for (const [w, h] of [[780, 520], [350, 360], [290, 360]]) {
    const ids = ['US-ID', 'US-OR']
    const areas = ids.map(id => ({ id, name: regions.get(id).properties.name }))
    const regional = await draw(w, h, { view: 'continent', places: mapped, areas })
    verify(regional.root, continent, true, false, false, ids)
    await regional.action('stage', 'keydown', { key: '=' })
    verify(regional.root, continent, false, false, false, ids)
    for (const [view, outlines] of [['continent', 'none'], ['routes', 'none'],
      ['regional', 'both'], ['regional', 'compare']]) {
      const journey = view === 'routes', compare = outlines === 'compare'
      const map = view === 'regional' ? terrain : continent
      const { root, action, borders } = await draw(w, h, { view, places: mapped, selected: ['lapwai'],
        outlines, routes: journey ? routes : [] })
      if (view === 'continent') await borders()
      const original = verify(root, map, true, compare, journey)
      if (compare) {
        for (const percent of [0, 29, 100]) {
          root.byClass('range')[0].value = String(percent)
          await action('range', 'input')
          verify(root, map, true, true, false)
        }
      }
      for (const key of ['=', 'ArrowRight', '0']) {
        await action('stage', 'keydown', { key })
        const actual = verify(root, map, key === '0', compare, journey)
        if (key === '=') assert(actual[2] > original[2] && actual[3] > original[3], 'Zoom in')
        if (key === '0') assert.deepEqual(actual, original, 'Reset restores image extent')
      }
    }
  }
  assert(labels > 0, 'No river labels rendered')
  const report = { frames, checks, labels, maxPixelError: Number(maxError.toFixed(5)), routes: routes.length,
    points: coordinates.size, rivers: rivers.length, outlines: areas.length, modern: modern.length }
  console.log('Timeline alignment relative to published image extents', report)
  return report
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkAlignment(process.argv[2])
}
