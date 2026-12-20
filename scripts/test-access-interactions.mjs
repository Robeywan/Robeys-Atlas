// Stateful checks supplement the complete-page scans in test-wcag.mjs.
// Run against a local Pages package with node scripts/test-access-interactions.mjs BASE_URL [REPORT.json].
// Use ATLAS_AXE for axe-core@4.14.1/axe.min.js. Tests never fetch remote scripts.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4385/')
const output = process.argv[3]
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use the local Atlas preview')
const axe = readFileSync(process.env.ATLAS_AXE || '.wcag/node_modules/axe-core/axe.min.js')
assert.equal(createHash('sha256').update(axe).digest('hex'),
  '29348999450cdf2849a8e70b7912fc2da85a849da39c0d0d5394f51d4a9ed95c', 'Expected axe-core 4.14.1')
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const widths = (process.env.ATLAS_WIDTHS || '1280,320').split(',').map(Number)
assert(widths.every(w => Number.isInteger(w) && w >= 320))
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const results = []
const report = { origin: base.origin, started: new Date().toISOString(), axe: '4.14.1', tags, results }
const save = () => { if (output) writeFileSync(output, JSON.stringify(report, null, 2) + '\n') }

async function exercise(context, width, path, run) {
  const page = await context.newPage()
  const row = { width, path, scans: [], errors: [] }
  results.push(row)
  page.setDefaultTimeout(12000)
  page.on('pageerror', error => row.errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) row.errors.push(response.status() + ' ' + new URL(response.url()).pathname)
  })
  const loc = selector => page.locator(selector)
  // Allow focus styles and layout changes after toggling a disclosure to settle.
  const settled = () => page.evaluate(() =>
    new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const check = (condition, message) => { if (!condition) row.errors.push(message) }
  async function focused(selector) {
    await settled()
    const state = await loc(selector).evaluate(el => {
      const a = el.getBoundingClientRect()
      const left = Math.max(0, a.left), right = Math.min(innerWidth, a.right)
      const top = Math.max(0, a.top), bottom = Math.min(innerHeight, a.bottom)
      const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2)
      const style = getComputedStyle(el)
      return {
        active: el === document.activeElement, shown: right > left && bottom > top && el.contains(hit),
        indicator: el.matches(':focus-visible') &&
          ((style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) || style.boxShadow !== 'none')
      }
    })
    check(state.active, 'Lost focus on ' + selector)
    check(state.shown, 'Focus offscreen or obscured on ' + selector)
    check(state.indicator, 'Check visible focus indicator on ' + selector)
  }
  async function key(selector, button = 'Enter') {
    const target = loc(selector)
    await target.waitFor()
    await target.focus()
    assert(await target.evaluate(el => el === document.activeElement), 'Cannot focus ' + selector)
    await page.keyboard.press(button)
  }
  // Scan the changed region in its real page and color scheme. Keep unaffected
  // areas (including the hidden Directory catalogue) for the full-page suite.
  async function scan(name, scope) {
    await settled()
    const state = await page.evaluate(async ({ scope, tags }) => {
      const region = document.querySelector(scope)
      if (!region?.getClientRects().length) throw Error('No rendered scope ' + scope)
      const scan = await window.axe.run(region, {
        runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete']
      })
      const describe = rule => ({
        rule: rule.id, impact: rule.impact, count: rule.nodes.length,
        examples: rule.nodes.slice(0, 4).map(n => ({ target: n.target, summary: n.failureSummary }))
      })
      return {
        passedRules: scan.passes.length, violations: scan.violations.map(describe),
        manualChecks: scan.incomplete.map(describe),
        overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth)
      }
    }, { scope, tags })
    check(state.passedRules > 0, 'No rules applied to ' + name)
    check(state.overflow <= 1, name + ' overflows by ' + state.overflow + 'px')
    row.scans.push({ name, scope, ...state })
    console.log(width, name, state.violations.map(v => v.rule + '=' + v.count).join(' ') || 'clear')
    save()
  }
  async function contrastMode() {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
    await settled()
    const prefs = await page.evaluate(() => ({
      colors: matchMedia('(forced-colors: active)').matches,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      smooth: getComputedStyle(document.documentElement).scrollBehavior === 'smooth',
      overflow: document.documentElement.scrollWidth - innerWidth
    }))
    assert(prefs.colors && prefs.reduced, 'Media emulation unavailable')
    check(!prefs.smooth, 'Smooth scrolling remains enabled under reduced motion')
    check(prefs.overflow <= 1, 'Page overflows in forced colors')
  }
  try {
    const response = await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 60000 })
    assert(response?.ok(), 'HTTP ' + response?.status())
    await page.evaluate(() => document.fonts.ready.then(() => true))
    await page.evaluate(axe.toString('utf8'))
    await run({ page, loc, key, scan, focused, contrastMode, check })
  } catch (error) {
    row.errors.push(error.message)
  } finally {
    await page.close()
    if (row.errors.length) console.error(width, path, row.errors)
    save()
  }
}

