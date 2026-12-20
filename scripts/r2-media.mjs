// Only approved originals whose byte identity and local fallback have been
// checked are eligible. The fallback retains its established Pages URL.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

export const mediaName = /^assets\/(?:(?:profile-visuals|historical-maps|famous-people)\/[\w-][\w.-]*\.jpe?g|indigenous-american-nations-16th-century-2024\.jpg)$/;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const valid = s => /^[a-f0-9]{64}$/.test(s);
export function readPreviews() {
  const data=JSON.parse(readFileSync(new URL('r2-previews.json',import.meta.url)));
  const out=new Map();
  for(const r of data){
    assert(mediaName.test(r.name) && !out.has(r.name) && valid(r.preview) && valid(r.original),r.name);
    assert(Number.isInteger(r.width) && Number.isInteger(r.height) && r.width>0 && r.height>0);
    out.set(r.name,r);
  }
  return out;
}
export function previewBytes(meta){
  assert(valid(meta.preview));
  const b=readFileSync(new URL('r2-previews/'+meta.preview+'.jpg',import.meta.url));
  assert.equal(hash(b),meta.preview,meta.name);
  assert.equal(b.readUInt16BE(0),0xffd8);
  // The generated web copies contain no EXIF, XMP or comments.
  let frame=false;
  for(let n=2;n<b.length;){
    assert.equal(b[n++],255,meta.name);
    const t=b[n++];
    if(t===218)break;
    assert(![225,237,254].includes(t),meta.name);
    const length=b.readUInt16BE(n);
    assert(length>=2 && n+length<=b.length,meta.name);
    if([192,193,194].includes(t)){
      assert.equal(b.readUInt16BE(n+3),meta.height);
      assert.equal(b.readUInt16BE(n+5),meta.width);
      frame=true;
    }
    n+=length;
  }
  assert(frame,meta.name);
  return b;
}
export function addOriginals(input,origin,verified,moved,pending) {
  for(const meta of readPreviews().values()){
    const {name}=meta;
    if(moved.has(name) || pending.some(r=>r.name===name))continue;
    const b=readFileSync(join(input,name)),sha256=hash(b);
    if(sha256!==meta.original)continue; // Never publish a stale thumbnail over a changed file.
    const prefix=sha256.slice(0,16),file=name.split('/').pop();
    const row={name,sha256,bytes:b.length,card:name,
      key:'preview/'+prefix+'/assets/profile-visuals/'+file,
      url:origin+'/photos/'+prefix+'/'+file,preview:meta.preview,width:meta.width,height:meta.height};
    assert(row.url.length-origin.length<=255);
    if(verified.get(name)===sha256)moved.set(name,row);
    else pending.push(row);
  }
}
const mediaPath = /^(?:https:\/\/indigenousnorthamerica\.org\/|(?:\.\.\/|\.\/|\/)*)(assets\/[\w./-]+\.jpe?g)$/;
const note = 'Full image preserved on R2. The local preview shows the complete frame at reduced resolution.';
const previewNote='The image notes describe the full file. Cards and offline previews use a smaller copy.';
// Some ingestion notes also describe the old card delivery. Keep all source
// observations, but adjust obsolete statements only for published web copies.
function cardNotes(text){
  return text.replace(/(?:The same delivered frame serves the card and opened page|The same unchanged file is proposed for the card and opened page|(?:The )?Card and opened[- ]page(?: assets)? (?:are|use) (?:the same unchanged (?:delivered )?file|identical complete file bytes)|The identical delivered preview serves card and opened page|The identical provider file is proposed for card and opened page)[.;]/gi,
    'The card uses a smaller copy of the full image.')
    .replace('Root may make proportional card/page resizes with dimensions/hash and change note.', 'The web preview preserves the original proportions.');
}
export function publishMedia(name,source,originals,hits){
  if(!originals.size || !source.includes('assets/'))return source;
  const lookup=path=>originals.get(mediaPath.exec(path)?.[1]);
  const use=row=>{hits.add(row.name);return row.url};
  if(name.endsWith('.html')){
    // Cards, thumbnails, gallery previews, CSS and the offline cache use Pages.
    // Only full-resolution actions, detail photos and the large viewer use R2.
    const detail=/^(?:nations|studies|treaties)\//.test(name);
    const annotated=new Set();
    let out=source.replace(/<(?:img|a)\s[^>]*?\s?(?:src|href)="[^"]+"[^>]*>/gi,tag=>{
      const image=tag.startsWith('<img ');
      const attr=image?'src':'href';
      const m=tag.match(image?/ src="([^"]+)"/:/ href="([^"]+)"/);
      if(!m)return tag;
      const row=lookup(m[1]);
      if(!row)return tag;
      const photo=row.name.startsWith('assets/profile-visuals/');
      const large=row.name==='assets/indigenous-american-nations-16th-century-2024.jpg';
      const portrait=row.name.startsWith('assets/famous-people/');
      if(image && !(detail&&photo || name==='index.html'&&large || portrait))return tag;
      if(image && !portrait && /\bwidth="(?:[1-9]?\d|1\d\d)"/.test(tag))return tag;
      const preview='/'+row.name;
      // Portraits keep their original Pages URL as a readable local preview.
      // The full-size action uses the same verified R2 route as historical maps.
      if(image&&portrait){
        return tag.replace(/ width="\d+" height="\d+"/,' width="'+row.width+'" height="'+row.height+'"');
      }
      const updated=tag.replace(m[0],' '+attr+'="'+use(row)+'" data-atlas-preview="'+preview+'"');
      if(!image)return updated;
      annotated.add(row.url);
      return updated;
    });
    // Place the alternate link outside any enclosing anchor or button.
    if(annotated.size){
      out=out.replace(/<img [^>]*?data-atlas-preview="(\/assets\/[\w./-]+\.jpe?g)"[^>]*>(?:\s*<\/(?:a|button)>)?/g,(tag,path)=>{
        const r=lookup(path);
        if(!r||!annotated.has(r.url))return tag;
        const what=path.includes('profile-visuals/')?'photograph':'map';
        return tag+'<noscript><a href="'+path+'">View the smaller '+what+' on this site</a></noscript>';
      });
    }
    out=out.replace(/<script type="application\/ld\+json">[^]*?<\/script>/gi,block=>
      block.replace(/"https:\/\/indigenousnorthamerica\.org\/assets\/[\w./-]+\.jpe?g"/g,s=>{
        const row=lookup(s.slice(1,-1));return row?JSON.stringify(use(row)):s;
      }));
    if(annotated.size&&detail)out=cardNotes(out);
    return out;
  }
  if(!name.endsWith('.json'))return source;
  if(name==='famous-people/people.json'){
    const catalogue=JSON.parse(source);
    let changed=false;
    for(const person of catalogue.people){
      const portrait=person.image?.full;
      const row=lookup(portrait?.path ?? '');
      if(!row)continue;
      portrait.original={url:use(row),width:portrait.width,height:portrait.height,sha256:row.sha256};
      Object.assign(portrait,{width:row.width,height:row.height,sha256:row.preview});
      changed=true;
    }
    return changed?JSON.stringify(catalogue,null,2)+'\n':source;
  }
  // Keep provenance for archived originals distinct from the local display dimensions.
  if(!['data/profile-visual-assets.json','data/profile-visual-progress.json','data/indigenous-landscape-map.json',
    'data/historical-maps.json','data/directory-card-designs.json','treaties/guides.json'].includes(name))return source;
  let touched=false;
  const value=JSON.parse(source,(_,obj)=>{
    if(!obj || typeof obj!=='object' || Array.isArray(obj))return obj;
    const path=obj.asset||obj.sourceImage||obj.path||obj.image;
    if(typeof path!=='string')return obj;
    const r=lookup(path);
    if(!r)return obj;
    touched=true;
    const web={width:r.width,height:r.height,sha256:r.preview};
    const full=name==='data/directory-card-designs.json'?null:use(r);
    if(name==='data/directory-card-designs.json'){
      // Directory rendering consumes the local image. Keep its original attribution.
      if(typeof obj.scope==='string')obj.scope=cardNotes(obj.scope)+' '+previewNote;
    }else if(name==='data/historical-maps.json'){
      obj.original={url:full,width:obj.width,height:obj.height,sha256:r.sha256,changes:obj.changes};
      Object.assign(obj,web,{changes:'Reduced, uncropped web preview. The original is linked separately.'});
    }else if(obj.sourceImage){
      obj.sourceImage=full;
      obj.localPreview={path:r.card,...web};
      obj.previewNote=note;
    }else if(name==='treaties/guides.json'){
      obj.fullUrl=full;
      if(obj.url && lookup(obj.url))obj.url=full;
      obj.localPreview=web;
    }else{
      obj.asset=full;
      obj.localPreview={path:r.card,...web};
      if(obj.derivatives && obj.cardAsset===r.card)obj.derivatives.cardAsset=web;
      for(const field of ['scope','credit','reproductionNote'])if(typeof obj[field]==='string')obj[field]=cardNotes(obj[field]);
      obj.previewNote=previewNote;
    }
    return obj;
  });
  return touched?JSON.stringify(value,null,source.startsWith('{\n')?2:0)+'\n':source;
}
