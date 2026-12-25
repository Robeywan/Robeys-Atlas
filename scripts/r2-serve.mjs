// Loopback only. This process serves the reduced Pages output, never the object copy.
import {createServer} from 'node:http';
import {readFileSync,readdirSync,createReadStream, statSync, realpathSync} from 'node:fs';
import {resolve, extname, sep} from 'node:path';
import assert from 'node:assert/strict';
const [dest,port='4381']=process.argv.slice(2);
assert(dest,'Usage: node scripts/r2-serve.mjs OUTPUT_DIR [PORT]');
const root=realpathSync(resolve(dest,'pages'));
const types={'.xml':'application/xml','.txt':'text/plain','.json':'application/json','.geojson':'application/geo+json','.js':'text/javascript',
  '.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webmanifest':'application/manifest+json'};
// Limit memory mode to the static package under test. There is no fallback to
// other paths and a changed file requires starting a new preview.
const snapshot=process.env.ATLAS_REVIEW_SNAPSHOT==='1'?new Map():null;
function collect(dir){
  for(const item of readdirSync(dir,{withFileTypes:true})){
    const file=resolve(dir,item.name);
    assert(!item.isSymbolicLink()&&file.startsWith(root+sep)&&realpathSync(file)===file);
    if(item.isDirectory()){collect(file);continue;}
    assert(item.isFile());
    const data=readFileSync(file);
    assert.equal(data.length,statSync(file).size);
    snapshot.set(file,data);
  }
}
if(snapshot)collect(root);
const server=createServer((req,res)=>{
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  try {
    let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if (pathname.endsWith('/')) pathname+='index.html';
    const file=resolve(root,'.'+pathname);
    const f=snapshot?file:realpathSync(file);
    if (!f.startsWith(root+sep)) throw Error('missing');
    const data=snapshot?.get(f);
    if(snapshot?!data:!statSync(f).isFile())throw Error('missing');
    res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream',
      'Content-Length':snapshot?data.length:statSync(f).size,'Cache-Control':'no-store','X-Robots-Tag':'noindex'});
    if(req.method==='HEAD') return res.end();
    if(snapshot)return res.end(data);
    createReadStream(f).on('error',()=>res.destroy()).pipe(res);
  } catch { res.writeHead(404).end('Missing preview file'); }
}).listen(Number(port),'127.0.0.1',()=>{const url='http://127.0.0.1:'+server.address().port+'/';console.log('Preview '+url);process.send?.(url)});