async function timeline({ page, loc, key, scan, focused, contrastMode, check }) {
  await loc('#tl-reader h2').waitFor()
  await loc('.tc-area-1863 path').waitFor()
  await key('#tl-filters summary')
  await loc('#tl-filters[open] #tl-treaty').waitFor()
  await page.keyboard.press('Tab')
  await focused('#tl-treaty')
  await scan('Timeline filters open', '#tl-app')
  await key('#tl-filters summary')
  await key('.tl-modes [data-mode="compare"]')
  await loc('.tc-range').waitFor()
  for (const year of [1855, 1863]) await loc('.tc-area-' + year + ' path').waitFor()
  await key('.tc-layers summary')
  await loc('.tc-layers[open] .tc-sheet').waitFor()
  const firstLayer = '.tc-layers input[type=checkbox]:first-of-type'
  const layer = loc(firstLayer).first()
  await page.keyboard.press('Tab')
  assert(await layer.evaluate(el => el === document.activeElement), 'First layer receives focus')
  const before = await layer.isChecked()
  await page.keyboard.press('Space')
  assert.equal(await layer.isChecked(), !before)
  await scan('Comparison and map layers open', '#tl-app')
  await page.keyboard.press('Space')
  await page.keyboard.press('Escape')
  await focused('.tc-layers summary')
  assert.equal(await loc('.tc-layers[open]').count(), 0)
  await contrastMode()
  await key('.tc-layers summary')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await focused('.tc-layers summary')
  const slider = loc('.tc-range')
  const start = await slider.inputValue()
  await key('.tc-range', 'ArrowRight')
  check(Number(await slider.inputValue()) > Number(start), 'Inaccessible divider under forced colors')
  await focused('.tc-range')
  await key('#tl-reader', 'PageDown')
  await page.waitForFunction(() => document.getElementById('tl-reader').scrollTop > 0)
  await focused('#tl-reader')
  check(await loc('#tl-reader').evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Reading pane overflows')
  await key('.tc-layers summary')
  const picker=loc('.tc-layers select')
  await picker.focus()
  await picker.selectOption('dug-bar')
  await focused('.tc-layers select')
  await page.keyboard.press('Tab')
  await focused('.tc-open-place')
  await page.keyboard.press('Enter')
  assert.equal(new URL(page.url()).searchParams.get('place'),'dug-bar')
  await focused('#tl-reader')
}

async function reading({ page, loc, key, scan, focused, contrastMode }) {
  await loc('#source-1').waitFor()
  const next = '[data-source-step="1"]'
  assert.equal(await page.getByRole('link',{name:'Browse all sources by title'}).count(),1)
  const lower=loc('.source-pager '+next).last()
  assert.equal(await loc('.source-pager '+next).count(),2)
  await lower.waitFor()
  assert(await lower.evaluate(b=>document.getElementById('reading-room-cards').getBoundingClientRect().bottom<=b.getBoundingClientRect().top))
  await lower.focus()
  await page.keyboard.press('Enter')
  await loc('#source-16').waitFor()
  assert.equal(await loc('[data-source-card]').count(), 15)
  assert.equal(new URL(page.url()).searchParams.get('page'), '2')
  await focused('#source-result-count')
  await scan('Reading Room second page', '[data-reading-room]')
  await contrastMode()
  await key('#source-search','End')
  assert(await loc('#source-search').evaluate(el => getComputedStyle(el).outlineStyle !== 'none' ||
    getComputedStyle(el.closest('.search-box')).outlineStyle !== 'none'), 'Missing forced-colors search focus')
  const previous = loc('[data-source-step="-1"]').first()
  await previous.focus()
  await page.keyboard.press('Enter')
  await loc('#source-1').waitFor()
  await focused('#source-result-count')
  // Simulate one unavailable search index, then restore the real response.
  await page.route(/\/search\.json(?:\?|$)/,route=>route.abort(),{times:1})
  await loc('#source-search').fill('Nimiipuu')
  await loc('#source-retry').waitFor()
  assert(await loc('#reading-room-cards').isHidden(), 'Stale results visible after failed search')
  assert(await loc('#source-retry').evaluate(b=>b.closest('[role="alert"]').previousElementSibling.id==='source-result-count'))
  await key('#source-retry')
  await loc('#source-load-error').waitFor({state:'hidden'})
  await loc('#reading-room-cards').waitFor()
  await focused('#source-result-count')
}

async function directory({ page, loc, key, scan, focused, contrastMode, check }) {
  await key('#region-map [data-map-region="US-ID"]')
  await loc('#map-results-list').waitFor()
  await focused('#map-results')
  assert.equal(await loc('#map-results-list > li').count(), 20)
  await key('#map-results .map-pagination button:last-child')
  await focused('#map-results')
  assert.match(await loc('#map-results .map-page-summary').innerText(), /^21–\d+ of \d+$/)
  assert.equal(await loc('#map-results [data-map-tab="Tribes"]').getAttribute('aria-selected'),'true')
  await key('#map-results [data-map-tab="Tribes"]','ArrowRight')
  await focused('#map-results [data-map-tab="Famous People"]')
  assert.equal(await loc('#map-results [data-map-tab="Famous People"]').getAttribute('aria-selected'),'true')
  await scan('Idaho Famous People tab', '#map')
  await key('#directory button[data-letter="N"]')
  await loc('#region').selectOption('Pacific Northwest')
  const search = loc('#search')
  await search.focus()
  await page.keyboard.type('Nimiipuu')
  await loc('#directory [data-slug="nez-perce-nimiipuu"]:visible').first().waitFor()
  assert.match(await loc('#result-count').innerText(), /\d+/)
  await scan('Directory letter, region and search', '#directory')
  await contrastMode()
  await key('#directory .reset-filter')
  check(await search.inputValue() === '', 'Directory search failed to reset')
  check(await loc('#region').inputValue() === '', 'Directory region failed to reset')
  await focused('#directory .reset-filter')
  await key('#region-map', '=')
  check(await loc('#region-map').getAttribute('data-map-zoomed') !== null, 'Map did not zoom')
  await key('#region-map', '0')
  await focused('#region-map')
}

async function readingReflow({ page, check, contrastMode }) {
  const spacing = await page.addStyleTag({ content:
    'html{font-size:200%!important}'+
    'body *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}'+
    'main p{margin-block-end:2em!important}' })
  const measure = () => page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement
    const text = [...document.querySelectorAll('main h1, main h2, main h3')]
      .filter(heading => heading.getClientRects().length && getComputedStyle(heading).position !== 'absolute')
      .map(heading => heading.scrollWidth - heading.clientWidth)
    return Math.max(0, scrollWidth - clientWidth, ...text)
  })
  check(await measure() <= 1, 'Reading content overflows with enlarged and spaced text')
  await contrastMode()
  check(await measure() <= 1, 'Reading content overflows in forced colors with enlarged and spaced text')
  await spacing.evaluate(style => style.remove())
}

