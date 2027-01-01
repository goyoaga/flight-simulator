import test from 'node:test';
import assert from 'node:assert/strict';
import { QualityGovernor, validQuality, graphicsProfiles } from '../.test-build/core/graphics.js';
import { sanitize } from '../.test-build/core/preferences.js';
import { periodicNoise, biomeVariation, generateSurfaceData } from '../.test-build/environment/terrainData.js';
import { RenderHeightGrid } from '../.test-build/world/renderGrid.js';
import { ProceduralTerrainProvider } from '../.test-build/world/terrain.js';

test('quality preference validates and profiles differ in rendering budgets',()=>{
    assert.equal(validQuality('invalid'),'auto');assert.equal(sanitize({quality:'high'}).quality,'high');
    assert.equal(graphicsProfiles.low.shadow,0);assert.equal(graphicsProfiles.high.reflection,true);
    assert.ok(graphicsProfiles.high.pixelRatio>graphicsProfiles.low.pixelRatio);
});
test('automatic graphics adapts only to sustained performance and holds after demotion',()=>{
    const q=new QualityGovernor();
    for(let i=0;i<9;i++)assert.equal(q.sample(62,1),'medium');
    assert.equal(q.sample(62,1),'high');
    for(let i=0;i<9;i++)assert.equal(q.sample(27,1),'high');
    assert.equal(q.sample(27,1),'medium');
    for(let i=0;i<59;i++)assert.equal(q.sample(61,1),'medium');
    assert.equal(q.sample(61,1),'high');
    assert.equal(q.sample(NaN,1),'high');
});
test('periodic texture noise is continuous over repeated tile edges',()=>{
    for(const p of [0,.03,.43,.98,1]){
        assert.ok(Math.abs(periodicNoise(0,p,19,51)-periodicNoise(1,p,19,51))<1e-12);
        assert.ok(Math.abs(periodicNoise(p,0,19,51)-periodicNoise(p,1,19,51))<1e-12);
    }
});
test('generated PBR data is deterministic, opaque and differentiated by material',()=>{
    const a=generateSurfaceData('grass',32),b=generateSurfaceData('grass',32),r=generateSurfaceData('rock',32);
    assert.deepEqual(a,b);assert.notDeepEqual(a.rgba,r.rgba);
    for(let k=0;k<a.rgba.length;k+=4){assert.equal(a.rgba[k+3],255);assert.equal(a.normal[k+3],255);assert.ok(a.normal[k+2]>128);assert.ok(a.roughness[k]>200);}
    const values=Array.from({length:100},(_,i)=>biomeVariation(i*50-3000,i*40-2000));
    assert.ok(values.every(x=>Number.isFinite(x)&&x>=0&&x<=1));assert.ok(Math.max(...values)-Math.min(...values)>.2);
});
test('render grid retains the original collision heights and normals across sectors',()=>{
    const t=new ProceduralTerrainProvider(),g=new RenderHeightGrid(t);
    for(const [x,z] of [[-3000,-3000],[-1000,0],[-1050,650],[0,0],[1000,1000],[2670,1950],[3000,3000]]){
        const sample=g.sample(x,z),n=t.normal(x,z);
        assert.equal(sample.height,t.height(x,z));
        for(let i=0;i<3;i++)assert.ok(Math.abs(sample.normal[i]-n[i])<1e-9,`normal ${x},${z}`);
    }
});
