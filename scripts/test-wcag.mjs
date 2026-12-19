// Read-only template sampling. A clean run is not a conformance determination.
// ATLAS_AXE points to axe.min.js from the npm package axe-core@4.14.1.
// Verify its hash before evaluating it in an isolated browser context.
// Usage: node scripts/test-wcag.mjs BASE_URL [REPORT.json] [PATH ...]
// The optional paths replace the sample. ATLAS_WIDTHS=1280,390,320 is the default.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const [url = 'http://127.0.0.1:4385/', output, ...paths] = process.argv.slice(2)
const base = new URL(url)
const local = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)
assert(local || base.origin === 'https://indigenousnorthamerica.org', 'Use the local preview or public Atlas')
const axe = readFileSync(process.env.ATLAS_AXE || '.wcag/node_modules/axe-core/axe.min.js')
assert.equal(createHash('sha256').update(axe).digest('hex'),
  '29348999450cdf2849a8e70b7912fc2da85a849da39c0d0d5394f51d4a9ed95c', 'Expected axe-core 4.14.1')
const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright')
const widths = (process.env.ATLAS_WIDTHS || '1280,390,320').split(',').map(Number)
assert(widths.every(w => Number.isInteger(w) && w >= 320))
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const sample = paths.length ? paths : [
  '/', '/regions/us-id/', '/nations/nez-perce-nimiipuu/', '/nations/apache/', '/about/', '/contact/',
  '/treaties/', '/treaties/nez-perce-1863/', '/treaties/records/1807-treaty-of-detroit/',
  '/famous-people/', '/famous-people/aaja-chemnitz/', '/study-guides/', '/studies/abenaki-complete-study/',
  '/historical-maps/', '/language-map/', '/sources/', '/reading-leads/', '/install/',
  '/atlas-index/', '/atlas-index/regions/', '/atlas-index/sources/940/',
  '/offline.html', '/timeline/', '/timeline/?page=2', '/timeline/?from=1877&to=1877&page=2',
    '/timeline/regions/','/timeline/?area=US-ID','/timeline/?area=CA-BC','/timeline/?area=US-AK','/timeline/?area=BM',
    '/timeline/page/2/', '/timeline/events/page/2/', '/timeline/treaties/nez-perce-1863/page/2/', '/timeline/treaties/nez-perce-1863/', '/timeline/events/dug-bar/',
    '/timeline/places/wallowa-valley/', '/timeline/nations/nez-perce-nimiipuu/?mode=nation', '/timeline/treaties/nez-perce-1863/?mode=compare',
    '/timeline/treaties/nez-perce-1863/?mode=routes&event=dug-bar','/timeline/treaties/nez-perce-1863/?mode=treaty',
    '/timeline/places/wallowa-valley/?mode=place','/timeline/reservations/','/timeline/reservations/2445r/','/timeline/reservations/2430r/','/timeline/treaties/adh-3-shebandowan/','/timeline/places/region-california/','/timeline/data/','/timeline/routes/','/timeline/treaties/peace-and-friendship-1752/'
]
const results = []
const report = { origin: base.origin, started: new Date().toISOString(), axe: '4.14.1', tags, results }
const browser = await chromium.launch({ headless: true, executablePath: process.env.ATLAS_BROWSER })
try {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 850 },
      isMobile: width < 500, hasTouch: width < 500, serviceWorkers: 'block' })
    await context.route('**/*', route => {
      const request = route.request()
      const target = new URL(request.url())
      if (!['GET', 'HEAD'].includes(request.method())) return route.abort()
      if (target.origin === base.origin) return route.continue()
      if (!local && request.resourceType() === 'image' && target.protocol === 'https:' &&
          target.hostname.endsWith('.workers.dev')) return route.continue()
      return route.abort()
    })
    for (const path of sample) {
      const page = await context.newPage()
      const row = { width, path }
      try {
        const target = new URL(path, base)
        assert.equal(target.origin, base.origin)
        const response = await page.goto(target.href, { waitUntil: 'domcontentloaded', timeout: 45000 })
        assert(response?.ok(), 'HTTP ' + response?.status())
        await page.waitForLoadState('load', { timeout: 45000 })
        if (await page.locator('#tl-app').count()) {
          await page.locator('#tl-reader h2').first().waitFor()
          await page.waitForFunction(() => document.querySelector('.tc-atlas') ?
            document.querySelectorAll('.tc-graphic path.tc-region').length >= 106 &&
            document.querySelectorAll('.tc-graphic path.tc-lake').length >= 194 :
            Number(document.querySelector('.tc-graphic image')?.getAttribute('width')) > 0)
          await page.waitForLoadState('networkidle')
          await page.evaluate(async () => {
            const map = document.querySelector('.tc-graphic image')
            if (map) {
              const relief = new Image()
              relief.src = map.getAttribute('href')
              await relief.decode()
            } else {
              const paths = document.querySelectorAll('.tc-plane path.tc-region,.tc-plane path.tc-lake')
              if (paths.length < 300 || [...paths].some(p => !p.getAttribute('d') || /NaN|Infinity/.test(p.getAttribute('d')))) throw Error('Invalid regional geography')
            }
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          })
          assert.doesNotMatch(await page.locator('.tc-status').innerText(), /Unavailable/i)
        }
        await page.evaluate(() => document.fonts.ready.then(() => true))
        await page.evaluate(axe.toString('utf8'))
        Object.assign(row, await page.evaluate(async tags => {
          const scan = await window.axe.run(document, {
            runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete']
          })
          const describe = v => ({
            rule: v.id, impact: v.impact, help: v.help, url: v.helpUrl, count: v.nodes.length,
            examples: v.nodes.slice(0, 4).map(n => ({ target: n.target, summary: n.failureSummary }))
          })
          return {
            title: document.title, overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
            passedRules: scan.passes.length, violations: scan.violations.map(describe),
            manualChecks: scan.incomplete.map(describe)
          }
        }, tags))
        assert(row.passedRules > 0, 'No rules applied')
        const rules = row.violations.map(v => v.rule + '=' + v.count).join(' ')
        console.log(width, path, rules || 'clear', row.overflow ? 'overflow=' + row.overflow : '')
      } catch (error) {
        row.error = error.message
        console.error(width, path, row.error)
      } finally {
        results.push(row)
        await page.close()
        if (output) writeFileSync(output, JSON.stringify(report, null, 2) + '\n')
      }
    }
    await context.close()
  }
} finally {
  await browser.close()
}
const failures = results.filter(row => row.error || row.overflow > 1 || row.violations?.length)
console.log(results.length, 'checks,', failures.length, 'requiring fixes or investigation')
if (failures.length) process.exitCode = 1
