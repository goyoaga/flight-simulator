import test from 'node:test';
import assert from 'node:assert/strict';
import {FlightPhysics,neutral,coefficients} from '../.test-build/physics/flight.js';
import {ProceduralTerrainProvider} from '../.test-build/world/terrain.js';
import {soundTargets} from '../.test-build/audio/model.js';

test('cold start, priming, electric load, warmup and shutdown',()=>{
    const p=new FlightPhysics(new ProceduralTerrainProvider(),undefined,undefined,true);
    p.reset(undefined,true);
    const s=p.state, a=s.systems;
    const run=(seconds,power=0)=>{
        for(let i=0;i<seconds*120;i++) p.step(1/120,{...neutral(),power,brake:true});
    };
    run(1,1);
    assert.equal(s.power,0);
    assert.equal(s.rpm,0);
    assert.equal(soundTargets(s,false,1,1).engine,0);
    p.switchPanel('master');
    p.switchPanel('engine');
    assert.equal(a.starter,0);
    p.switchPanel('pump');
    p.switchPanel('engine');
    run(.5);
    assert.equal(s.rpm,260);
    assert.ok(a.volts<11);
    run(3);
    assert.equal(s.rpm,800);
    const volts=a.volts, oil=a.oil;
    for(const key of ['lights','nav','strobe'])p.switchPanel(key);
    assert.ok(a.volts<volts);
    run(12,.5);
    assert.ok(a.temperature>25 && a.oil>oil);
    p.switchPanel('engine');
    run(5);
    assert.equal(s.rpm,0);
    assert.ok(a.oil<.01 && a.volts>12 && a.volts<13);
    p.switchPanel('master');
    assert.equal(a.volts,0);
});
test('flaps increase lift and drag at fixed angle of attack',()=>{
    const values=[0,1,2].map(n=>coefficients(5*Math.PI/180,n));
    for(const key of ['cl','cd']){
        assert.ok(values[0][key]<values[1][key] && values[1][key]<values[2][key]);
    }
});