async function regionalTimeline({ page, loc, focused, contrastMode, check }) {
  const selector = '.region-chronology a'
  await loc(selector).first().focus()
  const minimum = await loc(selector).first().evaluate(link => {
    const bounds = link.getBoundingClientRect()
    const backing = getComputedStyle(link.closest('.page-hero')).backgroundImage
    const colors = (backing.match(/rgba?\([^)]+\)/g)||[]).map(color => color.match(/[\d.]+/g).map(Number).slice(0, 3))
    const light = rgb => rgb.map(value => value / 255).reduce((sum, value, i) =>
      sum + (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][i], 0)
    const foreground = light(getComputedStyle(link).outlineColor.match(/\d+/g).slice(0, 3).map(Number))
    const adjacent = Math.max(...colors.map(light))
    if (bounds.width <= 0 || !colors.length || foreground <= adjacent) return 0
    return (foreground + .05) / (adjacent + .05)
  })
  check(minimum >= 3, 'Regional Timeline focus contrast falls below 3 to 1 on the dark heading')
  await focused(selector + ':first-child')
  await contrastMode()
  await focused(selector + ':first-child')
}

async function reservationReference({ loc, focused, contrastMode, check, scan }) {
  const selector = '.reservation-reference a[href="/timeline/reservations/2550r/"]'
  const link = loc(selector)
  const underlined = () => link.evaluate(el => getComputedStyle(el).textDecorationLine.includes('underline'))
  check(await underlined(), 'Census map link needs a persistent visual cue')
  await link.focus()
  await focused(selector)
  await scan('Census map link in a Directory profile', '.reservation-reference')
  await contrastMode()
  check(await underlined(), 'Census map link lost its underline in forced colors')
  await focused(selector)
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
try {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 850 }, isMobile: width < 500,
      hasTouch: width < 500, serviceWorkers: 'block', reducedMotion: 'reduce' })
    await context.route('**/*', route => {
      const req = route.request()
      return new URL(req.url()).origin === base.origin && ['GET','HEAD'].includes(req.method())
        ? route.continue() : route.abort()
    })
    await exercise(context, width, '/timeline/treaties/nez-perce-1863/', timeline)
    await exercise(context, width, '/sources/', reading)
    await exercise(context, width, '/', directory)
    await exercise(context, width, '/regions/us-ks/', regionalTimeline)
    await exercise(context, width, '/regions/us-ne/', regionalTimeline)
    await exercise(context, width, '/nations/omaha-tribe-of-nebraska/', reservationReference)
    await exercise(context, width, '/treaties/us-treaty-with-the-kiowa-and-comanche-1867-0977/', readingReflow)
    await exercise(context, width, '/studies/kansas-medicine-lodge-three-agreements/', readingReflow)
    await exercise(context, width, '/studies/nebraska-horse-creek-and-scotts-bluff/', readingReflow)
    await context.close()
  }
} finally {
  await browser.close()
}
const failures = results.filter(r => r.errors.length || r.scans.some(s => s.violations.length))
console.log(results.flatMap(r => r.scans).length, 'rendered states checked,', failures.length, 'journeys requiring review')
if (failures.length) process.exitCode = 1
