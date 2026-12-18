// Progressive filtering. All permanent links are usable without scripts.
const field=document.getElementById('tl-reserve-filter');
const count=document.getElementById('tl-reserve-count');
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const entries=Array.from(document.querySelectorAll('#tl-reserves li'),li=>[li,fold(li.innerText)]);
function filter(){
 const terms=fold(field.value).split(' ');
 let total=0;
 for(const [li,name] of entries){
  li.hidden=!terms.every(term=>name.includes(term));
  if(!li.hidden)total++;
 }
 count.textContent=total?total+' of '+entries.length+' maps':'No matching maps. Try another name or state.';
}
field.addEventListener('input',filter);
document.getElementById('tl-reserve-tools').hidden=false;
filter();
