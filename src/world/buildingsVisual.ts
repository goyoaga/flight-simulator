import * as T from 'three';
import type { Building } from './buildings.js';
import type { TerrainProvider } from './terrain.js';

type Vertex=[number,number,number];

// One static mesh per footprint. Facade details are illustrative, not surveyed.
export function buildingMesh(building:Building, terrain:TerrainProvider) {
    const {ring,roof,base,kind,way}=building;
    const hangar=kind==='hangar';
    const positions:number[]=[], colors:number[]=[];
    const paint=new T.Color();
    function triangle(a:Vertex,b:Vertex,c:Vertex,color:number){
        positions.push(...a,...b,...c);
        paint.setHex(color);
        for(let i=0;i<3;i++)colors.push(paint.r,paint.g,paint.b);
    }
    function quad(a:Vertex,b:Vertex,c:Vertex,d:Vertex,color:number){
        triangle(a,b,c,color);triangle(a,c,d,color);
    }
    const contour=ring.map(p=>new T.Vector2(p.x,p.z));
    const sign=Math.sign(T.ShapeUtils.area(contour));
    const vertex=(i:number):Vertex=>[ring[i].x,roof,ring[i].z];
    if(hangar){
        // Interpolate across both long edges, retaining the measured tapered outline.
        function span(t:number,v:number):Vertex{
            const a=ring[0], b=ring[1], c=ring[2], d=ring[3];
            return [(1-v)*(a.x+(d.x-a.x)*t)+v*(b.x+(c.x-b.x)*t),roof,
                    (1-v)*(a.z+(d.z-a.z)*t)+v*(b.z+(c.z-b.z)*t)];
        }
        for(let i=0;i<80;i++){
            const t=i/80, end=(i+1)/80;
            const color=i<9?0xeeeef1:i<26?0x969b96:0xa8afb0;
            quad(span(t+.0009,0),span(t+.0009,1),span(end,1),span(end,0),color);
            quad(span(t,0),span(t,1),span(t+.0009,1),span(t+.0009,0),0x737c7c);
        }
    } else {
        for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))
            triangle(vertex(a),vertex(b),vertex(c),0x99624a);
    }
    for(let i=0;i<ring.length;i++){
        const a=ring[i], b=ring[(i+1)%ring.length];
        const length=Math.hypot(b.x-a.x,b.z-a.z), dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
        const point=(u:number,y:number,d:number):Vertex=>
            [a.x+u*dx+d*dz*sign,y,a.z+u*dz-d*dx*sign];
        function panel(l:number,r:number,lo:number,hi:number,offset:number,color:number){
            quad(point(l,lo,offset),point(r,lo,offset),point(r,hi,offset),point(l,hi,offset),color);
        }
        panel(0,length,base,roof,0,hangar?0x68706e:0xd9bf95);
        panel(0,length,roof-.18,roof,.055,hangar?0x424e50:0x834f3c);
        if(hangar && length>50){
            const width=length/8;
            for(let bay=0;bay<8;bay++){
                const left=bay*width, right=left+width;
                const middle=point((left+right)/2,0,0);
                const floor=terrain.height(middle[0],middle[2]);
                const top=roof-.39;
                panel(left+.09,right-.09,base,top,.025,bay===0?0xd4d8d2:0xb8bdb6);
                panel(left,right,top,top+.085,.065,0x293535);
                for(let j=1;j<24;j++){
                    const u=left+j*width/24;
                    panel(u-.018,u+.018,base,top,.045,j%6?0x949c95:0x535e5a);
                }
                panel(left,left+.12,base,roof-.18,.09,0x465552);
                panel(left+.09,right-.09,floor-.35,floor+.16,.065,0x707976);
                // Framed inset light strips on the sliding panels.
                for(let j=0;j<4;j++){
                    const u=left+(j+.5)*width/4;
                    panel(u-1.23,u+1.23,top-.69,top-.22,.055,0xe2dfd3);
                    panel(u-1.16,u+1.16,top-.63,top-.28,.07,0x395058);
                }
            }
        } else if(hangar){
            panel(0,length,base,roof-.2,.02,0xc0c4bd);
            for(let u=.5;u<length;u+=.5)panel(u-.02,u+.02,base,roof-.2,.04,0x8c9794);
            panel(1,2.2,base,roof-1,.06,0x495956);
        } else {
            const count=Math.floor(length/3.5);
            for(let k=0;k<count;k++){
                const u=length*(k+.5)/count;
                panel(u-.88,u+.88,roof-2.6,roof-1.1,.035,0x485d4d);
                panel(u-.48,u+.48,roof-2.6,roof-1.1,.05,0x243b42);
                panel(u-.6,u+.6,roof-2.7,roof-2.6,.08,0xffedcc);
            }
        }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}));
    mesh.name='LEIS '+kind+' '+way;
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
}
