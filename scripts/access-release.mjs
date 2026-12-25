// One gate for local reviews and GitHub Pages. No browser reports inside the artifact.
import {fork, spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync,mkdtempSync} from 'node:fs';
import {tmpdir,homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const dest=resolve(process.argv[2]),pages=join(dest,'pages');
assert(existsSync(join(pages,'index.html')),'Pass the packaged Atlas folder');
const local=resolve('.wcag');
const shared=join(homedir(),'Codex Projects','Tools','WCAG-2.2-AA','.wcag');
const require=createRequire(import.meta.url);
const dep=name=>require.resolve(name,{paths:[local,shared]});
const reports=mkdtempSync(join(tmpdir(),'atlas-access-'));
const edge=join(process.env['ProgramFiles(x86)']||'','Microsoft','Edge','Application','msedge.exe');
const env={...process.env,ATLAS_REVIEW_SNAPSHOT:'1',ATLAS_AXE:dep('axe-core/axe.min.js'),ATLAS_PLAYWRIGHT:join(dep('playwright/package.json'),'..','index.mjs'),
  WCAG_REPORT:join(reports,'review.json')};
if(!env.ATLAS_BROWSER&&existsSync(edge))env.ATLAS_BROWSER=edge;
console.log('Private review files',reports);
async function test(file,...args){
  const child=spawn(process.execPath,[file,...args],{stdio:'inherit',env,windowsHide:true});
  const [status]=await once(child,'exit');
  assert.equal(status,0,file+' failed');
}
await test('.wcag/check.cjs',pages,...process.argv.slice(3));
const server=fork('scripts/r2-serve.mjs',[dest,'0'],{env,windowsHide:true});
try{
  const url=await new Promise((resolve,reject)=>{
    server.once('message',resolve);
    server.once('exit',()=>reject(Error('Preview stopped')));
    server.once('error',reject);
  });
  await test('scripts/test-wcag.mjs',url,join(reports,'layouts.json'));
  await test('scripts/test-app-icons.mjs',url);
  await test('scripts/test-map-sources-and-cache.mjs',url,join(reports,'map-sources-and-cache.json'));
  await test('scripts/test-reference-reflow.mjs',url,join(reports,'reference-reflow.json'));
  await test('scripts/test-access-interactions.mjs',url,join(reports,'interactions.json'));
  await test('scripts/test-treaty-search.mjs',url,join(reports,'treaty-search.json'));
  await test('scripts/test-backdrop-people.mjs',url,join(reports,'portraits.json'));
  await test('scripts/test-home.mjs',url,join(reports,'home.json'));
  await test('scripts/test-collection-paging.mjs',url,join(reports,'collection-paging.json'));
  await test('scripts/test-r2-media.mjs',url,dest);
  await test('scripts/test-access-browser.mjs',url);
  await test('scripts/test-region-return.mjs',url,join(reports,'region-return.json'));
  await test('timeline/test-browser.mjs',url,join(reports,'views'));
  await test('timeline/test-reservation-zoom.mjs',url);
  await test('timeline/test-place-zoom.mjs',url);
  await test('timeline/test-region-explorer.mjs',url);
}finally{
  server.kill();
}
