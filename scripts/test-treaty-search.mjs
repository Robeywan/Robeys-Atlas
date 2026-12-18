// node scripts/test-treaty-search.mjs BASE_URL [private-report.json]
// Run against a served Pages package. The browser can only read from this preview.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4385/')
const output = process.argv[3]
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname) &&
  ['http:', 'https:'].includes(base.protocol), 'Use the local Atlas preview')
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
const search = '#treaty-search'
const status = '#treaty-status'
const cards = 'main [data-treaty-card]:visible'
const matches = '#treaty-results [data-treaty-card]:visible'
const guides = '/treaties/'
const records = '/treaties/records/'

async function exercise(context, width, path, javaScriptEnabled) {
  const page = await context.newPage()
  const row = { width, path, javaScriptEnabled, scans: [], errors: [] }
  results.push(row)
  page.setDefaultTimeout(12000)
  page.on('pageerror', error => row.errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) row.errors.push(response.status() + ' ' + new URL(response.url()).pathname)
  })
  const loc = selector => page.locator(selector)
  const key = k => page.keyboard.press(k)
  async function scan(name) {
    const state = await page.evaluate(async ({ tags, javaScriptEnabled }) => {
      await document.fonts.ready
      const overflow = Math.max(0, document.documentElement.scrollWidth - innerWidth)
      const letters = [...document.querySelectorAll('main nav a, main nav button')]
        .filter(el => /^[A-Z]$/i.test(el.textContent.trim()) || /titles beginning with/i.test(el.ariaLabel))
      if (letters.length || document.querySelector('nav[aria-label="Treaty guides by title"]')) {
        throw Error('Alphabet navigation still present')
      }
      if (!javaScriptEnabled) return { overflow }
      const scan = await window.axe.run(document, {
        runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete']
      })
      const describe = rule => ({
        rule: rule.id, impact: rule.impact, count: rule.nodes.length,
        examples: rule.nodes.slice(0, 4).map(n => ({ target: n.target, summary: n.failureSummary }))
      })
      return {
        overflow, passedRules: scan.passes.length, violations: scan.violations.map(describe),
        manualChecks: scan.incomplete.map(describe)
      }
    }, { tags, javaScriptEnabled })
    row.scans.push({ name, ...state })
    if (state.overflow > 1) row.errors.push(name + ' overflows by ' + state.overflow + 'px')
    if (javaScriptEnabled) {
      assert(state.passedRules > 0, 'No axe rules applied to ' + name)
      for (const v of state.violations) row.errors.push(name + ': ' + v.rule + ' (' + v.count + ')')
    }
    save()
  }
  async function focused(selector) {
    await page.waitForFunction(selector => {
      const el = document.activeElement
      if (!el?.matches(selector)) return false
      const r = el.getBoundingClientRect()
      const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2
      const y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2
      return el.contains(document.elementFromPoint(x, y))
    }, selector)
    assert(await loc(selector).evaluate(el => {
      const style = getComputedStyle(el)
      return el.matches(':focus-visible') && (style.boxShadow !== 'none' ||
        (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0))
    }), 'No focus indicator on ' + selector)
  }
  async function tabTo(selector) {
    for (let n = 0; n < 35; n++) {
      if (await page.evaluate(s => document.activeElement.matches(s), selector)) return
      await key('Tab')
    }
    assert.fail('Cannot tab to ' + selector)
  }
  async function links(scope, count) {
    const targets = await loc(scope).evaluateAll(els => els.map(el => {
      const link = el.querySelector('h2 a[href],h3 a[href]')
      if (!link?.innerText.trim() || link.origin !== location.origin) throw Error('Missing local treaty title link')
      return link.pathname
    }))
    if (count !== undefined) assert.equal(targets.length, count)
    assert.equal(new Set(targets).size, targets.length, 'Duplicate treaty cards')
    assert(targets.every(t => /^\/treaties\/(?:records\/)?[^/]+\/$/.test(t)), 'Unexpected treaty URL')
    return targets
  }
  async function ready(q, number = 1) {
    await page.waitForFunction(({ q, number }) => {
      const p = new URL(location.href).searchParams
      return p.get('q') === (q || null) && p.get('page') === (number === 1 ? null : String(number)) &&
        !document.querySelector('#treaty-results[aria-busy="true"]')
    }, { q, number })
    assert.equal(new URL(page.url()).pathname, path)
    assert.equal(await loc(search).inputValue(), q)
  }
  async function type(q, submit = false) {
    await loc(search).focus()
    await key('ControlOrMeta+a')
    await page.keyboard.type(q)
    if (submit) await key('Enter')
    await ready(q)
  }
  try {
    const response = await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 60000 })
    assert(response?.ok(), 'HTTP ' + response?.status())
    const initial = await links(cards, 10)
    assert(initial.every(t => t.startsWith(records) === (path === records)), 'Wrong initial collection')
    if (!javaScriptEnabled) {
      assert(await loc(search).isHidden(), 'Dead search field without JavaScript')
      await scan('First static page')
      const next = loc('main a[rel="next"]').first()
      const second = new URL(await next.getAttribute('href'), page.url())
      assert.equal(second.href, new URL(path + 'page/2/', base).href)
      await next.focus()
      await Promise.all([page.waitForURL(second.href), key('Enter')])
      const more = await links(cards, 10)
      assert(more.every(t => !initial.includes(t)), 'Repeated cards on next static page')
      await scan('Second static page')
      return
    }
    await loc(search).waitFor()
    assert(await loc(search).evaluate(el => [...el.labels].some(l => l.textContent.trim())), 'Missing label')
    assert(await loc(status).evaluate(el => el.matches('[role="status"], [aria-live="polite"]')), 'Missing live status')
    await page.evaluate(axe.toString('utf8'))
    await scan('Search available')
    await tabTo(search)
    await focused(search)
    // This phrase matches both the numbered guide and a separate Michigan record.
    await type('La Pointe')
    await focused(search)
    const shared = await links(matches)
    const guide = shared.indexOf(guides + '1842-treaty-of-la-pointe/')
    const record = shared.indexOf(records + '1842-treaty-of-la-pointe-in-michigan/')
    assert(guide >= 0 && record >= 0, 'Missing cross-collection results')
    assert.equal(record < guide, path === records, 'Current collection should lead')
    assert.equal(await loc(cards).count(), shared.length, 'Unfiltered cards still visible')
    await scan('Both collections')
    await type('treaty', true)
    const first = await links(matches, 10)
    await tabTo('#treaty-next')
    await focused('#treaty-next')
    await key('Enter')
    await ready('treaty', 2)
    await focused(status)
    const second = await links(matches, 10)
    assert(second.every(t => !first.includes(t)), 'Page two repeats results')
    await scan('Second search page')
    assert((await page.reload({ waitUntil: 'load', timeout: 60000 }))?.ok(), 'Reload failed')
    await loc(matches).first().waitFor()
    await ready('treaty', 2)
    assert.deepEqual(await links(matches), second, 'Reload lost page two')
    await page.evaluate(axe.toString('utf8'))
    await loc('#treaty-prev').focus()
    await key('Space')
    await ready('treaty')
    await focused(status)
    assert.deepEqual(await links(matches), first, 'Previous lost original order')
    await type('zzxxyy-no-such-treaty-742')
    assert.equal(await loc(cards).count(), 0)
    assert.match(await loc(status).innerText(), /no\b|0\b|nothing/i)
    await scan('No matches')
    await tabTo('#treaty-clear')
    await focused('#treaty-clear')
    await key('Enter')
    await ready('')
    await focused(search)
    assert.deepEqual(await links(cards), initial, 'Clear did not restore first page')
    await scan('Cleared')
  } catch (error) {
    row.errors.push(error.message)
  } finally {
    await page.close()
    console.log(width, path, javaScriptEnabled ? 'search' : 'no script', row.scans.length, 'states', row.errors)
    save()
  }
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
try {
  for (const width of widths) for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({ viewport: { width, height: 850 }, isMobile: width < 500,
      hasTouch: width < 500, serviceWorkers: 'block', reducedMotion: 'reduce', javaScriptEnabled })
    await context.route('**/*', route => {
      const req = route.request()
      return new URL(req.url()).origin === base.origin && ['GET', 'HEAD'].includes(req.method())
        ? route.continue() : route.abort()
    })
    for (const path of [guides, records]) await exercise(context, width, path, javaScriptEnabled)
    await context.close()
  }
} finally {
  await browser.close()
}
const failures = results.filter(r => r.errors.length)
console.log(results.flatMap(r => r.scans).length, 'treaty states checked,', failures.length, 'journeys requiring review')
if (failures.length) process.exitCode = 1
