// Exercise the actual packaged service worker with and without cacheable pages.
// This loopback-only proxy only changes cache policy, never the site content.
import assert from 'node:assert/strict';
import {createServer,get} from 'node:http';
import {once} from 'node:events';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const preview=process.argv[2];
assert.match(preview,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const points=['koliganek','nikolski','wrangell','former-newtok-niugtaq','mertarvik',
  'presentday-sitka','presentday-salamatof'].map(key=>'ak-reviewed-'+key);
const {chromium}=await import(process.env.ATLAS_PLAYWRIGHT?pathToFileURL(process.env.ATLAS_PLAYWRIGHT).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
const checks=[],saved=[];
try{
for(const publicMode of [false,true]){
const server=createServer((request,response)=>{
  if(!request.url.startsWith('/')||request.url.startsWith('//')||request.method!=='GET')return response.writeHead(400).end();
  const url=new URL(request.url,preview);
  if(url.origin!==new URL(preview).origin) return response.writeHead(400).end();
  const upstream=get(url,r=>{
    const headers={...r.headers};
    if(publicMode&&url.pathname!=='/sw.js')headers['cache-control']='public, max-age=600';
    response.writeHead(r.statusCode,headers);r.pipe(response);
  });
  upstream.on('error',err=>response.destroy(err));
  response.on('close',()=>upstream.destroy());
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port+'/';
try{
for(const width of [320,1366]){
 const page=await browser.newPage({viewport:{width,height:width===320?650:880},reducedMotion:width===1366?'reduce':'no-preference'});
 const errors=[];
 let online=true;
 page.on('response',r=>{if(online&&r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url())});
 page.on('requestfailed',r=>{if(online&&r.url().startsWith(base))errors.push(r.failure().errorText+' '+r.url())});
 page.on('pageerror',err=>errors.push(err.message));
 for(const id of points){
   const url=base+'timeline/places/'+id+'/?mode=place';

   const doc=await page.goto(url,{waitUntil:'domcontentloaded'});
   assert.equal(doc.status(),200);
   assert(!await page.locator('h1').first().innerText().then(text=>/unavailable offline/i.test(text)),id);
   await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
   const credits=page.locator('.tl-map .tc-root .tc-credits');
   const summary=credits.locator('summary');
   await summary.waitFor({state:'visible'});
   await summary.focus();
   await page.waitForFunction(()=>{const r=document.activeElement.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;},undefined,{timeout:3000});
   await page.keyboard.press('Enter');
   const sheet=credits.locator('.tc-sheet');
   await sheet.waitFor({state:'visible'});
   const links=sheet.getByRole('link');
   const count=await links.count();
   assert(count>1,id+' needs sources');
   const steps=[];
   for(let n=0;n<count;n++){
     await page.keyboard.press('Tab');
     const link=links.nth(n);
     await page.waitForFunction(()=>{
       const el=document.activeElement;
       const sheet=el.closest('.tc-sheet');
       if(!sheet)return false;
       const r=el.getBoundingClientRect(),p=sheet.getBoundingClientRect();
       return r.top>=Math.max(0,p.top)&&r.bottom<=Math.min(innerHeight,p.bottom);
     },undefined,{timeout:3000});
     const info=await link.evaluate(el=>{
       const sheet=el.closest('.tc-sheet');
       const r=el.getBoundingClientRect(),p=sheet.getBoundingClientRect();
       const y=Math.floor((Math.max(r.top,p.top)+Math.min(r.bottom,p.bottom))/2);
       const x=el.getClientRects()[0].x+3;
       return {focused:document.activeElement===el,visible:Math.min(r.bottom,p.bottom,innerHeight)-Math.max(r.top,p.top,0)>4, unobscured:el.contains(document.elementFromPoint(x,y)),name:el.textContent,scroll:sheet.scrollTop};
     });
     steps.push(info);
     assert(info.focused&&info.visible&&info.unobscured,JSON.stringify({id,width,n,info}));
   }
   for(let n=0;n<count;n++)await page.keyboard.press('Shift+Tab');
   assert(await summary.evaluate(el=>document.activeElement===el));
   await page.keyboard.press('Space');
   await sheet.waitFor({state:'hidden'});
   assert(await summary.evaluate(el=>document.activeElement===el));
   checks.push({id,width,steps,cacheable:publicMode});
   await page.waitForLoadState('load');
 }
 assert.deepEqual(errors,[]);
 assert(await page.evaluate(()=>!!navigator.serviceWorker.controller));
 if(publicMode){
   const url=page.url();
   await page.waitForFunction(async url=>{for(const name of await caches.keys())if(name.endsWith('pages-v1')&&await(await caches.open(name)).match(url))return true;return false;},url);
   online=false;
   await page.context().setOffline(true);
   const response=await page.reload({waitUntil:'domcontentloaded'});
   assert(response.ok()&&response.fromServiceWorker());
   assert.match(await page.locator('h1').first().innerText(),/Salamatof/);
   await page.context().setOffline(false);
   saved.push({url,width});
 }
 assert.deepEqual(errors,[]);
 await page.close();
}
}finally{server.close()}
}
assert.equal(checks.length,28);
assert.equal(saved.length,2);
const report={checks,saved};
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');
console.log('Map source panels',checks.length,'focused links',checks.reduce((n,x)=>n+x.steps.length,0),'offline page returns',saved.length);
}finally{await browser.close()}
