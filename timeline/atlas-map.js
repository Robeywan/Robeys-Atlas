// Use the same regional features, lake rings and Albers projection as map-build.mjs.
// Work in the Atlas SVG plane here. Local maps retain their geographic frames.
const rad=Math.PI/180,n=(Math.sin(20*rad)+Math.sin(60*rad))/2;
const C=Math.cos(20*rad)**2+2*n*Math.sin(20*rad);
const rho0=Math.sqrt(C-2*n*Math.sin(45*rad))/n;
function project([lon,lat]){
  if(lon>80)lon-=360;
  const rho=Math.sqrt(Math.max(0,C-2*n*Math.sin(lat*rad)))/n,t=n*(lon+100)*rad;
  return [rho*Math.sin(t),rho0-rho*Math.cos(t)];
}
const rings=g=>g.type==='Polygon'?g.coordinates:g.coordinates.flat();
const bounds=points=>{
  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
  for(const [x,y] of points){w=Math.min(w,x);s=Math.min(s,y);e=Math.max(e,x);n=Math.max(n,y)}
  return [w,s,e,n];
};
export function atlasMap(regions,lakes,rivers){
  const all=regions.flatMap(f=>rings(f.geometry).flatMap(ring=>ring.map(project)));
  const [minX,minY,maxX,maxY]=bounds(all);
  const scale=Math.min(940/(maxX-minX),730/(maxY-minY));
  const height=Math.ceil((maxY-minY)*scale+60);
  const xy=point=>{
    const [x,y]=project(point);
    return [30+(x-minX)*scale,30+(maxY-y)*scale];
  };
  const line=(points,digits=1)=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(digits)+','+y.toFixed(digits)).join('');
  const shape=(f,digits=1)=>{
    const parts=rings(f.geometry).map(r=>r.map(xy));
    const [w,t,e,b]=bounds(parts.flat());
    return {id:f.id,name:f.properties.name,d:parts.map(p=>line(p,digits)+'Z').join(''),bounds:[w,-b,e,-t]};
  };
  const reservations=new Map();
  const reservationShape=f=>{
    // Paths are built before zooming. The overview's one-decimal grid can
    // collapse entire small reservations, detached parts and interior rings.
    if(!reservations.has(f.id))reservations.set(f.id,shape(f,6));
    return reservations.get(f.id);
  };
  return {width:1000,height,scale,xy,reservationShape,
    regions:regions.map(f=>({...shape(f),center:xy(f.properties.label)})),
    lakes:lakes.map(f=>shape(f)),
    rivers:rivers.map(f=>({name:f.properties.name,rank:f.properties.scalerank,d:line(f.geometry.coordinates.map(xy))}))};
}
