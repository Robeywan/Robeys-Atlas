// The reference sentences contain long slash-separated phrases. Keep all the text
// reachable when readers enlarge it or use their own spacing and color settings.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.ATLAS_PLAYWRIGHT));
const base=new URL(process.argv[2]);
const routes=[
  "cape-fear-band-of-skarure-woccon-indians",
  "charity-chapel",
  "fairford",
  "haliwasaponi-indian-tribe",
  "hill-springs",
  "isaactown",
  "magnolia",
  "painttown",
  "sanctown",
  "snow-corner",
  "snowbird-community",
  "the-level",
  "tibbie",
  "wolftown",
  "yellowhill-community"
];
const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER||undefined});
const rows=[];
try{
  for(const js of [false,true]){
    const context=await browser.newContext({javaScriptEnabled:js,viewport:{width:320,height:800},
      reducedMotion:'reduce',hasTouch:true,forcedColors:js?'none':'active',serviceWorkers:'block'});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    for(const slug of routes){
      const response=await page.goto(new URL('nations/'+slug+'/',base).href,{waitUntil:'load'});
      assert(response.ok(),slug);
      const section=page.locator('main #identification-references');
      await section.waitFor({state:'visible'});
      const text=await section.innerText();
      assert(text.trim().length>90,slug);
      const link=section.locator('ol a[href]').first();
      await link.focus();
      assert(await link.evaluate(el=>el===document.activeElement),slug);
      const originalSize=await section.locator('li p').first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
      for(const large of [false,true]){
        if(large){
          await section.evaluate(el=>{
            const nodes=[el,...el.querySelectorAll('*')];
            const sizes=nodes.map(n=>parseFloat(getComputedStyle(n).fontSize));
            nodes.forEach((n,i)=>{
              for(const [key,value] of Object.entries({'font-size':(sizes[i]*2)+'px','line-height':'1.5','letter-spacing':'.12em','word-spacing':'.16em'}))
                n.style.setProperty(key,value,'important');
              if(n.matches('p'))n.style.setProperty('margin-block-end','2em','important');
            });
          });
        }
        const data=await section.evaluate(el=>({
          width:document.documentElement.scrollWidth,window:innerWidth,
          size:parseFloat(getComputedStyle(el.querySelector('li p')).fontSize),
          clipped:[...el.querySelectorAll('li,p')].filter(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1).length
        }));
        assert.equal(data.window,320);
        assert(data.width<=320,slug+' overflows at '+data.width);
        assert.equal(data.clipped,0,slug+' clipped references');
        if(large)assert(data.size>=originalSize*2-.001,slug+' did not enlarge');
        assert.equal(await section.innerText(),text,slug+' lost reference text');
        rows.push({slug,js,large,...data});
      }
    }
    await context.close();
    assert.deepEqual(errors,[]);
  }
  assert.equal(rows.length,routes.length*4);
  writeFileSync(process.argv[3],JSON.stringify(rows,null,2)+'\n');
  console.log({referenceReflow:rows.length,profiles:routes.length});
}finally{await browser.close()}
