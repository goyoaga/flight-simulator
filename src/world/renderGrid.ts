import type { TerrainProvider } from './terrain.js';
import { unit, type V } from '../physics/math.js';

// A temporary render-only cache of exact physical samples. It preserves the
// original 10 m triangles and avoids millions of repeated height queries.
export class RenderHeightGrid {
    private values:Float64Array;
    private side:number;
    private min:number;
    constructor(t:TerrainProvider){
        this.min=-t.bounds-10;this.side=Math.round(t.bounds*2/10)+3;
        this.values=new Float64Array(this.side*this.side);
        for(let j=0;j<this.side;j++)for(let i=0;i<this.side;i++)this.values[j*this.side+i]=t.height(this.min+i*10,this.min+j*10);
    }
    private at(i:number,j:number){return this.values[j*this.side+i];}
    sample(x:number,z:number):{height:number;normal:V}{
        const i=Math.round((x-this.min)/10),j=Math.round((z-this.min)/10);
        // At original grid vertices ±2 m are exactly 20% of the adjacent
        // triangle edges. This matches TerrainProvider.normal(x,z) at vertices.
        return {height:this.at(i,j),normal:unit([.2*(this.at(i-1,j)-this.at(i+1,j)),4,.2*(this.at(i,j-1)-this.at(i,j+1))])};
    }
}
