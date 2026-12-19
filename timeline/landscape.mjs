import {readFileSync} from 'node:fs';
import {esc} from './render.mjs';

// The surrounding landscape is independent of each record's place and date.
const {images}=JSON.parse(readFileSync(new URL('../dist/assets/credits.json',import.meta.url)));
const photo=images.find(i=>i.webFile==='lamar-valley.webp');
if(!photo?.sourcePage?.startsWith('https://') || !photo.creator || !photo.photographedOn || !photo.licenseShort)
  throw Error('Missing credit for Timeline landscape');

export const landscapeCredit='<a class="tl-landscape-credit" href="'+esc(photo.sourcePage)+'">'+
  'Lamar Valley · '+esc(photo.creator)+' · '+esc(photo.photographedOn.slice(0,4))+'</a>';
