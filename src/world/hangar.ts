import data from './leis-buildings.json' with {type:'json'};
import { toLocal } from './geographic.js';

// X increases to the observer's right looking into the hangar, D is depth.
const front=data.buildings.find(b=>b.kind==='hangar')!.footprint;
const [left,right]=[front[1],front[0]].map(([e,n])=>toLocal(e,n));
export const width=Math.hypot(right.x-left.x,right.z-left.z);
const c=(left.x-right.x)/width, s=(left.z-right.z)/width;
export const heading=Math.atan2(s,c);
export function world(x:number,d:number){
    return {x:left.x-c*x-s*d,z:left.z-s*x+c*d,heading};
}
export function local(x:number,z:number){
    return {u:(left.x-x)*c+(left.z-z)*s,d:(left.x-x)*s+(z-left.z)*c};
}
export const depth=13.4;
export const slot={x:11.35,d:3.55,angle:-34};
export const bay={...world(slot.x,slot.d),heading:heading-slot.angle*Math.PI/180};
export const parked=[
    {x:4.85,d:6.7,angle:36,bush:false},
    {x:15.85,d:8.25,angle:-90,bush:true}
];
const bothAeroprakts=[parked[0],{...slot,bush:false}];
export const fixtures=[
    {id:'office',x:18.78,d:11.8,w:3.26,l:2.9,h:2.65},
    {id:'sofa',x:16.95,d:2.12,w:2.6,l:.88,h:.98},
    {id:'table',x:16.95,d:1.15,w:1.65,l:.68,h:.46},
    {id:'fridge',x:18.95,d:1.08,w:.8,l:.79,h:1.78},
    {id:'vending',x:18.95,d:2.15,w:.91,l:1.18,h:1.98}
];
export function interiorHit(u:number,d:number,y:number,r:number,roof:number,bushActive=false){
    if(d+r<0) return false;
    if(d+r>=depth || y+r>=roof-1.05 ||
        (d<r+.1 && (u-r<.65 || u+r>width-.65 || y+r>=roof-1.57))) return true;
    for(const f of fixtures){
        if(y-r<104.55+f.h && Math.abs(u-f.x)<f.w/2+r && Math.abs(d-f.d)<f.l/2+r) return true;
    }
    for(const plane of bushActive ? bothAeroprakts : parked){
        const a=plane.angle*Math.PI/180;
        const x=(u-plane.x)*Math.cos(a)+(d-plane.d)*Math.sin(a);
        const z=-(u-plane.x)*Math.sin(a)+(d-plane.d)*Math.cos(a);
        if((Math.abs(x)<.62+r && z>-(plane.bush?3.1:2)-r && z<4.16+r) ||
           (Math.abs(x)<4.775+r && Math.abs(z)<.68+r && y+r>106.2) ||
           (Math.abs(x)<1.3+r && Math.abs(z-3.7)<.42+r)) return true;
    }
    return false;
}
