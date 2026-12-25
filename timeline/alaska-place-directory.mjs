// Shared Timeline renderer. Keep the primary regional navigation ahead of the place index.
export function alaskaPlaces(places,path,link){
  const entries=Object.entries(places).filter(([,place])=>place.code==='US-AK')
    .sort(([a,p],[b,q])=>p.name.localeCompare(q.name,'en',{numeric:true})||a.localeCompare(b,'en'));
  if(!entries.length)return '';
  const list=entries.map(([id,place])=>'<li>'+link(path('places',id),place.name)+'</li>').join('');
  return '<details class="region-place-list" data-tl-link><summary>Alaska timelines by place ('+entries.length+')</summary>'+
    '<ul>'+list+'</ul></details>';
}
