// Usage: node scripts/test-collection-paging.mjs LOCAL_PAGES_URL [REPORT.json]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2])
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use a local Pages preview')
const output = process.argv[3]
const axe = readFileSync(process.env.ATLAS_AXE || '.wcag/node_modules/axe-core/axe.min.js')
assert.equal(createHash('sha256').update(axe).digest('hex'),
  '29348999450cdf2849a8e70b7912fc2da85a849da39c0d0d5394f51d4a9ed95c', 'Expected axe-core 4.14.1')
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const widths = (process.env.ATLAS_WIDTHS || '1280,320').split(',').map(Number)
assert(widths.every(w => Number.isInteger(w) && w >= 320))
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const report = { origin: base.origin, started: new Date().toISOString(), tags, scans: [], errors: [] }
const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })

async function exercise(width, js) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, isMobile: width < 500,
    hasTouch: width < 500, javaScriptEnabled: js, serviceWorkers: 'block', reducedMotion: 'reduce' })
  await context.route('**/*', route => new URL(route.request().url()).origin === base.origin
    ? route.continue() : route.abort())
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', error => report.errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) report.errors.push(response.status() + ' ' + response.url())
  })
  const pager = page.locator('nav[data-collection-pages]')
  const guides = page.locator('[data-study-entry]:visible')
  const people = page.locator('[data-person-card]:visible')
  const status = page.locator('[data-study-status]')
  const open = async path => {
    const response = await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 60000 })
    assert(response?.ok(), path)
    assert.equal(await pager.count(), 1, path)
  }
  async function focusOn(target) {
    const state = await target.evaluate(el => ({
      active: el === document.activeElement,
      indicator: el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none',
      // A wrapped title may have an empty area in its bounding rectangle.
      visible: [...el.getClientRects()].some(a =>
        el.contains(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2)))
    }))
    assert(Object.values(state).every(Boolean), target + ' ' + JSON.stringify(state))
  }
  async function scan(name) {
    await page.evaluate(axe.toString('utf8'))
    const state = await pager.evaluate(async (el, tags) => {
      const result = await window.axe.run(el, { runOnly: { type: 'tag', values: tags },
        resultTypes: ['violations', 'incomplete'] })
      const describe = rule => ({ id: rule.id, nodes: rule.nodes.map(n => n.target) })
      return { passes: result.passes.length, violations: result.violations.map(describe),
        review: result.incomplete.map(describe), overflow: document.documentElement.scrollWidth - innerWidth }
    }, tags)
    report.scans.push({ name, width, ...state })
    assert(state.passes && state.overflow <= 1 && !state.violations.length, JSON.stringify(state))
  }
  // Tab from the final result to the lower controls in reading order.
  async function turn(list, direction = 'Next') {
    const target = pager.getByText(direction, { exact: true })
    await list.last().locator('a').last().focus()
    await page.keyboard.press('Tab')
    if (direction === 'Next' && await pager.getByText('Previous', { exact: true }).isVisible()) {
      await page.keyboard.press('Tab')
    }
    await focusOn(target)
    const href = await target.getAttribute('href')
    if (href) {
      assert.equal(await target.getAttribute('rel'), direction === 'Next' ? 'next' : 'prev')
      const url = new URL(href, page.url())
      assert.equal(url.origin, base.origin)
      await Promise.all([page.waitForURL(url.href), page.keyboard.press('Enter')])
      if (url.searchParams.has('q')) {
        await page.locator('.people-count').filter({ hasText: /matches/ }).waitFor()
        assert.equal(await page.locator('#people-query').inputValue(), url.searchParams.get('q'))
      }
    } else {
      await page.keyboard.press('Enter')
      await focusOn(status)
      await page.keyboard.press('Tab')
      await focusOn(guides.first().locator('h2 a'))
    }
  }
  async function current(n) {
    const text = await pager.locator('span').innerText()
    const match = text.match(/^Page (\d+) of (\d+)$/)
    assert(match && Number(match[1]) === n, text)
    const total = Number(match[2])
    assert.equal(await pager.getByText('Previous', { exact: true }).isVisible(), n > 1)
    assert.equal(await pager.getByText('Next', { exact: true }).isVisible(), n < total)
    return total
  }

  try {
    await open('/study-guides/')
    const count = await page.locator('[data-study-entry]').count()
    assert(count > 20)
    if (js) {
      await current(1)
      assert.equal(await guides.count(), 10)
      await turn(guides)
      await current(2)
      await scan('Study Guides, second page')
      await turn(guides)
      await current(3)
      await turn(guides, 'Previous')
      await current(2)
      await page.locator('[data-study-sort]').selectOption('za')
      await page.locator('[data-study-search]').fill('Cree')
      const last = await current(1)
      assert(last > 1)
      for (let n = 2; n <= last; n++) { await turn(guides); await current(n) }
      assert(await page.locator('[data-study-next]').isDisabled())
      assert.equal(await page.locator('[data-study-sort]').inputValue(), 'za')
      await scan('Study Guides, last filtered page')
      await turn(guides, 'Previous')
      await current(last - 1)
      await page.locator('[data-study-page-size]').selectOption('all')
      assert(await pager.isHidden())
      await page.locator('[data-study-search]').fill('zzz-no-such-guide')
      assert(await pager.isHidden() && await guides.count() === 0)
      await open('/reading-leads/')
      await turn(guides)
      await current(2)
    } else {
      assert(await pager.isHidden())
      assert.equal(await guides.count(), count)
      assert.equal(await guides.locator('h2 a[href]').count(), count)
    }

    await open('/famous-people/')
    assert.equal(await people.count(), 10)
    const last = await current(1)
    await turn(people)
    await current(2)
    if (js) await scan('Famous People, second page')
    await turn(people)
    await current(3)
    await turn(people, 'Previous')
    await current(2)
    await open('/famous-people/page/' + last + '/')
    await current(last)
    await turn(people, 'Previous')
    await current(last - 1)
    await open('/famous-people/men/')
    await turn(people)
    assert.equal(new URL(page.url()).pathname, '/famous-people/men/page/2/')
    await current(2)
    if (js) {
      await open('/famous-people/women/')
      await page.locator('#people-query').fill('music')
      await page.locator('.people-count').filter({ hasText: /matches/ }).waitFor()
      const filtered = await current(1)
      assert(filtered > 1)
      for (let n = 2; n <= filtered; n++) { await turn(people); await current(n) }
      assert.equal(new URL(page.url()).pathname, '/famous-people/women/')
      await scan('Famous People, last filtered page')
      await turn(people, 'Previous')
      await current(filtered - 1)
      await page.locator('#people-query').fill('zzz-no-such-person')
      await page.locator('.people-count').filter({ hasText: /No matching profiles/ }).waitFor()
      assert(await pager.isHidden())
    }
    console.log('Collection paging passed', width, js ? 'enhanced' : 'without JavaScript')
  } finally {
    await context.close()
  }
}

try {
  for (const width of widths) for (const js of [true, false]) await exercise(width, js)
  assert.deepEqual(report.errors, [])
} catch (error) {
  report.errors.push(error.message)
  throw error
} finally {
  await browser.close()
  if (output) writeFileSync(output, JSON.stringify(report, null, 2) + '\n')
}
