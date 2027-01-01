import { unit, type V } from '../physics/math.js';
import type { TerrainProvider, Surface } from './terrain.js';

export const origin = { east:489805, north:4392495 };
export function toLocal(east:number, north:number) {
    return { x:east-origin.east, z:origin.north-north };
}
export function toUTM(x:number, z:number) {
    return { east:origin.east+x, north:origin.north-z };
}

// Big-endian hosts must also decode the little-endian files correctly.
export class HeightGrid {
    private data:Float64Array;
    readonly side:number;
    constructor(readonly radius:number, readonly step:number, bytes:ArrayBuffer) {
        this.side=2*radius/step+1;
        if(bytes.byteLength!==this.side**2*2) throw Error('Tamaño de relieve incorrecto');
        const source=new DataView(bytes);
        this.data=new Float64Array(this.side**2);
        for(let i=0;i<this.data.length;i++) {
            const h=source.getUint16(i*2,true);
            if(h===65535) throw Error('Relieve incompleto');
            this.data[i]=h*.02;
        }
    }

    stitch(outer:HeightGrid) {
        const last=this.side-1;
        for(let i=0;i<this.side;i++) {
            const t=i*this.step-this.radius;
            this.data[i]=outer.height(t,-this.radius);
            this.data[last*this.side+i]=outer.height(t,this.radius);
            this.data[i*this.side]=outer.height(-this.radius,t);
            this.data[i*this.side+last]=outer.height(this.radius,t);
        }
    }

    height(x:number,z:number) {
        const col=(x+this.radius)/this.step, row=(z+this.radius)/this.step;
        if(!(col>=0 && col<=this.side-1 && row>=0 && row<=this.side-1))
            throw RangeError('Fuera de cobertura LEIS');
        const i=Math.min(Math.floor(col),this.side-2), j=Math.min(Math.floor(row),this.side-2);
        const u=col-i, v=row-j, index=j*this.side+i;
        // PlaneGeometry connects the top right vertex to the bottom left.
        const b=this.data[index+1], c=this.data[index+this.side];
        if(u+v<=1) {
            const a=this.data[index];
            return a+(b-a)*u+(c-a)*v;
        }
        const d=this.data[index+this.side+1];
        return d+(c-d)*(1-u)+(b-d)*(1-v);
    }
}

export class GeographicTerrainProvider implements TerrainProvider {
    readonly bounds=10000;
    readonly lakeLevel=-Infinity;
    readonly runway;
    readonly near:HeightGrid;
    readonly far:HeightGrid;
    constructor(core:ArrayBuffer, region:ArrayBuffer) {
        this.near=new HeightGrid(1000,2,core);
        this.far=new HeightGrid(this.bounds,40,region);
        this.near.stitch(this.far);
        // Approximate centre of threshold markings identified in the PNOA crop.
        const {x,z}=toLocal(489545,4392450);
        this.runway={x,z,length:228,width:18,heading:Math.atan2(420,543),
            elevation:this.height(x,z),offset:0};
    }
    height(x:number,z:number) {
        return (Math.max(Math.abs(x),Math.abs(z))<1000?this.near:this.far).height(x,z);
    }
    normal(x:number,z:number):V {
        const r=this.bounds;
        const l=Math.max(-r,x-2), h=Math.min(r,x+2), a=Math.max(-r,z-2), b=Math.min(r,z+2);
        return unit([(this.height(l,z)-this.height(h,z))/(h-l),1,
            (this.height(x,a)-this.height(x,b))/(b-a)]);
    }
    surface(x:number,z:number):Surface {
        const r=this.runway, dx=x-r.x, dz=z-r.z;
        const s=Math.sin(r.heading), c=Math.cos(r.heading);
        if(Math.abs(dx*s-dz*c)<=r.length/2 && Math.abs(dx*c+dz*s)<=r.width/2) return 'runway';
        return this.normal(x,z)[1]<.72?'rock':'grass';
    }
}
