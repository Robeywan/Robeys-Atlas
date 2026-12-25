import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';

const base = new URL(process.argv[2]);
const require = createRequire(import.meta.url);
const shared = join(process.env.USERPROFILE || '', 'Codex Projects', 'Tools', 'WCAG-2.2-AA', '.wcag');
const dep = name => require.resolve(name, {paths:[join(process.cwd(),'.wcag'), shared]});
const axe = readFileSync(process.env.ATLAS_AXE || dep('axe-core/axe.min.js'), 'utf8');
const {chromium} = await import(process.env.ATLAS_PLAYWRIGHT ? pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href : 'playwright');
const browser = await chromium.launch({headless:true,executablePath:process.env.ATLAS_BROWSER});
const report = [];
const address = path => new URL(path, base).href;

async function open(page, path) {
  const url = address(path);
  let response = await page.goto(url, {waitUntil:'load', timeout:50000});
  if (!response) response = await page.reload({waitUntil:'load',timeout:50000});
  assert(response?.ok(), path);
}

async function press(page, element, check) {
  await element.focus();
  assert(await element.evaluate(node => document.activeElement === node));
  await page.keyboard.press('Enter');
  if (check) await page.waitForURL(check, {waitUntil:'domcontentloaded',timeout:45000});
}

async function inspect(page, link) {
  await link.waitFor({state:'visible'});
  const {width,height} = await link.boundingBox();
  assert(width >= 24 && height >= 24, 'Return link target size');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow');
  await scan(page);
}

async function scan(page) {
  if (!await page.evaluate(() => Boolean(window.axe))) await page.evaluate(axe);
  const rules = await page.evaluate(async () => {
    const result = await window.axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']});
    return result.violations.map(rule => [rule.id,rule.nodes.map(node => node.target)]);
  });
  assert.deepEqual(rules, [], page.url());
}

