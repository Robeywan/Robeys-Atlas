import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {appIconVersion} from '../pwa-shell.mjs';

const base = new URL(process.argv[2]);
const url = path => new URL(path, base).href;
const iconPath = name => '/icons/' + name + '.png?v=' + appIconVersion;
const icons = [
  ['icon-192', 192, 'any'],
  ['icon-512', 512, 'any'],
  ['icon-maskable-512', 512, 'maskable'],
];
const apple = iconPath('apple-touch-icon');
const {chromium} = await import(process.env.ATLAS_PLAYWRIGHT
  ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright');

const browser = await chromium.launch({headless: true, executablePath: process.env.ATLAS_BROWSER});
try {
  for (const width of [1280, 320]) {
    const context = await browser.newContext({viewport: {width, height: 850},
      hasTouch: width < 500, isMobile: width < 500, serviceWorkers: 'block', javaScriptEnabled: false});
    await context.route('**/*', route => new URL(route.request().url()).origin === base.origin
      ? route.continue() : route.abort());
    const page = await context.newPage();
    for (const path of ['/', '/timeline/', '/about/', '/install/', '/offline.html']) {
      assert((await page.goto(url(path), {waitUntil: 'domcontentloaded'})).ok(), path);
      const manifest = await page.locator('link[rel="manifest"]').getAttribute('href');
      const touch = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
      assert.equal(new URL(manifest, page.url()).href, url('/manifest.webmanifest'), path);
      assert.equal(new URL(touch, page.url()).href, url(apple), path);
      if (path === '/about/') {
        const credit = page.locator('#app-icon-credit');
        assert((await credit.innerText()).trim().length > 0);
        assert.match(await credit.getByRole('link').first().getAttribute('href'), /^https:\/\//);
      }
    }
    await page.goto(url('/install/'), {waitUntil: 'domcontentloaded'});
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('href'), '#main');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/#main');
    assert.equal(await page.locator('header img').getAttribute('alt'), '');
    await page.getByRole('heading', {name: 'Install Indigenous North America'}).waitFor();
    await context.close();
  }

  const context = await browser.newContext();
  const response = await context.request.get(url('/manifest.webmanifest'));
  assert(response.ok(), 'App manifest');
  const manifest = await response.json();
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  assert.deepEqual(manifest.icons.map(({src, sizes, type, purpose}) =>
    [new URL(src, response.url()).href, sizes, type, purpose]),
  icons.map(([name, size, purpose]) => [url(iconPath(name)), size + 'x' + size, 'image/png', purpose]));

  const page = await context.newPage();
  assert((await page.goto(url('/install/'))).ok());
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  const offlinePage = await context.newPage();
  const fallback = await offlinePage.goto(url('/app-icon-offline-check/'));
  assert(fallback.ok() && fallback.fromServiceWorker(), 'Offline shell');
  await offlinePage.getByRole('heading', {name: 'This page is unavailable offline'}).waitFor();
  assert.equal(await offlinePage.locator('header img').getAttribute('alt'), '');
  const expected = icons.map(([name, size]) => [url(iconPath(name)), size]);
  expected.push([url(apple), 180]);
  const decoded = await offlinePage.evaluate(async sources => {
    return Promise.all(sources.map(async ([source]) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }));
  }, expected);
  assert.deepEqual(decoded, expected.map(([, size]) => [size, size]));
  console.log('App manifest, desktop and narrow no-script navigation, portrait credit and offline icons passed.');
} finally {
  await browser.close();
}
