import * as T from 'three';

import { generateSurfaceData, type Kind } from './terrainData';
export { biomeVariation } from './terrainData';
interface SurfaceMaps {color:T.Texture;normal:T.Texture;roughness:T.Texture}
export function surfaceMaps(kind:Kind, anisotropy:number):SurfaceMaps{
    const {size,rgba,normal,roughness}=generateSurfaceData(kind);
    const make=(data:Uint8Array,color:boolean)=>{
        const tex=new T.DataTexture(data,size,size,T.RGBAFormat);
        tex.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
        tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
        tex.generateMipmaps=true;tex.anisotropy=anisotropy;tex.needsUpdate=true;return tex;
    };
    return {color:make(rgba,true),normal:make(normal,false),roughness:make(roughness,false)};
}
export function terrainMaterials(anisotropy:number){
    let grass=surfaceMaps('grass',anisotropy),rock=surfaceMaps('rock',anisotropy),dirt=surfaceMaps('dirt',anisotropy);
    const detail={value:1};
    const scale={value:7.0};
    const samplers={rockMap:{value:rock.color},dirtMap:{value:dirt.color},rockNormal:{value:rock.normal},dirtNormal:{value:dirt.normal},rockRough:{value:rock.roughness},dirtRough:{value:dirt.roughness}};
    const terrain=new T.MeshStandardMaterial({map:grass.color,normalMap:grass.normal,roughnessMap:grass.roughness,roughness:1,normalScale:new T.Vector2(.65,.65)});
    // Coordinates are already in world metres. Blending in the fragment shader
    // preserves the original 10 m collision mesh and continuous sector boundaries.
    terrain.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,samplers,{detailStrength:detail,groundScale:scale});
        shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float terrainVariation; varying float vTerrainVariation; varying vec3 vGround; varying vec3 vGroundNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGround=position; vGroundNormal=normal; vTerrainVariation=terrainVariation;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
            varying vec3 vGround; varying vec3 vGroundNormal; varying float vTerrainVariation;
            uniform sampler2D rockMap,dirtMap,rockNormal,dirtNormal,rockRough,dirtRough; uniform float detailStrength,groundScale;`)
        .replace('#include <map_fragment>',`
            vec2 groundUV=vec2(vGround.x,-vGround.z)/groundScale;
            float macro=vTerrainVariation;
            float rocky=smoothstep(.15,.43,1.0-normalize(vGroundNormal).y+max(0.0,vGround.y-570.0)/1150.0);
            float bare=(1.0-rocky)*smoothstep(.53,.81,macro)*.70;
            float nearDetail=(1.0-smoothstep(100.0,700.0,length(cameraPosition-vGround)))*detailStrength;
            vec3 grassSample=texture2D(map,groundUV).rgb;
            vec3 rockSample=texture2D(rockMap,groundUV*.74).rgb;
            vec3 dirtSample=texture2D(dirtMap,groundUV*.85).rgb;
            vec3 closeColor=mix(mix(grassSample,dirtSample,bare),rockSample,rocky);
            vec2 broadUV=vec2(vGround.x,-vGround.z)/290.0;
            vec3 macroTexture=mix(mix(texture2D(map,broadUV).rgb,texture2D(dirtMap,broadUV*.85).rgb,bare),texture2D(rockMap,broadUV*.74).rgb,rocky);
            vec3 macroTint=mix(mix(vec3(.095,.16,.045),vec3(.21,.14,.075),bare),vec3(.23,.22,.19),rocky);
            vec3 farColor=mix(macroTint,macroTexture,.48);
            diffuseColor.rgb*=mix(farColor,closeColor,nearDetail)*(.78+.46*macro);
        `).replace('#include <roughnessmap_fragment>',`
            float roughnessFactor=roughness;
            if(detailStrength>=.6){
                float gR=texture2D(roughnessMap,groundUV).g;
                float dR=texture2D(dirtRough,groundUV*.85).g;
                float rR=texture2D(rockRough,groundUV*.74).g;
                roughnessFactor*=mix(.94,mix(mix(gR,dR,bare),rR,rocky),nearDetail);
            }else roughnessFactor*=.94;
        `).replace('#include <normal_fragment_maps>',`#ifdef USE_NORMALMAP_TANGENTSPACE
            if(detailStrength>=.6){
            vec3 gN=texture2D(normalMap,groundUV).xyz*2.0-1.0;
            vec3 dN=texture2D(dirtNormal,groundUV*.85).xyz*2.0-1.0;
            vec3 rN=texture2D(rockNormal,groundUV*.74).xyz*2.0-1.0;
            vec3 nMix=mix(mix(gN,dN,bare),rN,rocky);
            nMix.xy*=normalScale*nearDetail;
            normal=normalize(tbn*nMix);
            }
        #else
            #include <normal_fragment_maps>
        #endif`);
    };
    terrain.customProgramCacheKey=()=> 'bush-terrain-v04';
    const strip=new T.MeshStandardMaterial({map:dirt.color.clone(),normalMap:dirt.normal.clone(),roughnessMap:dirt.roughness.clone(),normalScale:new T.Vector2(.65,.65),roughness:1});
    function setStripRepeat(metres:number){
        for(const tex of [strip.map!,strip.normalMap!,strip.roughnessMap!]){
            tex.repeat.set(25/metres,350/metres);tex.needsUpdate=true;
        }
    }
    setStripRepeat(5);
    // Only local files listed by our own installer are loaded; no hotlinks.
    async function loadLocal():Promise<boolean>{
        const root=new URL('textures/terrain/',document.baseURI);
        try{
            const res=await fetch(new URL('manifest.json',root),{cache:'no-store'});
            if(!res.ok)return false;
            const manifest=await res.json() as {ready?:boolean};if(manifest.ready!==true)return false;
        }catch{return false;}
        const loader=new T.TextureLoader(),loaded:T.Texture[]=[];
        async function read(kind:Kind,map:'diff'|'nor_gl'|'rough'){
            const tex=await loader.loadAsync(new URL(`${kind}_${map}.jpg`,root).href);
            loaded.push(tex);
            // TextureLoader accepts arbitrary images; constrain optional packs to 1K.
            if(tex.image.width!==1024||tex.image.height!==1024)throw new Error('Invalid terrain texture dimensions');
            tex.colorSpace=map==='diff'?T.SRGBColorSpace:T.NoColorSpace;
            tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=anisotropy;tex.needsUpdate=true;
            return tex;
        }
        async function load(kind:Kind):Promise<SurfaceMaps>{return {color:await read(kind,'diff'),normal:await read(kind,'nor_gl'),roughness:await read(kind,'rough')};}
        let realGrass:SurfaceMaps,realRock:SurfaceMaps,realDirt:SurfaceMaps;
        try{realGrass=await load('grass');realRock=await load('rock');realDirt=await load('dirt');}
        catch(error){for(const tex of loaded)tex.dispose();console.warn('Optional terrain pack unavailable; keeping fallback',error);return false;}
        // Swap only after all nine images are decoded; the fallback remains valid meanwhile.
        const old=[...Object.values(grass),...Object.values(rock),...Object.values(dirt),strip.map!,strip.normalMap!,strip.roughnessMap!];
        grass=realGrass;rock=realRock;dirt=realDirt;
        terrain.map=grass.color;terrain.normalMap=grass.normal;terrain.roughnessMap=grass.roughness;
        samplers.rockMap.value=rock.color;samplers.dirtMap.value=dirt.color;samplers.rockNormal.value=rock.normal;samplers.dirtNormal.value=dirt.normal;samplers.rockRough.value=rock.roughness;samplers.dirtRough.value=dirt.roughness;
        strip.map=dirt.color.clone();strip.normalMap=dirt.normal.clone();strip.roughnessMap=dirt.roughness.clone();setStripRepeat(2);
        scale.value=2;terrain.needsUpdate=true;strip.needsUpdate=true;
        for(const tex of old)tex.dispose();return true;
    }
    return {terrain,strip,detail,loadLocal};
}
