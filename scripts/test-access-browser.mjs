// Optional browser regression suite. Run against a served Pages package.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium} = await import(process.env.ATLAS_PLAYWRIGHT ?
  pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright');
const base = new URL(process.argv[2] || 'http://127.0.0.1:4381/');
const browser = await chromium.launch({headless:true,executablePath:process.env.ATLAS_BROWSER});
try {
  for (const width of [1280,390]) for (const javaScriptEnabled of [false,true]) {
    const context = await browser.newContext({viewport:{width,height:850},javaScriptEnabled,
      isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'});
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>new URL(route.request().url()).origin===base.origin ?
      route.continue() : route.abort());
    const open = async path => {
      const response = await page.goto(new URL(path,base).href,{waitUntil:'domcontentloaded'});
      assert(response.ok(),path);
    };
    const follow = async selector => {
      const item = page.locator(selector).first();
      const target = new URL(await item.getAttribute('href'),page.url()).href;
      await item.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(target,{waitUntil:'domcontentloaded'});
      await page.waitForLoadState('load');
    };
    await open('/');
    await page.waitForLoadState('load', {timeout:60000});
    const directory = page.locator('#nation-results');
    const links = directory.locator('.nation-link');
    const count = Number((await page.locator('.directory-totals dd').first().innerText()).replaceAll(',',''));
    assert(count > 5000);
    assert.equal(await links.count(), count, 'Every Directory link remains available in the homepage HTML');
    const picture = directory.locator(javaScriptEnabled ? 'li:not([hidden]) .directory-card-art.has-photo' : 'li').first();
    const background = await picture.evaluate(node => getComputedStyle(node).backgroundImage);
    if (javaScriptEnabled) {
      assert.match(background, /^url\(/, 'Visible Directory cards retain their photos');
      const visible = directory.locator('li:not([hidden])');
      assert.equal(await visible.count(), 25);
      await page.locator('#load-more').focus();
      await page.keyboard.press('Enter');
      assert.equal(await visible.count(), 50);
      assert.equal(await visible.nth(25).locator('a:focus').count(), 1);
    } else {
      assert.equal(background, 'none', 'The static Directory skips decorative thumbnail downloads');
      assert.equal(await directory.locator('[style*="background-image"], img').count(),0);
      assert(await links.last().isVisible(), 'The full static Directory remains visible');
      await follow('#nation-results .nation-link');
      assert.equal(await page.locator('main h1').count(), 1);
    }
    await open('/atlas-index/');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('href'),'#main');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/#main');
    await follow('main a[href="/atlas-index/regions/"]');
    assert(await page.locator('table tbody tr').count()>100);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Table overflow at '+width);
    await follow('table a[href="/regions/us-id/"]');
    await page.locator('.map-nations li').first().waitFor();
    const entries = await page.locator('.map-nations li').count();
    assert(javaScriptEnabled ? entries===20 : entries>20);
    await follow('.map-nations a[href*="nations/"]');
    assert(await page.locator('h3[id^="ref-"]').count()>0);
    await open('/sources/');
    assert.equal(await page.locator('[data-source-card]').count(),15);
    if (javaScriptEnabled) {
      await page.locator('[data-source-step="1"]').first().click();
      await page.locator('#source-16').waitFor();
      assert.equal(await page.locator('[data-source-card]').count(),15);
    }
    await follow('main a[href="/atlas-index/sources/"]');
    await follow('main li a[href*="/range-"]');
    await follow('main li a');
    assert.equal(await page.locator('main li').count(),15);
    await follow('main li a[href*="#ref-"]');
    const id = new URL(page.url()).hash;
    await page.locator(id).waitFor();
    assert(await page.locator(id+' a').first().getAttribute('href'));
    // Check a wrapped citation next to a lazy photo with wider text metrics.
    // A spacing-only pass can otherwise depend on the installed system fonts.
    if (width < 500) {
      await page.setViewportSize({width:320,height:850});
      await open('/nations/american-indian-movement/');
      await page.waitForLoadState('load');
      await page.locator('.citations').evaluateAll(rows => {
        for (const row of rows) row.style.letterSpacing = '.12em';
      });
      const sources = page.locator('.citations > a.citation');
      assert(await sources.count() > 0);
      const photos = page.locator('button.profile-photo-open');
      if (javaScriptEnabled) assert(await photos.count() > 0);
      const tiny = await sources.or(photos).evaluateAll(nodes => nodes.filter(node => {
        const {width,height} = node.getBoundingClientRect();
        return width < 24 || height < 24;
      }).map(node => node.getAttribute('href') || node.getAttribute('aria-label')));
      assert.deepEqual(tiny, [], 'Small profile targets with wrapped text');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Profile overflow at 320px');
      await follow('.citations > a.citation');
      await page.locator(new URL(page.url()).hash).waitFor();
    }
    assert.deepEqual(errors,[]);
    console.log({width,javaScriptEnabled,region:'Idaho',source:id});
    await context.close();
  }
} finally {
  await browser.close();
}
