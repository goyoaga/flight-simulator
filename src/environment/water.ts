import * as T from 'three';
import { Water } from 'three/addons/objects/Water.js';

// Tileable analytical normal map; no downloaded textures or services.
function waveNormals(){
    const n=128, pixels=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const x=i/n*Math.PI*2,y=j/n*Math.PI*2;
        const dx=.18*Math.cos(4*x+3*y)+.12*Math.cos(11*x-6*y)+.06*Math.cos(23*x+17*y);
        const dy=.15*Math.cos(4*x+3*y)-.08*Math.cos(11*x-6*y)+.08*Math.cos(23*x+17*y);
        const l=Math.hypot(dx,dy,1),k=(j*n+i)*4;
        pixels.set([128+127*dx/l,128+127*dy/l,128+127/l,255],k);
    }
    const tex=new T.DataTexture(pixels,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
export function createLake(scene:T.Scene,level:number){
    const geometry=new T.PlaneGeometry(6000,6000), normals=waveNormals();
    const cheapNormals=normals.clone();cheapNormals.repeat.set(850,850);cheapNormals.needsUpdate=true;
    const flat=new T.Mesh(geometry,new T.MeshStandardMaterial({color:'#487c86',roughness:.27,metalness:.1,normalMap:cheapNormals,normalScale:new T.Vector2(.35,.35)}));
    const reflective=new Water(geometry,{textureWidth:512,textureHeight:512,waterNormals:normals,sunDirection:new T.Vector3(-.7,.45,.5).normalize(),sunColor:0xffe6bf,waterColor:0x305b65,distortionScale:2.2,fog:true,alpha:1});
    for(const mesh of [flat,reflective]){mesh.rotation.x=-Math.PI/2;mesh.position.y=level;scene.add(mesh);}
    reflective.visible=false;
    return {setReflection(v:boolean){flat.visible=!v;reflective.visible=v;},update(dt:number){reflective.material.uniforms['time'].value+=dt*.32;cheapNormals.offset.x+=dt*.009;cheapNormals.offset.y+=dt*.006;}};
}
