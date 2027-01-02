import { halfSpan } from '../physics/dimensions.js';
import type { TerrainProvider } from './terrain.js';
import { rotate, type V, type Q } from '../physics/math.js';
export interface Tree {x:number;z:number;y:number;s:number;rotation:number;hue:number;light:number}
// Identical deterministic placement for renderer and collision index.
export function generateTrees(t:TerrainProvider):Tree[]{
 let seed=729; const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const result:Tree[]=[];const r=t.runway;
 for(let i=0;i<22000&&result.length<5500;i++){
  const x=rand()*5900-2950,z=rand()*5900-2950,y=t.height(x,z);
  if(y<39||y>900||t.normal(x,z)[1]<.76||Math.abs(x-r.x)<95&&Math.abs(z-r.z)<420||Math.sin(x*.004)*Math.cos(z*.006)<-.15)continue;
  result.push({x,z,y,s:.65+rand()*.9,rotation:rand()*6.28,hue:.25+rand()*.065,light:.26+rand()*.09});
 }return result;
}
// Conservative collision volumes: fuselage, nose, tail and both wings.
export class TreeCollisions {
 private cells=new Map<string,Tree[]>();
 constructor(trees:Tree[]){for(const t of trees){const k=this.key(t.x,t.z);const list=this.cells.get(k)||[];list.push(t);this.cells.set(k,list)}}
 private key(x:number,z:number){return `${Math.floor(x/32)},${Math.floor(z/32)}`}
 hits(position:V,q:Q){
  const probes: [V,number][]=[[[0,0,0],.85],[[0,0,-2.5],.85],[[0,0,3.3],.65],[[1.3-halfSpan,.92,0],1.3],[[halfSpan-1.3,.92,0],1.3],[[-2,.92,0],1.3],[[2,.92,0],1.3]];
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const t of this.cells.get(this.key(position[0]+dx*32,position[2]+dz*32))||[]){
   if(Math.hypot(position[0]-t.x,position[2]-t.z)>12)continue;
   for(const [local,r] of probes){const o=rotate(q,local),x=position[0]+o[0],y=position[1]+o[1]-t.y,z=position[2]+o[2];
    const h=y/t.s; const radius=Math.max(h>=0&&h<=4?.38:0,h>=2.25&&h<=9.75?2.4*(9.75-h)/7.5:0,h>=5.35&&h<=11.85?1.75*(11.85-h)/6.5:0)*t.s;
    if(y>=-r&&y<=11.85*t.s+r&&Math.hypot(x-t.x,z-t.z)<=radius+r)return true;
   }
  }return false;
 }
}
