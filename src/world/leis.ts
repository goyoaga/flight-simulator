import { interior } from './interior';
import * as T from 'three';
import { surfaceMaps } from '../environment/terrainMaterials';
import { GeographicTerrainProvider } from './geographic';

import { buildFootprints, BuildingCollisions } from './buildings';
import { buildingMesh } from './buildingsVisual';

const root='./scenarios/leis/';
const files=['near.bin','far.bin','photo.jpg','region.jpg'] as const;
async function request(name:string) {
    const response=await fetch(root+name);
    if(!response.ok) throw Error(name+' · HTTP '+response.status);
    return response;
}
async function photograph(bytes:ArrayBuffer) {
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
    try {
        const texture=await new T.TextureLoader().loadAsync(url);
        texture.colorSpace=T.SRGBColorSpace;
        return texture;
    } finally { URL.revokeObjectURL(url); }
}

export async function loadLEIS(progress:(message:string)=>void) {
    progress('Comprobando relieve y ortofotos…');
    const manifest=await (await request('manifest.json')).json();
    if(manifest.version!==1 || manifest.crs!=='EPSG:25831' ||
       manifest.origin?.join()!=='489805,4392495' || manifest.metresPerUnit!==.02)
        throw Error('Manifiesto LEIS incompatible');
    let ready=0;
    const data=await Promise.all(files.map(async name=>{
        const bytes=await (await request(name)).arrayBuffer();
        const entry=manifest.assets[name];
        if(bytes.byteLength!==entry.bytes) throw Error('Archivo incompleto · '+name);
        if(!crypto.subtle) throw Error('Se requiere localhost o HTTPS para verificar el escenario');
        const hash=await crypto.subtle.digest('SHA-256',bytes);
        if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==entry.sha256)
            throw Error('Archivo alterado · '+name);
        progress('Archivos verificados · '+(++ready)+' / '+files.length);
        return bytes;
    }));
    const terrain=new GeographicTerrainProvider(data[0],data[1]);
    const [photo,region]=await Promise.all([photograph(data[2]),photograph(data[3])]);
    const obstacles=new BuildingCollisions(buildFootprints(terrain));
    return {terrain,photo,region,obstacles};
}
export type LeisPack=Awaited<ReturnType<typeof loadLEIS>>;

export function leisScenery(scene:T.Scene, pack:LeisPack, anisotropy:number) {
    const {terrain,photo,region}=pack;
    scene.add(interior(terrain));
    for(const b of pack.obstacles.buildings) scene.add(buildingMesh(b,terrain));
    // Tree centres follow the access lane visible on the local 2 km orthophoto.
    const treesPerSide=21;
    const count=treesPerSide*2;
    const trunks=new T.InstancedMesh(new T.CylinderGeometry(.16,.24,2.7,7),new T.MeshStandardMaterial({color:0x665342}),count);
    const crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1}),count);
    const tree=new T.Object3D();
    for(let i=0;i<count;i++){
        const t=(i%treesPerSide)/(treesPerSide-1);
        const opposite=i>=treesPerSide;
        const x=-575+78*t+(opposite?6.2:0), z=428-97*t+(opposite?5:0);
        const y=terrain.height(x,z), variation=Math.sin(i*17.3);
        tree.position.set(x,y+1.35,z);tree.scale.set(1,1,1);tree.updateMatrix();
        trunks.setMatrixAt(i,tree.matrix);
        tree.position.y=y+4.1+variation*.35;
        tree.scale.set(2.15+.3*variation,2.85+.45*variation,2.05);
        tree.rotation.y=i*2.4;tree.updateMatrix();
        crowns.setMatrixAt(i,tree.matrix);
        crowns.setColorAt(i,new T.Color().setHSL(.23+.015*variation,.26,.24+.025*variation));
    }
    trunks.castShadow=crowns.castShadow=true;
    scene.add(trunks,crowns);
    photo.anisotropy=region.anisotropy=anisotropy;
    const dirt=surfaceMaps('dirt',anisotropy);
    const strength={value:1};
    const material=new T.MeshStandardMaterial({map:region,roughness:1});
    // Absolute local coordinates keep both orthophotos aligned across sectors.
    material.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{photo:{value:photo},grain:{value:dirt.color},strength});
        shader.vertexShader='varying vec3 localGround;\n'+shader.vertexShader.replace(
            '#include <begin_vertex>','#include <begin_vertex>\nlocalGround=position;');
        shader.fragmentShader='varying vec3 localGround; uniform sampler2D photo,grain; uniform float strength;\n'+
            shader.fragmentShader.replace('#include <map_fragment>',`
                vec2 en=vec2(localGround.x,-localGround.z);
                float edge=max(abs(en.x),abs(en.y));
                vec3 base=mix(texture2D(photo,0.5+en/2000.).rgb,
                              texture2D(map,0.5+en/20000.).rgb,smoothstep(930.,1000.,edge));
                float amount=1.-smoothstep(8.,145.,distance(localGround,cameraPosition));
                float noise=texture2D(grain,en/4.).r+texture2D(grain,en/17.).r;
                diffuseColor.rgb*=base*(.79+amount*strength*(noise-.32)*.65);
            `);
    };
    function tile(x:number,z:number,size:number,step:number) {
        const g=new T.PlaneGeometry(size,size,size/step,size/step);
        g.rotateX(-Math.PI/2);
        g.translate(x+size/2,0,z+size/2);
        const {position,normal}=g.attributes;
        for(let i=0;i<position.count;i++){
            const px=position.getX(i), pz=position.getZ(i);
            position.setY(i,terrain.height(px,pz));
            normal.setXYZ(i,...terrain.normal(px,pz));
        }
        g.computeBoundingSphere();
        const mesh=new T.Mesh(g,material);
        mesh.receiveShadow=true;
        scene.add(mesh);
    }
    for(let x=-10000;x<10000;x+=1000) for(let z=-10000;z<10000;z+=1000){
        if(Math.max(Math.abs(x+500),Math.abs(z+500))>1000) tile(x,z,1000,40);
    }
    for(let x=-1000;x<1000;x+=500) for(let z=-1000;z<1000;z+=500) tile(x,z,500,2);
    return {
        loadLocal:async()=>false,
        setQuality(p:{detail:number}) {strength.value=p.detail;},
        update() {}
    };
}
