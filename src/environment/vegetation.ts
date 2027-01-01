import * as T from 'three';
import type { TerrainProvider } from '../world/terrain';

// Branch tiers fit inside the old collision cone, so the existing physics remains intact.
export function layeredCrown(radius:number,height:number){
    const profile:T.Vector2[]=[new T.Vector2(0,-height/2)];
    for(let i=0;i<6;i++){
        const f=i/6, next=(i+.70)/6;
        profile.push(new T.Vector2(radius*(1-f),height*(f-.5)),new T.Vector2(radius*(1-next)*.42,height*(next-.5)));
    }
    profile.push(new T.Vector2(0,height/2));
    return new T.LatheGeometry(profile,9);
}
export function runwayGrass(scene:T.Scene,t:TerrainProvider){
    let seed=8123;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const points:number[]=[];
    // Three crossed tapered blades per clump. No collision for centimetric foliage.
    for(let a=0;a<3;a++){
        const ang=a*Math.PI/3,dx=Math.cos(ang)*.065,dz=Math.sin(ang)*.065;
        points.push(-dx,0,-dz,dx,0,dz,dx*.5,.34,dz*.5);
    }
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide});
    const grass=new T.InstancedMesh(geom,mat,11000),dummy=new T.Object3D(),r=t.runway;
    let n=0;
    for(let i=0;i<17000&&n<11000;i++){
        const x=r.x+(rand()-.5)*140,z=r.z+(rand()-.5)*(r.length+70);
        if(t.surface(x,z)!=='grass'||Math.abs(x-r.x)<r.width/2+1&&Math.abs(z-r.z)<r.length/2+2)continue;
        const s=.45+rand()*.95;dummy.position.set(x,t.height(x,z),z);dummy.scale.set(s,s,s);dummy.rotation.y=rand()*Math.PI*2;dummy.updateMatrix();
        grass.setMatrixAt(n,dummy.matrix);grass.setColorAt(n,new T.Color().setHSL(.22+rand()*.05,.29+rand()*.19,.22+rand()*.14));n++;
    }
    grass.count=n;grass.instanceMatrix.needsUpdate=true;grass.computeBoundingSphere();scene.add(grass);return grass;
}
