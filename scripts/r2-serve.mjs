// Loopback only. This process serves the reduced Pages output, never the object copy.
import {createServer} from 'node:http';
import {createReadStream, statSync, realpathSync} from 'node:fs';
import {resolve, extname, sep} from 'node:path';
import assert from 'node:assert/strict';
const [dest,port='4381']=process.argv.slice(2);
assert(dest,'Usage: node scripts/r2-serve.mjs OUTPUT_DIR [PORT]');
const root=realpathSync(resolve(dest,'pages'));
const types={'.xml':'application/xml','.txt':'text/plain','.json':'application/json','.geojson':'application/geo+json','.js':'text/javascript',
  '.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  try {
    let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if (pathname.endsWith('/')) pathname+='index.html';
    const f=realpathSync(resolve(root,'.'+pathname));
    const meta=statSync(f);
    if (!f.startsWith(root+sep)||!meta.isFile()) throw Error('missing');
    res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream',
      'Content-Length':meta.size,'Cache-Control':'no-store','X-Robots-Tag':'noindex'});
    if(req.method==='HEAD') return res.end();
    createReadStream(f).on('error',()=>res.destroy()).pipe(res);
  } catch { res.writeHead(404).end('Missing preview file'); }
}).listen(Number(port),'127.0.0.1',()=>{const url='http://127.0.0.1:'+server.address().port+'/';console.log('Preview '+url);process.send?.(url)});
