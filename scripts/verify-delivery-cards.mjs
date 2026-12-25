// Verify the actual web copies before the package may ship. No network access.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

export function verifyDeliveryCards(pages,expected){
  const data=key=>JSON.parse(readFileSync(join(pages,'data',key+'.json'),'utf8'));
  const images=data('profile-visual-assets').images;
  const byCard=new Map();
  let bytes=0;
  for(const image of images){
    const row=image.derivatives?.cardAsset;
    if(row?.treatment!=='Full frame resized for Directory cards and offline use.')continue;
    const file=image.cardAsset;
    assert(/^assets\/profile-visuals\/[\w.-]+-card\.jpg$/.test(file)&&!byCard.has(file),image.id);
    assert(image.credit&&image.alt&&image.sourceUrl&&image.rightsUrl&&image.rightsLabel,image.id);
    const full=image.derivatives.asset;
    assert(full.sha256!==row.sha256&&full.width>=row.width&&full.height>=row.height,image.id);
    assert(Math.abs(full.height*row.width/full.width-row.height)<=1,image.id+' proportions');
    const content=readFileSync(join(pages,file));
    assert.equal(content.length,row.bytes,file);
    assert.equal(createHash('sha256').update(content).digest('hex'),row.sha256,file);
    assert.equal(content.readUInt16BE(0),0xffd8,file);
    assert.equal(content.readUInt16BE(content.length-2),0xffd9,file);
    let frame=false;
    for(let pos=2;pos<content.length;){
      assert.equal(content[pos++],0xff,file);
      const kind=content[pos++];
      if(kind===0xda)break;
      assert(![0xe1,0xed,0xfe].includes(kind),file+' embedded metadata');
      const len=content.readUInt16BE(pos);
      assert(len>=2&&pos+len<=content.length,file);
      if([0xc0,0xc1,0xc2].includes(kind)){
        assert.equal(content.readUInt16BE(pos+3),row.height,file);
        assert.equal(content.readUInt16BE(pos+5),row.width,file);
        frame=true;
      }
      pos+=len;
    }
    assert(frame,file);
    byCard.set(file,{id:image.id,row});
    bytes+=content.length;
  }
  if(expected!==undefined)assert.equal(byCard.size,expected,'Directory preview coverage');
  const found=new Set();
  for(const t of data('profile-visual-progress').treatments){
    for(const image of t.images){
      const original=byCard.get(image.cardAsset);
      if(!original)continue;
      assert.equal(original.id,image.id);
      assert.deepEqual(image.derivatives.cardAsset,original.row,image.id+' in progress catalogue');
      found.add(image.cardAsset);
    }
  }
  assert.equal(found.size,byCard.size,'Every updated Directory image in both public catalogues');
  return {verifiedCardImages:byCard.size,bytes};
}
