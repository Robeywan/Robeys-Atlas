// Test Directory filtering, local exports and on-demand map lists in the final package.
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
const widths = [1280,320]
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
  const requests=[]
  page.on('request',r=>{if(r.resourceType()==='fetch'&&r.url().includes('/regions/'))requests.push(new URL(r.url()).pathname)})
  page.setDefaultTimeout(30000)
  page.on('pageerror', error => report.errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) report.errors.push(response.status() + ' ' + response.url())
  })
  const origin = 'https://indigenousnorthamerica.org/'
  const l=s=>page.locator(s)
  const open=async path=>{
    const res=await page.goto(new URL(path,base).href,{waitUntil:'domcontentloaded',timeout:60000})
    assert(res.ok())
    await l('main').waitFor()
  }
  const frame=async(label,selector)=>{
    assert(await l(selector).first().isVisible())
    const result=await page.evaluate(()=>{
      const box=document.documentElement
      return {overflow:box.scrollWidth-innerWidth,nodes:document.querySelectorAll('*').length,
        cards:document.querySelectorAll('#nation-results [data-nation]').length}
    })
    assert(result.overflow<=1,label+' overflow '+result.overflow)
    if(js){
      if(!await page.evaluate(()=>!!window.axe))await page.evaluate(axe.toString('utf8'))
      const audit=await page.evaluate(async({selector,tags})=>{
        const r=await window.axe.run(document.querySelector(selector),{runOnly:{type:'tag',values:tags},resultTypes:['violations','incomplete']})
        const detail=t=>[t.id,t.nodes.map(n=>n.target).slice(0,4)]
        return {violations:r.violations.map(detail),review:r.incomplete.map(detail),passes:r.passes.length}
      },{selector,tags})
      assert(audit.passes>0)
      assert.deepEqual(audit.violations,[],label+' '+JSON.stringify(audit.violations))
      Object.assign(result,audit)
    }
    if(process.env.ATLAS_PRIVATE_FRAMES){
      await l(selector).first().scrollIntoViewIfNeeded()
      await page.screenshot({path:process.env.ATLAS_PRIVATE_FRAMES+'/'+label+'-'+width+'.png'})
    }
    report.scans.push({width,js,label,...result})
    console.log(width,label,result.nodes,result.cards)
  }
  const visible=l('#nation-results > li:not([hidden])')
  const input=l('#search')
  try{
    await open('/')
    assert.deepEqual(requests,[])
    assert.equal(await l('#nation-results .nation-link').count(),Number((await l('.directory-totals dd').first().innerText()).replaceAll(',','')))
    if(!js){
      assert.equal(await visible.count(),await l('#nation-results > li').count())
      assert(await l('#nation-results a[href="nations/kanatak/"]').isVisible())
      await frame('plain-list','#nation-results > li')
      await l('[data-map-region="US-AK"]').focus()
      await page.keyboard.press('Enter')
      await page.waitForURL('**/regions/us-ak/',{waitUntil:'domcontentloaded',timeout:60000})
      await page.waitForLoadState('load',{timeout:180000})
      assert(await l('#map-result-nations-kanatak').isVisible())
      assert(await l('#regional-study-guides').isVisible())
      await frame('plain-alaska','.region-page')
      return
    }
    assert.equal(await visible.count(),25)
    assert.equal(await l('#nation-results [data-nation]').count(),25)
    assert.equal(await l('#nation-results .directory-card-art.has-photo').count(),await l('#nation-results .directory-card-credit').count())
    assert(await l('#nation-results .directory-card-credit').count()>0)
    await l('#load-more').focus()
    await page.keyboard.press('Enter')
    assert.equal(await visible.count(),50)
    assert.equal(await visible.nth(25).locator('a:focus').count(),1)
    const timing=await page.evaluate(()=>{
      let touched=0
      const target=document.querySelector('#nation-results')
      const observer=new MutationObserver(()=>{})
      observer.observe(target,{childList:true})
      const input=document.querySelector('#search')
      const times=[]
      for(const value of ['N','Ni','Nim','Nimí','Nimíi','Nimíip','Nimíipu','Nimíipuu']){
        const t=performance.now()
        input.value=value
        input.dispatchEvent(new Event('input',{bubbles:true}))
        times.push(performance.now()-t)
        touched+=observer.takeRecords().length
      }
      observer.disconnect()
      return {times,touched}
    })
    assert(timing.touched<=8*25*2,JSON.stringify(timing))
    report.scans.push({width,js,...timing})
    assert(await l('#nation-results [data-slug="nez-perce-nimiipuu"]').isVisible())
    await l('#region').selectOption('Pacific Northwest')
    await l('button[data-letter="N"]').click()
    await l('#sort').selectOption('sources')
    assert.equal(new URL(page.url()).searchParams.get('sort'),'sources')
    await page.reload({waitUntil:'domcontentloaded'})
    assert.equal(await l('#region').inputValue(),'Pacific Northwest')
    assert.equal(await l('#sort').inputValue(),'sources')
    assert.equal(await l('button[data-letter="N"]').getAttribute('aria-pressed'),'true')
    assert.equal(await input.inputValue(),'Nimíipuu')
    await l('.reset-filter').click()
    await input.fill('Kanatak')
    await l('#region').selectOption('Alaska')
    const save=l('#nation-results [data-bookmark="kanatak"]')
    await save.focus()
    await page.keyboard.press('Enter')
    assert.equal(await save.getAttribute('aria-pressed'),'true')
    assert.equal(await save.evaluate(n=>n===document.activeElement),true)
    await l('#saved-only').check()
    assert.equal(await visible.count(),1)
    if(width===320){
      const title=visible.locator('h3')
      const geometry=await title.evaluate(e=>({width:e.clientWidth,rows:e.clientHeight/parseFloat(getComputedStyle(e).lineHeight)}))
      assert(geometry.width>=180&&geometry.rows<1.1,JSON.stringify(geometry))
    }
    await frame('saved','#directory')
    const [download]=await Promise.all([page.waitForEvent('download'),l('.directory-export').click()])
    assert.equal(download.suggestedFilename(),'atlas-reading-list.txt')
    const data=readFileSync(await download.path(),'utf8')
    assert(data.includes('Kanatak\r\n'+origin+'nations/kanatak/'))
    assert(!data.includes('?')&&!data.includes('localhost'))
    await download.delete()
    await save.focus()
    await page.keyboard.press('Enter')
    assert.equal(await l('#saved-only:focus').count(),1)
    assert(await l('#empty-results').isVisible())
    await l('#empty-results [data-reset]').click()
    assert.equal(await l('#search:focus').count(),1)
    assert.deepEqual(requests,[])
    const select=l('#map-region-select')
    await page.route('**/regions/us-ak/',route=>route.abort(),{times:1})
    await select.selectOption('US-AK')
    const retry=page.getByRole('button',{name:'Try again',exact:true})
    await retry.waitFor()
    assert.equal(await l('.map-loading a').getAttribute('href'),'regions/us-ak/')
    await frame('map-retry','#map-results')
    await retry.focus()
    await page.keyboard.press('Enter')
    const tribes=page.getByRole('tab',{name:'Tribes',exact:true,selected:true})
    await tribes.waitFor()
    assert.equal(await l('#map-results-list>li').count(),20)
    await l('[data-map-tab="Museums"]').click()
    assert(await l('#map-results-list li').count()>0)
    assert.equal(await l('#map-results-list li:not([data-map-collection="Museums"])').count(),0)
    assert.deepEqual(requests,['/regions/us-ak/','/regions/us-ak/'])
    await frame('map-alaska','#map-results')
    let finished
    const stalled=new Promise(resolve=>{finished=resolve})
    let release
    const waiting=new Promise(resolve=>{release=resolve})
    await page.route('**/regions/us-id/',async route=>{
      finished()
      await waiting
      await route.continue().catch(()=>{})
    },{times:1})
    const request=page.waitForRequest('**/regions/us-id/')
    await select.selectOption('US-ID')
    await request
    await stalled
    await select.selectOption('US-AK')
    release()
    await tribes.waitFor()
    assert.equal(await l('#map-results h3').innerText(),'Alaska')
    assert.equal(new URL(page.url()).searchParams.get('place'),'US-AK')
    assert.equal(await l('#map-results[aria-busy]').count(),0)
    await input.fill('Alaska')
    await page.addStyleTag({content:'html{font-size:200%!important} *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}'})
    await frame('large-directory','#directory')
    await page.emulateMedia({forcedColors:'active'})
    await frame('focus-contrast','#map-results')
  }finally{await context.close()}
}
try{
  for(const width of widths)for(const js of [true,false])await exercise(width,js)
  assert.deepEqual(report.errors,[])
  console.log('Verified profile links, local exports, keyboard, region switching, errors and reflow.')
}catch(error){
  report.errors.push(error.message)
  throw error
}finally{
  if(output)writeFileSync(output,JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
