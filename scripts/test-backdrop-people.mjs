// Exercise the homepage collage, all of its sitters and both community scenes.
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
  page.setDefaultTimeout(30000)
  page.on('pageerror', error => report.errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) report.errors.push(response.status() + ' ' + response.url())
  })
  const origin = 'https://indigenousnorthamerica.org/'
  const gallery = 'famous-people/portraits/'
  const subjects = [
    ['sitting-bull','Sitting Bull'],['comanche'],['geronimo','Geronimo'],['dohasan','Tohausen'],
    ['chin-cha-pee','Chin cha pee'],['grant-richards','Grant Richards'],['kennekuk','Kennekuk'],
    ['caddo'],['bod-a-sin','Bodasin']
  ]
  async function open(path) {
    const res=await page.goto(new URL(path,base).href,{waitUntil:'domcontentloaded',timeout:90000})
    assert(res?.ok(),path)
    await page.locator('main h1').first().waitFor({state:'attached'})
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+path)
  }
  async function check(label,scan=true){
    await page.evaluate(async()=>{
      // Force layout before checking font readiness, including after a text-size change.
      void document.documentElement.offsetWidth
      await document.fonts.ready
      void document.body.getBoundingClientRect()
    })
    await page.waitForLoadState('load',{timeout:60000})
    await page.evaluate(()=>document.fonts.ready.then(()=>true))
    const findings=await page.evaluate(()=>({
      overflow:document.documentElement.scrollWidth-innerWidth,
      outside:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>[el.localName,el.className,el.getBoundingClientRect().x,el.getBoundingClientRect().width,el.innerText?.slice(0,23)]).slice(0,8),
      heading:document.querySelectorAll('main h1').length,
      images:[...document.querySelectorAll('main img')].filter(x=>!x.hasAttribute('alt')).length
    }))
    assert(findings.overflow<=1 && findings.heading===1 && findings.images===0,label+' '+JSON.stringify(findings))
    const readings=await page.locator('.region-back p:visible, .page-hero .person-facts').evaluateAll(nodes=>nodes.map(el=>{
      const style=getComputedStyle(el)
      const Y=color=>color.match(/[0-9]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0)
      const fg=Y(style.color),bg=Y(style.backgroundColor)
      return {text:el.innerText,solid:style.backgroundColor.startsWith('rgb('),ratio:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)}
    }))
    for(const pair of readings)assert(pair.solid && pair.ratio>=4.5,JSON.stringify(pair))
    if(subjects.some(([slug])=>label===slug))assert(readings.length>0,label)
    const entry={width,js,label,readings,...findings}
    if(js&&scan){
      await page.evaluate(axe.toString('utf8'))
      Object.assign(entry,await page.evaluate(async tags=>{
        const r=await window.axe.run(document,{runOnly:{type:'tag',values:tags},resultTypes:['violations','incomplete']})
        const rule=q=>({id:q.id,nodes:q.nodes.map(n=>n.target)})
        return {passes:r.passes.length,violations:r.violations.map(rule),review:r.incomplete.map(rule)}
      },tags))
      if(entry.violations.length||!entry.passes)report.errors.push({label,width,violations:entry.violations})
    }
    report.scans.push(entry)
    if(process.env.ATLAS_PORTRAIT_PREVIEW)console.log(width,js,label)
  }
  async function verifyImages(locator,n){
    assert.equal(await locator.count(),n)
    for(const image of await locator.all()){
      await image.scrollIntoViewIfNeeded()
      const item=await image.evaluate(async el=>{
        await el.decode()
        return [el.alt,el.naturalWidth,el.naturalHeight]
      })
      assert(item[0].length>=18 && item[1]>=160 && item[2]>=160,JSON.stringify(item))
    }
  }
  async function activate(a,path) {
    const next=new URL(path,base).href
    assert.equal(await a.evaluate(el=>el.href),next)
    if(width===320)await a.tap()
    else{
      await a.focus()
      await page.keyboard.press('Enter')
    }
    await page.waitForURL(next,{waitUntil:'domcontentloaded',timeout:60000})
  }
  try{
    await open('famous-people/')
    assert.equal(await page.locator('[data-person-card]').count(),10)
    await activate(page.locator('main a[href$="famous-people/portraits/"]'),gallery)
    const cards=page.locator('main .panel-index li')
    assert.equal(await cards.count(),9)
    const schema=await page.evaluate(()=>[...document.querySelectorAll('script[type="application/ld+json"]')].map(el=>JSON.parse(el.textContent)).find(v=>v.mainEntity?.numberOfItems===9))
    assert.equal(schema?.url,origin+gallery)
    await verifyImages(cards.locator('img'),9)
    await check('Nine panels')
    if(js&&process.env.ATLAS_PORTRAIT_PREVIEW){
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await page.screenshot({path:process.env.ATLAS_PORTRAIT_PREVIEW+'/gallery-'+width+'.png',fullPage:true})
    }
    for(const [i,[slug,query]] of subjects.entries()){
      const path=(query?'famous-people/':'nations/')+slug+'/'
      const position=i+1
      const link=cards.nth(i).locator('h2 a')
      assert.equal(schema.mainEntity.itemListElement[i].url,origin+path)
      assert.equal(schema.mainEntity.itemListElement[i].position,position)
      const source=await cards.nth(i).locator('.panel-source').getAttribute('href')
      assert.match(source,/^https:\/\//)
      if(!query){
        assert.equal(await link.evaluate(el=>el.href),new URL(path,base).href)
        const response=await context.request.get(new URL(path,base).href)
        assert(response.ok() && (await response.text()).includes('rel="canonical" href="'+origin+path+'"'))
        continue
      }
      await activate(link,path)
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+path)
      assert(await page.locator('main #directory-profiles li a').count())
      assert(await page.locator('#sources li').count()>=3)
      await verifyImages(page.locator('main .person-picture img'),['geronimo','sitting-bull'].includes(slug)?2:1)
      assert(await page.locator('main .person-picture a').evaluateAll((els,source)=>els.some(el=>el.href===source),source))
      await check(slug)
      if(js&&process.env.ATLAS_PORTRAIT_PREVIEW&&['sitting-bull','grant-richards','dohasan'].includes(slug))
        await page.screenshot({path:process.env.ATLAS_PORTRAIT_PREVIEW+'/'+slug+'-'+width+'.png',fullPage:true})
      await activate(page.locator('main a[href$="portraits/#panel-'+position+'"]'),gallery+'#panel-'+position)
      await cards.nth(i).waitFor()
      assert.equal(await page.locator('main li:target').getAttribute('id'),'panel-'+position)
    }
    if(js){
      await open('famous-people/')
      for(const [slug,query] of subjects.filter(([,query])=>query)){
        const input=page.getByRole('searchbox',{name:'Search Famous People'})
        await input.fill(query)
        await input.press('Enter')
        await page.locator('#people-results h2 a[href$="/'+slug+'/"]').first().waitFor()
        assert(await page.locator('[data-person-card]').count()<=10)
        await check('Search for '+query,slug==='kennekuk')
      }
    }
    await open(gallery)
    await page.evaluate(()=>{
      const style=document.createElement('style')
      style.textContent='html{font-size:200%!important} *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}'
      document.head.append(style)
    })
    await check('Double text and increased spacing',false)
  }finally{await context.close()}
}
try{
  for(const width of widths)for(const js of [true,false])await exercise(width,js)
  assert.deepEqual(report.errors,[])
  console.log('Verified all nine panels, seven portraits and searches in',report.scans.length,'rendered states.')
}catch(error){
  report.errors.push(error.message)
  throw error
}finally{
  if(output)writeFileSync(output,JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
