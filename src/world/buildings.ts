import { local, interiorHit, world, parked, home, parkedHit, type ParkedPlane } from './hangar.js';
import { halfSpan } from '../physics/dimensions.js';
import data from './leis-buildings.json' with {type:'json'};
import { rotate, type V, type Q } from '../physics/math.js';
import { gear, noseGear } from '../physics/gear.js';
import { toLocal } from './geographic.js';
import type { TerrainProvider } from './terrain.js';

// Starting position on the steel apron, facing along runway 04 toward threshold 22.
export const apron=world(9.8,-8);
export type Point = {x:number; z:number};
export function buildFootprints(terrain:TerrainProvider) {
    return data.buildings.map(({way,kind,roof,footprint})=>{
        const ring=footprint.map(([e,n])=>toLocal(e,n));
        const xs=ring.map(p=>p.x), zs=ring.map(p=>p.z);
        const bounds={left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)};
        // Extend the foundation below the lowest sample along all walls.
        let base=Infinity;
        for(let i=0;i<ring.length;i++){
            const a=ring[i], b=ring[(i+1)%ring.length];
            const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
            for(let j=0;j<steps;j++) base=Math.min(base,
                terrain.height(a.x+(b.x-a.x)*j/steps,a.z+(b.z-a.z)*j/steps));
        }
        if(!Number.isFinite(base) || roof<=base) throw Error('Cotas incompatibles · '+way);
        return {way,kind,roof,base:base-.5,ring,bounds};
    });
}
export type Building = ReturnType<typeof buildFootprints>[number];

// Squared distance to a filled, possibly concave footprint.
export function distanceSquared(ring:Point[],x:number,z:number){
    let inside=false, closest=Infinity;
    for(let i=0;i<ring.length;i++){
        const a=ring[i], b=ring[(i+1)%ring.length];
        const dx=b.x-a.x,dz=b.z-a.z;
        if((a.z>z)!==(b.z>z) && x<a.x+(z-a.z)*dx/dz) inside=!inside;
        const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
        closest=Math.min(closest,(x-a.x-t*dx)**2+(z-a.z-t*dz)**2);
    }
    return inside?0:closest;
}

function makeProbes(wheels:typeof gear){
    const probes:[V,number][]=[
        [[0,0,-2.4],.75],[[0,0,-1.2],.8],[[0,0,0],.85],[[0,0,1.3],.65],
        [[0,0,2.4],.55],[[0,0,3.55],.65],[[0,1.25,3.5],.55],
        ...wheels.map(w=>[w.center,w.radius] as [V,number])
    ];
    for(const side of [-1,1]){
        for(let x=.5;x<=halfSpan-.75;x++) probes.push([[side*x,.92,0],.75]);
        probes.push([[side*(halfSpan-.35),.92,0],.35],[[side*1.35,0,3.45],.55]);
    }

    return probes;
}
const tailProbes=makeProbes(gear);
const noseProbes=makeProbes(noseGear);
noseProbes[0]=[[0,0,-1.55],.45];
noseProbes[6]=[[0,1.08,3.8],.34];
noseProbes.push([[0,.5,3.95],.32]);
export class BuildingCollisions {
    readonly stopOnContact=true;
    parked:ParkedPlane[]=parked.map(p=>({...home(p),y:105.65,bush:p.bush}));
    reason='Impacto con un edificio';
    constructor(readonly buildings:Building[]){}
    hits([x,y,z]:V,q:Q,noseWheel=false){
        const probes=noseWheel?noseProbes:tailProbes;
        for(const plane of this.parked){
            if(Math.abs(x-plane.x)>12 || Math.abs(z-plane.z)>12 || Math.abs(y-plane.y)>6) continue;
            for(const [probe,r] of probes){
                const [dx,dy,dz]=rotate(q,probe);
                if(parkedHit(plane,x+dx,y+dy,z+dz,r)){
                    this.reason='Contacto con una aeronave estacionada';
                    return true;
                }
            }
        }
        this.reason='Impacto con un edificio';
        for(const {ring,roof,base,bounds:b,kind} of this.buildings){
            if(x<b.left-6 || x>b.right+6 || z<b.top-6 || z>b.bottom+6 || y>roof+6 || y<base-6) continue;
            for(const [probe,r] of probes){
                const [dx,dy,dz]=rotate(q,probe);
                const vertical=Math.max(0,y+dy-roof,base-y-dy);
                if(vertical>r || distanceSquared(ring,x+dx,z+dz)>r*r-vertical*vertical) continue;
                if(kind!=='hangar') return true;
                const {u,d}=local(x+dx,z+dz);
                if(interiorHit(u,d,y+dy,r,roof,probe[1]===.92 ? .2 : r)) return true;
                for(const i of [1,3]){
                    const a=ring[i], b=ring[(i+1)%4];
                    if(distanceSquared([a,b],x+dx,z+dz)<=r*r) return true;
                }
            }
        }
        return false;
    }
}
