import * as T from 'three';
import { createLake } from '../environment/water';
import { runwayGrass } from '../environment/vegetation';
import { visualForest } from '../environment/treesVisual';
import { terrainMaterials, biomeVariation } from '../environment/terrainMaterials';
import { generateTrees } from './trees';
import { RenderHeightGrid } from './renderGrid';
import { ProceduralTerrainProvider } from './terrain';
export function scenery(scene: T.Scene, t: ProceduralTerrainProvider, anisotropy=4) {
    const materials=terrainMaterials(anisotropy);
    const material=materials.terrain;
    const grid=new RenderHeightGrid(t);
    // 36 sectores con triangulación idéntica a la consulta física.
    for (let sx = -3000; sx < 3000; sx += 1000)
        for (let sz = -3000; sz < 3000; sz += 1000) {
            const g = new T.PlaneGeometry(1000, 1000, 100, 100);
            g.rotateX(-Math.PI / 2);
            g.translate(sx + 500, 0, sz + 500);
            const pos = g.attributes.position,normals=g.attributes.normal;
            const variation=new Float32Array(pos.count);
            for (let i=0;i<pos.count;i++) {
                const x=pos.getX(i),z=pos.getZ(i),sample=grid.sample(x,z);
                pos.setY(i,sample.height);normals.setXYZ(i,...sample.normal);
                variation[i]=biomeVariation(x,z);
            }
            g.setAttribute('terrainVariation',new T.BufferAttribute(variation,1));
            // Identical normals and exact heights on shared sector edges.
            normals.needsUpdate=true;
            const mesh = new T.Mesh(g, material);
            mesh.receiveShadow = true;
            scene.add(mesh);
        }
    const lake=createLake(scene,t.lakeLevel);
    const r = t.runway;
    const strip = new T.Mesh(new T.PlaneGeometry(r.width, r.length), materials.strip);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(r.x, r.elevation + .04, r.z);
    strip.receiveShadow = true;
    scene.add(strip);
    // Subtle twin wheel tracks, visual only, contained within level runway.
    const trackMat=new T.MeshStandardMaterial({color:'#827151',transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    for(const side of [-1,1]){
        const track=new T.Mesh(new T.PlaneGeometry(.65,r.length-8),trackMat);
        track.rotation.x=-Math.PI/2;track.position.set(r.x+side*2.1,r.elevation+.055,r.z);scene.add(track);
    }
    const forest=visualForest(scene,generateTrees(t));
    const grass=runwayGrass(scene,t);
    const wall = new T.MeshStandardMaterial({ color: '#a59a80',roughness:.96 }), roof = new T.MeshStandardMaterial({ color: '#5d6460' });
    for (let i = 0; i < 4; i++) {
        const x = r.x - 65 - i * 15, z = r.z + 95 + i * 34, y = t.height(x, z);
        const b = new T.Mesh(new T.BoxGeometry(12, 5, 16), wall);
        b.position.set(x, y + 2.5, z);
        // Gabled roof and individual doors/windows, within the same building area.
        const roofShape=new T.Shape();roofShape.moveTo(-6.5,0);roofShape.lineTo(0,2);roofShape.lineTo(6.5,0);roofShape.closePath();
        const top=new T.Mesh(new T.ExtrudeGeometry(roofShape,{depth:17,bevelEnabled:false}),roof);top.position.set(x,y+5,z-8.5);
        b.castShadow=top.castShadow=true;b.receiveShadow=top.receiveShadow=true;
        scene.add(b,top);
        const doorMat=new T.MeshStandardMaterial({color:'#63554a',roughness:.95});
        const glassMat=new T.MeshStandardMaterial({color:'#49626a',roughness:.45,metalness:.1});
        const door=new T.Mesh(new T.BoxGeometry(i===0?8:2.1,i===0?3.9:2.4,.08),doorMat);door.position.set(x,y+(i===0?1.95:1.2),z+8.05);scene.add(door);
        for(const side of [-1,1]){const window=new T.Mesh(new T.BoxGeometry(1.7,1.3,.07),glassMat);window.position.set(x+side*4.6,y+3.1,z+8.05);scene.add(window);}
    }
    // A small windsock beside the airstrip, decorative slack windsock (MVP has zero physical wind).
    // The pole is decorative until building/obstacle collision is expanded.
    const wx=r.x+32,wz=r.z-115,wy=t.height(wx,wz);
    const pole=new T.Mesh(new T.CylinderGeometry(.065,.09,4,8),new T.MeshStandardMaterial({color:'#858a86'}));pole.position.set(wx,wy+2,wz);scene.add(pole);
    const sock=new T.Group();sock.position.set(wx,wy+4,wz);
    const orange=new T.MeshStandardMaterial({color:'#e28135',side:T.DoubleSide}),white=new T.MeshStandardMaterial({color:'#eee9d9',side:T.DoubleSide});
    for(let i=0;i<4;i++){
        const segment=new T.Mesh(new T.CylinderGeometry(.28-(i+1)*.045,.28-i*.045,.38,12,1,true),i%2?white:orange);
        segment.rotation.z=-Math.PI/2;segment.position.x=.19+i*.38;sock.add(segment);
    }
    scene.add(sock);
    let elapsed=0;
    return {
        loadLocal:materials.loadLocal,
        setQuality(p:{detail:number;reflection:boolean;grass:boolean;shadow:number}){
            materials.detail.value=p.detail;lake.setReflection(p.reflection);grass.visible=p.grass;
            forest.setQuality(p);
        },
        update(dt:number,camera:T.Camera){elapsed+=dt;lake.update(dt);forest.update(camera);sock.rotation.z=-.55+Math.sin(elapsed*2)*.025;}
    };
}
