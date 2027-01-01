import * as T from 'three';
import type { Tree } from '../world/trees';
import { layeredCrown } from './vegetation';

// Spatial batches enable frustum culling and local LOD. Exact centres, scales and
// outer bounds come from the existing deterministic collision tree list.
export function visualForest(scene:T.Scene, trees:Tree[]) {
    const tile=500, groups=new Map<string,Tree[]>();
    for(const tree of trees){const key=`${Math.floor(tree.x/tile)},${Math.floor(tree.z/tile)}`;const list=groups.get(key)||[];list.push(tree);groups.set(key,list);}
    const bark=new T.MeshStandardMaterial({color:'#6e5942',roughness:1});
    const foliage=new T.MeshStandardMaterial({color:'#d6e0cb',roughness:1});
    const simple=[new T.ConeGeometry(2.4,7.5,7),new T.ConeGeometry(1.75,6.5,7),new T.CylinderGeometry(.22,.38,4,5)];
    const detailed=[layeredCrown(2.4,7.5),layeredCrown(1.75,6.5),simple[2]];
    const lods:T.LOD[]=[], shadowBatches:T.InstancedMesh[]=[];
    const dummy=new T.Object3D();
    function batch(list:Tree[],ox:number,oz:number,geometries:T.BufferGeometry[],near:boolean){
        const group=new T.Group();
        const meshes=geometries.map((g,i)=>new T.InstancedMesh(g,i===2?bark:foliage,list.length));
        for(let i=0;i<list.length;i++){
            const {x,z,y,s,rotation,hue,light}=list[i];
            dummy.scale.setScalar(s);dummy.rotation.y=rotation;
            const tint=new T.Color().setHSL(hue,.38,Math.min(.5,light+.045));
            for(let j=0;j<meshes.length;j++){
                dummy.position.set(x-ox,y+[6,8.6,2][j]*s,z-oz);dummy.updateMatrix();meshes[j].setMatrixAt(i,dummy.matrix);
                if(j!==2)meshes[j].setColorAt(i,j===1?tint.clone().multiplyScalar(1.13):tint);
            }
        }
        for(const m of meshes){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();group.add(m);if(near)shadowBatches.push(m);}
        return group;
    }
    for(const [key,list] of groups){
        const [ix,iz]=key.split(',').map(Number),ox=(ix+.5)*tile,oz=(iz+.5)*tile;
        const oy=list.reduce((sum,t)=>sum+t.y,0)/list.length;
        const lod=new T.LOD();lod.autoUpdate=false;lod.position.set(ox,oy,oz);
        const local=list.map(t=>({...t,y:t.y-oy}));
        lod.addLevel(batch(local,ox,oz,detailed,true),0);
        lod.addLevel(batch(local,ox,oz,simple,false),900,.12);
        lods.push(lod);scene.add(lod);
    }
    return {
        setQuality(p:{detail:number;shadow:number}){for(const lod of lods)lod.levels[1].distance=p.detail<.6?1:p.detail<.9?650:1100;for(const m of shadowBatches){m.castShadow=p.shadow>1024;m.receiveShadow=p.shadow>0;}},
        update(camera:T.Camera){for(const lod of lods)lod.update(camera);}
    };
}