async function checkReadable(element, {usePagerSurface = false} = {}) {
  assert(await element.isVisible());
  const presentation = await element.evaluate((node, usePagerSurface) => {
    const style = getComputedStyle(node);
    const luminance = color => {
      const channels = color.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(value => {
        const channel = Number(value) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const surface = usePagerSurface ? getComputedStyle(node.closest('.map-pagination')).backgroundColor : style.backgroundColor;
    const [dark, light] = [luminance(style.color), luminance(surface)].sort((a, b) => a - b);
    return {contrast:(light + 0.05) / (dark + 0.05), opaque:surface.startsWith('rgb('), weight:Number(style.fontWeight)};
  }, usePagerSurface);
  assert(presentation.opaque && presentation.contrast >= 4.5 && presentation.weight >= 700,
    `Expected bold text on a solid, high-contrast surface: ${JSON.stringify(presentation)}`);
}

async function checkGuideAlignment(page, section) {
  const layout = await page.locator('main .page-hero').evaluate(hero => {
    const rect = node => {
      const {left,right} = node.getBoundingClientRect();
      return {left,right};
    };
    return {
      hero:rect(hero),
      guides:rect(document.querySelector('section[aria-labelledby="regional-study-guides"]')),
      directory:rect(document.querySelector('.region-page'))
    };
  });
  assert(await section.isVisible());
  assert(Math.abs(layout.guides.left - layout.hero.left) <= 1, 'Regional list is indented from the heading');
  assert(Math.abs(layout.guides.left - layout.directory.left) <= 1 &&
    Math.abs(layout.guides.right - layout.directory.right) <= 1, 'Regional lists do not align');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Regional guides reflow');
}

async function checkRegionBrowse(page) {
  const list = page.locator('.region-page');
  const label = list.locator('label[class$="-filter"]:visible');
  const select = label.getByRole('combobox');
  await checkReadable(label);
  await checkReadable(label.locator('.map-filter-value'));
  assert.equal(await label.locator('.map-filter-value').innerText(),
    await select.evaluate(el => el.selectedOptions[0].label));
  const target = await select.boundingBox();
  assert(target?.width >= 24 && target.height >= 24, 'Regional filter target');
  await checkReadable(list.getByRole('status'));
  await checkReadable(list.getByRole('navigation', {name:/ directory pages$/}));
}

async function checkAlaskaGuides(page, {scanWithAxe = true} = {}) {
  const heading = page.getByRole('heading',{name:'Alaska Study Guides', level:2});
  assert.equal(new URL(page.url()).hash,'#regional-study-guides');
  await heading.waitFor({state:'visible'});
  await page.locator('#regional-study-guides:focus').waitFor();
  const section = page.getByRole('region',{name:'Alaska Study Guides'});
  await checkGuideAlignment(page, section);
  const guide = section.getByRole('link',{
    name:'Alaska through the villages of Kodiak',exact:true
  });
  if (scanWithAxe) await scan(page);
  await guide.press('Enter');
  await page.waitForURL('**/studies/alaska-through-the-villages-of-kodiak/',{waitUntil:'load'});
  const back = page.getByRole('link',{name:'Alaska Study Guides',exact:true});
  if (scanWithAxe) await scan(page);
  await back.press('Enter');
  await page.waitForURL('**/regions/us-ak/#regional-study-guides',{waitUntil:'load'});
  await page.locator('#regional-study-guides:focus').waitFor();
  await page.keyboard.press('Tab');
  assert(await section.getByRole('link').first().evaluate(el => el === document.activeElement),
    'Tab from the returning heading should reach the first guide');
}

try {
  for (const width of [1280,320]) {
    const context = await browser.newContext({viewport:{width,height:850},hasTouch:width===320,
      isMobile:width===320,reducedMotion:'reduce',serviceWorkers:'block'});
    await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(18000);
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await open(page, '/');
    await press(page, page.locator('[data-map-region="US-ID"]'), '**/?place=US-ID#map');
    const results = page.locator('#map-results');
    const tab = name => results.getByRole('tab',{name,exact:true});
    const selectedTab = async name => assert.equal(await tab(name).getAttribute('aria-selected'),'true');
    await selectedTab('Tribes');
    const bannock = results.locator('a[id="map-result-nations-bannock"]');
    const zoom = page.locator('[data-map-zoom="in"]');
    await press(page, zoom);
    const map = page.locator('#region-map');
    const view = await map.getAttribute('viewBox');
    const stay = await bannock.getAttribute('href');
    assert(new URL(stay).searchParams.get('from-region') === 'US-ID');
    await press(page, bannock, '**/nations/bannock/?*');
    const back = page.getByRole('link',{name:'Back to the Idaho regional directory',exact:true}).and(page.locator('.region-back-link')).first();
    await inspect(page, back);
    assert.equal(new URL(await back.getAttribute('href')).pathname, '/');
    await press(page, back, url => url.pathname==='/'&&url.hash==='#map-result-nations-bannock');
    await selectedTab('Tribes');
    assert.equal(await page.locator('#map-region-select').inputValue(),'US-ID');
    assert.equal(await map.getAttribute('viewBox'),view);
    await page.waitForFunction(() => document.activeElement?.id === 'map-result-nations-bannock');
    report.push({width,check:'Idaho to Bannock and back, including filter, zoom, focus and record'});

    await open(page,'/?place=US-ND#map');
    await tab('Tribes').focus();
    await page.keyboard.press('ArrowRight');
    await selectedTab('Famous People');
    assert(await tab('Famous People').evaluate(el => document.activeElement === el));
    await page.keyboard.press('Tab');
    assert(await results.getByRole('tabpanel',{name:'Famous People'}).evaluate(el => document.activeElement === el));
    const next = results.getByRole('button',{name:'Next',exact:true});
    await press(page,next);
    const selected = results.locator('a[id^="map-result-famous-people-"]').nth(3);
    const key = await selected.getAttribute('id');
    const url = new URL(await selected.getAttribute('href'));
    assert.equal(url.searchParams.get('map-page'),'2');
    await press(page,selected,'**'+url.pathname+'?*');
    const returnLink = page.getByRole('link',{name:'Back to the North Dakota regional directory',exact:true}).and(page.locator('.region-back-link')).first();
    await inspect(page,returnLink);
    await press(page,returnLink,url => url.pathname==='/'&&url.hash==='#'+key);
    await selectedTab('Famous People');
    assert.match(await results.locator('.map-page-summary').innerText(),/21.40/);
    await page.waitForFunction(id=>document.activeElement?.id===id,key);
    report.push({width,check:'Page two, Famous People filter and exact record restored'});

    await open(page,'/?place=US-ID#map');
    await press(page,tab('Maps'));
    const maps = results.locator('a[id^="map-result-historical-maps-at-"]');
    const historyMap = maps.first();
    const original = new URL(await historyMap.getAttribute('href'));
    await press(page,historyMap,'**/historical-maps/?*'+original.hash);
    const mapReturn = page.locator(original.hash).getByRole('link',{name:'Back to the Idaho regional directory',exact:true}).first();
    await inspect(page,mapReturn);
    await press(page,mapReturn,url => url.pathname==='/'&&url.hash.startsWith('#map-result-historical-maps-at-'));
    await selectedTab('Maps');
    report.push({width,check:'Return from an individual historical map'});

    for (const [collection, region, name, keyPrefix] of [
      ['Treaties','US-ID','Idaho','treaties-'], ['Guides','US-ID','Idaho','studies-'],
      ['Historic Sites','US-ND','North Dakota','nations-'], ['Museums','US-ND','North Dakota','nations-'],
      ['Other Entries','US-ND','North Dakota','nations-'],
      ['Tribes','US-MN','Minnesota','nations-'], ['Famous People','US-MN','Minnesota','famous-people-'],
      ['Treaties','US-MN','Minnesota','treaties-'], ['Maps','US-MN','Minnesota','historical-maps-at-'],
      ['Historic Sites','US-MN','Minnesota','nations-'], ['Guides','US-MN','Minnesota','studies-'],
      ['Museums','US-MN','Minnesota','nations-'], ['Other Entries','US-MN','Minnesota','treaties-records-']
    ]) {
      await open(page,'/?place='+region+'#map');
      await press(page,tab(collection));
      const record = results.locator('a[id^="map-result-'+keyPrefix+'"]').first();
      const key = await record.getAttribute('id');
      const destination = new URL(await record.getAttribute('href'));
      await press(page,record,url => url.pathname === destination.pathname && url.hash === destination.hash);
      const returnToRegion = page.locator(destination.hash || 'main').getByRole('link',{
        name:'Back to the '+name+' regional directory',exact:true
      }).and(page.locator('.region-back-link')).first();
      await inspect(page,returnToRegion);
      await press(page,returnToRegion,url => url.pathname === '/' && url.hash === '#'+key);
      await selectedTab(collection);
      await page.waitForFunction(id => document.activeElement?.id === id,key);
      report.push({width,check:'Return from '+collection+' with the filter and result focus restored'});
    }

    await open(page,'/?place=US-ID#map');
    await press(page,tab('Guides'));
    const chronology = results.locator('a[id="map-result-timeline-regions-us-id"]');
    await press(page,chronology,'**/timeline/regions/us-id/?*');
    const timelineReturn = page.getByRole('link',{name:'Back to the Idaho regional directory',exact:true}).first();
    await inspect(page,timelineReturn);
    await press(page,timelineReturn,url=>url.pathname==='/'&&url.hash==='#map-result-timeline-regions-us-id');
    assert.equal(await page.locator('#map-region-select').inputValue(),'US-ID');
    await selectedTab('Guides');
    assert(await chronology.evaluate(el => document.activeElement === el));
    report.push({width,check:'Return from a regional Timeline'});

    await open(page,'/?place=BM#map');
    const bermudaEntry = results.locator('a[id^="map-result-nations-"]').first();
    const bermudaId = await bermudaEntry.getAttribute('id');
    const bermudaPath = new URL(await bermudaEntry.getAttribute('href')).pathname;
    await press(page,bermudaEntry,url => url.pathname === bermudaPath);
    const bermudaReturn = page.getByRole('link',{name:'Back to the Bermuda regional directory',exact:true}).first();
    await inspect(page,bermudaReturn);
    await press(page,bermudaReturn,url => url.searchParams.get('place') === 'BM' && url.hash === '#'+bermudaId);
    await page.waitForFunction(id => document.activeElement?.id === id,bermudaId);
    report.push({width,check:'Return to the exact listing in a region without pagination'});

    const newTab = await context.newPage();
    await open(newTab, '/nations/bannock/?from-region=US-ID&from-directory=map&collection=Directory');
    const newBack = newTab.getByRole('link',{name:'Back to the Idaho regional directory',exact:true}).first();
    await press(newTab,newBack,url => url.pathname==='/'&&url.hash==='#map-result-nations-bannock');
    assert.equal(await newTab.getByRole('tab',{name:'Tribes',exact:true}).getAttribute('aria-selected'),'true');
    await newTab.waitForFunction(()=>document.activeElement?.id==='map-result-nations-bannock');
    await open(newTab,'/nations/bannock/?from-region=US-ID&from-directory=map&return=https://example.net/');
    assert.equal(new URL(await newTab.locator('.region-back-link').getAttribute('href')).origin,base.origin);
    await newTab.close();
    report.push({width,check:'New tab and untrusted return URL'});

    await open(page,'/regions/us-id/');
    const list = page.locator('.region-page');
    const listFilter = list.locator('select[data-idaho-filter]');
    await checkRegionBrowse(page);
    await listFilter.selectOption('Directory');
    const item = list.locator('#map-result-nations-bannock');
    await press(page,item,'**/nations/bannock/?*');
    const listBack = page.getByRole('link',{name:'Back to the Idaho regional directory',exact:true}).first();
    assert.equal(new URL(await listBack.getAttribute('href')).pathname,'/regions/us-id/');
    await press(page,listBack,'**/regions/us-id/');
    assert.equal(await listFilter.inputValue(),'Directory');
    report.push({width,check:'Static regional directory with scripts enabled'});

    await open(page,'/?place=US-AK#map');
    await selectedTab('Tribes');
    await checkReadable(results.locator('.map-page-summary:visible'), {usePagerSurface:true});
    const alaskaGuides = results.getByRole('link',{name:'Alaska Study Guides',exact:true});
    assert.equal(await alaskaGuides.evaluate(el => getComputedStyle(el).textDecorationLine),'underline');
    await inspect(page,alaskaGuides);
    if (width === 320) {
      await alaskaGuides.tap();
      await page.waitForURL('**/regions/us-ak/#regional-study-guides');
    } else {
      await press(page,alaskaGuides,'**/regions/us-ak/#regional-study-guides');
    }
    await checkRegionBrowse(page);
    await checkAlaskaGuides(page);
    const alaskaStatus = list.getByRole('status');
    assert.match(await alaskaStatus.innerText(), /^Alaska\. Showing 1–20 of \d+\. Page 1 of \d+\.$/);
    await press(page,list.getByRole('button',{name:'Next',exact:true}));
    assert.match(await alaskaStatus.innerText(), /^Alaska\. Showing 21–40 of \d+\. Page 2 of \d+\.$/);
    await checkReadable(alaskaStatus);
    await list.getByRole('combobox',{name:'Browse Alaska'}).selectOption('Study Guides');
    const guideRows = list.locator('.map-nations > li');
    const guideCount = await guideRows.count();
    assert(guideCount > 0);
    assert.equal(await guideRows.locator('a[id^="map-result-studies-"]').count(), guideCount);
    assert.equal(await list.locator('.map-filter-value').innerText(), `Study Guides (${guideCount})`);
    assert.equal(await alaskaStatus.innerText(), `Alaska. Showing 1–${guideCount} of ${guideCount}. Page 1 of 1.`);
    assert.equal(await list.getByRole('navigation',{name:'Alaska directory pages'}).count(),0);
    await checkReadable(alaskaStatus);
    await list.getByRole('combobox',{name:'Browse Alaska'}).selectOption('');
    if (width === 320) {
      const zoomText = await page.addStyleTag({content:'html { font-size:200% }'});
      const value = list.locator('.map-filter-value > span');
      assert(await value.evaluate(el => {
        const range = new Range();
        range.selectNodeContents(el);
        const bounds = el.getBoundingClientRect();
        return [...range.getClientRects()].every(line => line.left >= bounds.left - 1 && line.right <= bounds.right + 1);
      }), 'The selected option should wrap with enlarged text');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Regional directory reflow with enlarged text');
      await zoomText.evaluate(el => el.remove());
    }
    await page.emulateMedia({forcedColors:'active'});
    await scan(page);
    await page.emulateMedia({forcedColors:'none'});
    report.push({width,check:'Alaska map shortcut, regional guide list and reciprocal link'});
    report.push({width,check:'Shared Alaska and Idaho filter and pagination contrast, focus, and reflow'});

    assert.deepEqual(errors,[]);
    await context.close();

    const text = await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false,
      reducedMotion:'reduce',serviceWorkers:'block'});
    await text.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
    const viewText = await text.newPage();
    await open(viewText, '/regions/us-id/');
    await press(viewText,viewText.locator('#map-result-nations-bannock'),'**/nations/bannock/');
    const textBack = viewText.locator('main > .region-back a[data-return-region="US-ID"]');
    assert(await textBack.isVisible());
    await press(viewText,textBack,'**/regions/us-id/#map-result-nations-bannock');
    assert(await viewText.locator('#map-result-nations-bannock').isVisible());
    report.push({width,check:'No-script return from Bannock directly to the source row'});
    await open(viewText,'/regions/us-ak/');
    const choice=viewText.locator('details.region-place-list > summary');
    await choice.focus();
    await viewText.keyboard.press('Enter');
    await viewText.locator('details.region-place-list[open] li > a').first().waitFor();
    const placeLinks=await viewText.locator('details.region-place-list li > a').evaluateAll(links=>links.map(a=>new URL(a.href).pathname));
    const catalog=await viewText.request.get(new URL('/timeline/catalog.json',base).href);
    assert(catalog.ok());
    const expected=Object.entries((await catalog.json()).places).filter(([,p])=>p.code==='US-AK').map(([id])=>'/timeline/places/'+id+'/');
    assert.deepEqual(placeLinks.sort(),expected.sort(),'Every Alaska place is accessible by HTML link');
    await viewText.keyboard.press('Space');
    assert(!await viewText.locator('details.region-place-list').evaluate(d=>d.open));
    assert(await choice.evaluate(el=>el===document.activeElement));
    report.push({width,check:'Keyboard operation and complete Alaska place listing without scripts'});
    await open(viewText,'/famous-people/aaron-leggett/');
    await checkReadable(viewText.locator('.page-hero .person-facts'));
    await open(viewText,'/studies/tyonek-through-community-history-and-public-records/');
    const eventList=viewText.locator('details.linked-events');
    const summary=eventList.locator('summary');
    await checkReadable(summary);
    assert(!await eventList.evaluate(el=>el.open));
    await press(viewText,summary);
    const actual=await eventList.locator('li > a').evaluateAll(list=>list.map(el=>new URL(el.href).pathname));
    const data=await viewText.request.get(new URL('/timeline/events.json',base).href);
    assert(data.ok());
    const wanted=(await data.json()).filter(row=>row.studies?.includes('tyonek-through-community-history-and-public-records')).map(row=>row.url);
    assert(wanted.length>3);
    assert.deepEqual(actual.sort(),wanted.sort());
    await viewText.keyboard.press('Tab');
    assert(await eventList.locator('li > a').first().evaluate(el=>el===document.activeElement));
    await viewText.keyboard.press('Shift+Tab');
    await viewText.keyboard.press('Space');
    assert(await summary.evaluate(el=>el===document.activeElement&&!el.parentElement.open));
    report.push({width,check:'Profile facts contrast and keyboard access to all related study events without scripts'});
    await press(viewText,viewText.getByRole('link',{name:'Alaska Study Guides',exact:true}),'**/regions/us-ak/#regional-study-guides');
    await checkAlaskaGuides(viewText, {scanWithAxe:false});
    report.push({width,check:'Alaska regional guide list and reciprocal link without scripts'});
    await text.close();

    const staticAudit = await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    try {
      await staticAudit.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin !== base.origin) return route.abort();
        if (!route.request().isNavigationRequest()) return route.continue();
        // Keep axe's timers available while blocking the application's scripts.
        const response = await route.fetch();
        const headers = {...response.headers(),'content-security-policy':"script-src 'none'"};
        await route.fulfill({response,headers});
      });
      const staticPage = await staticAudit.newPage();
      await open(staticPage,'/regions/us-ak/');
      assert(await staticPage.locator('select[data-alaska-filter]').evaluate(select=>select.parentElement.hidden));
      await press(staticPage,staticPage.getByRole('link',{name:'Alaska Study Guides',exact:true}),'**/regions/us-ak/#regional-study-guides');
      await checkAlaskaGuides(staticPage);
      report.push({width,check:'Alaska guide list and reading accessibility with site scripts blocked'});
    } finally {
      await staticAudit.close();
    }

    const tabContext = await browser.newContext({viewport:{width,height:850},hasTouch:width===320,
      isMobile:width===320,reducedMotion:'reduce',serviceWorkers:'block'});
    await tabContext.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
    const tabPage = await tabContext.newPage();
    await open(tabPage,'/?place=US-ND#map');
    const tabList = tabPage.getByRole('tablist',{name:'North Dakota collections'});
    const active = tabList.locator('[aria-selected="true"]');
    await active.focus();
    await tabPage.keyboard.press('End');
    assert.equal(await active.innerText(),'Other Entries');
    await tabPage.keyboard.press('Home');
    assert.equal(await active.innerText(),'Tribes');
    const museum = tabList.getByRole('tab',{name:'Museums',exact:true});
    if (width === 320) await museum.tap();
    else await press(tabPage,museum);
    assert.equal(await active.innerText(),'Museums');
    const panel = tabPage.getByRole('tabpanel',{name:'Museums'});
    await panel.locator('#map-result-nations-turtle-mountain-chippewa-heritage-center').waitFor({state:'visible'});
    assert.equal(await panel.getByRole('link',{name:/Mandan$/}).count(),0);
    await tabPage.addStyleTag({content:'html{font-size:200%!important}body *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}'});
    await tabPage.emulateMedia({forcedColors:'active'});
    assert(await tabList.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    assert(await tabPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    for (const control of await tabList.getByRole('tab').all()) {
      const bounds=await control.boundingBox();
      assert(bounds.width>=24&&bounds.height>=24);
    }
    await scan(tabPage);
    report.push({width,check:'All collection tabs, museum selection, touch emulation, text spacing, 200% text and forced colors'});
    await tabPage.selectOption('#map-region-select','US-SD');
    assert.equal(await tabPage.getByRole('tablist',{name:'South Dakota collections'}).locator('[aria-selected="true"]').innerText(),'Tribes');
    report.push({width,check:'Selecting a new state opens its own Tribes tab'});

    await open(tabPage,'/?place=US-OK#map');
    const oklahomaTabs = tabPage.getByRole('tablist',{name:'Oklahoma collections'});
    assert.equal(await oklahomaTabs.locator('[aria-selected="true"]').innerText(),'Tribes');
    const oklahomaMuseums = oklahomaTabs.getByRole('tab',{name:'Museums',exact:true});
    if (width === 320) await oklahomaMuseums.tap();
    else await press(tabPage,oklahomaMuseums);
    const museumPanel = tabPage.getByRole('tabpanel',{name:'Museums'});
    assert.equal(await museumPanel.locator('.map-nations > li').count(),20);
    assert(await museumPanel.getByRole('button',{name:'Next',exact:true}).isEnabled());
    const adawe = museumPanel.locator('#map-result-nations-adawe-cultural-center-and-museum');
    await press(tabPage,adawe,'**/nations/adawe-cultural-center-and-museum/?*');
    const oklahomaReturn = tabPage.getByRole('link',{name:'Back to the Oklahoma regional directory',exact:true}).first();
    await inspect(tabPage,oklahomaReturn);
    await press(tabPage,oklahomaReturn,url=>url.pathname==='/'&&url.hash==='#map-result-nations-adawe-cultural-center-and-museum');
    assert.equal(await oklahomaMuseums.getAttribute('aria-selected'),'true');
    await tabPage.waitForFunction(()=>document.activeElement?.id==='map-result-nations-adawe-cultural-center-and-museum');
    report.push({width,check:'Oklahoma Museums, 20 per page and exact return to the Adawe Cultural Center'});
    await tabContext.close();
  }
} finally {
  await browser.close();
}
if (process.argv[3]) writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');
console.log(report.length,'regional directory return scenarios passed');
