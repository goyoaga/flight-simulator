import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { GeographicTerrainProvider, HeightGrid, toLocal, toUTM } from '../.test-build/world/geographic.js';
import { FlightPhysics, neutral } from '../.test-build/physics/flight.js';
import { FixedClock } from '../.test-build/core/clock.js';
import { rotate } from '../.test-build/physics/math.js';
import { supportHeight } from '../.test-build/physics/gear.js';

import { apron, buildFootprints, BuildingCollisions, distanceSquared } from '../.test-build/world/buildings.js';
import { buildingMesh } from '../.test-build/world/buildingsVisual.js';

const read = file => readFileSync('public/scenarios/leis/'+file);
const terrain = new GeographicTerrainProvider(read('near.bin').buffer,read('far.bin').buffer);
test('LEIS pack integrity, missing data and bounds',()=>{
    for(const [name,entry] of Object.entries(JSON.parse(read('manifest.json')).assets)){
        assert.equal(read(name).length,entry.bytes);
        assert.equal(createHash('sha256').update(read(name)).digest('hex'),entry.sha256);
    }
    assert.throws(()=>new HeightGrid(1,1,new ArrayBuffer(17)));
    assert.throws(()=>new HeightGrid(1,1,new Uint16Array(9).fill(65535).buffer));
    assert.throws(()=>terrain.height(10001,0));
    assert.throws(()=>terrain.height(NaN,0));
});
test('LEIS north, round trip, control height and all four seams',()=>{
    const {x,z}=toLocal(489545,4392450);
    assert.deepEqual({x,z},{x:-260,z:45});
    assert.deepEqual(toUTM(x,z),{east:489545,north:4392450});
    assert.ok(toLocal(489805,4392500).z<0);
    assert.ok(Math.abs(terrain.height(0,0)-103.59613)<.011);
    for(let i=-1000;i<=1000;i+=1) for(const [a,b] of [[1000,i],[-1000,i],[i,1000],[i,-1000]]){
        assert.ok(Math.abs(terrain.near.height(a,b)-terrain.far.height(a,b))<1e-8);
    }
});
test('LEIS runway axis, stationary contact and reset',()=>{
    const p=new FlightPhysics(terrain), initial=structuredClone(p.state);
    const [x,,z]=initial.position;
    const [dx,,dz]=rotate(initial.orientation,[0,0,-1]);
    assert.ok(dx>0 && dz<0);
    assert.equal(terrain.surface(x,z),'runway');
    assert.equal(terrain.surface(x-12*dz,z+12*dx),'grass');
    for(let i=0;i<1200;i++) p.step(1/120,neutral());
    assert.ok(p.state.airspeed<.01);
    assert.equal(p.state.status,'READY');
    assert.equal(p.state.position[1],supportHeight(terrain,p.state.position,p.state.orientation).height);
    p.reset();
    assert.deepEqual(p.state,initial);
});
test('LEIS takeoff on the strip and 30/60 Hz replay',()=>{
    function run(fps){
        const p=new FlightPhysics(terrain,undefined,new BuildingCollisions(buildFootprints(terrain))), clock=new FixedClock();
        let i=0, liftoff=false;
        for(let frame=0;frame<fps*11;frame++) clock.advance(1/fps,dt=>{
            i++;
            p.step(dt,{...neutral(),power:Math.min(1,i*.35/120),flaps:1,pitch:i>810&&i<=930?1:0});
            if(!liftoff && p.state.status==='AIRBORNE'){
                const [x,,z]=p.state.position;
                assert.equal(terrain.surface(x,z),'runway');
                liftoff=true;
            }
        });
        assert.ok(liftoff);
        assert.equal(p.state.status,'AIRBORNE');
        return p.state;
    }
    assert.deepEqual(run(30),run(60));
});

test('LEIS measured footprints, roof levels and rendered vertices coincide',()=>{
    const buildings=buildFootprints(terrain);
    assert.deepEqual(buildings.map(b=>b.ring.length),[4,18,6]);
    assert.deepEqual(buildings.map(b=>b.roof),[108.723,111.912,110.143]);
    const obstacles=new BuildingCollisions(buildings);
    const inside=[[-403,278],[-596,436],[-473,165]];
    for(const [i,b] of buildings.entries()){
        const [x,z]=inside[i];
        assert.equal(distanceSquared(b.ring,x,z),0);
        const mesh=buildingMesh(b,terrain);
        mesh.geometry.computeBoundingBox();
        assert.ok(Math.abs(mesh.geometry.boundingBox.max.y-b.roof)<.001);
        assert.ok(mesh.geometry.boundingBox.min.y<terrain.height(x,z));
        const q=[0,0,0,1];
        assert.ok(obstacles.hits([x,b.roof+1,z],q),'wheel contact on roof');
        assert.ok(!obstacles.hits([x,b.roof+2,z],q),'clear overflight');
    }
    assert.ok(distanceSquared(buildings[2].ring,-465,155)>1,'concave courtyard remains open');
});
test('LEIS apron is clear, wall strike crashes, runway reset restores flight',()=>{
    const obstacles=new BuildingCollisions(buildFootprints(terrain));
    const p=new FlightPhysics(terrain,undefined,obstacles), ready=structuredClone(p.state);
    p.reset(apron);
    for(let i=0;i<1200;i++)p.step(1/120,neutral());
    assert.equal(p.state.status,'READY');
    assert.ok(p.state.airspeed<.01);
    // Aim at the jamb, since the Bush now clears the lintel through the open door.
    p.reset({...world(1,-8),heading:apron.heading+Math.PI});
    for(let i=0;i<1200 && p.state.status!=='CRASHED';i++)p.step(1/120,{...neutral(),power:.5});
    assert.equal(p.state.status,'CRASHED');
    assert.equal(p.state.reason,'Impacto con un edificio');
    assert.deepEqual(p.state.velocity,[0,0,0]);
    p.reset();
    assert.deepEqual(p.state,ready);
});

import { Aeroprakt } from '../.test-build/aircraft/a22.js';
import { Box3, Vector3, Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
test('A-22L SolidCraft dimensions, taxi, rotation and touchdown',async()=>{
    const bytes=readFileSync('public/A22L.glb');
    // Node has no browser image decoder. Exercise the real GLB mesh and UV layout.
    const loader=new GLTFLoader().register(()=>({name:'TestTexture',loadTexture:async()=>new Texture()}));
    const airframe=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    assert.ok(airframe.scene.getObjectByName('Panel'));
    const aircraft=new Aeroprakt(airframe.scene,'EC-GT7');
    assert.ok(aircraft.eye.distanceTo(new Vector3(-.253,.51,-.1))<.0001);
    const size=new Box3().setFromObject(aircraft.root,true).getSize(new Vector3());
    for(const [axis,target] of [['x',9.53],['y',2.4],['z',6.16]])
        assert.ok(Math.abs(size[axis]-target)<.001,JSON.stringify(size));
    const p=new FlightPhysics(terrain,undefined,new BuildingCollisions(buildFootprints(terrain)),true);
    for(const yaw of [-1,1]){
        p.reset(apron);
        for(let i=0;i<300;i++)p.step(1/120,{...neutral(),power:.38,yaw});
        assert.equal(p.state.status,'GROUND');
        assert.ok(p.state.angular[1]*yaw<0);
    }
    p.reset();
    for(let i=0;i<1200 && p.state.contact;i++)
        p.step(1/120,{...neutral(),power:1,flaps:1,pitch:i>700?.85:0});
    assert.equal(p.state.status,'AIRBORNE');
    assert.equal(terrain.surface(p.state.position[0],p.state.position[2]),'runway');
    p.reset();
    p.state.position[1]+=.35;
    p.state.velocity=[6,-.6,-7.75];
    p.state.contact=false;
    for(let i=0;i<600;i++)p.step(1/120,{...neutral(),brake:true});
    assert.ok(p.state.touchdownCount>0);
    assert.ok(p.state.airspeed<.1);
    assert.notEqual(p.state.status,'CRASHED');
});

import { fleet, bay, local, world, fixtures, parked } from '../.test-build/world/hangar.js';
test('A-22L clears lintel both ways and stops short of stored aircraft',()=>{
    const obstacles=new BuildingCollisions(buildFootprints(terrain));
    const p=new FlightPhysics(terrain,undefined,obstacles,true);
    p.reset(apron);
    for(const tow of [-1,1]){
        for(let i=0;i<1300;i++)p.step(1/120,{...neutral(),tow});
        assert.equal(p.state.status,'GROUND');
        const [x,,z]=p.state.position;
        assert.ok(tow<0 ? local(x,z).d>4 : local(x,z).d< -7);
    }
    for(const item of [...fixtures,...parked]){
        const {x,z}=world(item.x,item.d);
        assert.ok(obstacles.hits([x,105.5,z],[0,0,0,1],true),JSON.stringify(item));
    }
    p.reset(bay);
    for(let i=0;i<600;i++)p.step(1/120,{...neutral(),power:.32});
    assert.notEqual(p.state.status,'CRASHED');
    assert.ok(local(p.state.position[0],p.state.position[2]).d<0);
});

test('A-22L settles in cruise after rotation and responds to pitch',()=>{
    const p=new FlightPhysics(terrain,undefined,undefined,true);
    for(let i=0;i<7200;i++){
        p.step(1/120,{...neutral(),power:i<1400?1:.65,flaps:i<1400?1:0,pitch:i>700&&i<850?.85:0});
    }
    assert.equal(p.state.status,'AIRBORNE');
    assert.ok(Math.abs(p.state.velocity[1])<.25);
    for(let i=0;i<100;i++)p.step(1/120,{...neutral(),pitch:.5,power:.65});
    assert.ok(p.state.velocity[1]>1);
    for(let i=0;i<180;i++)p.step(1/120,{...neutral(),pitch:-.5,power:.65});
    assert.ok(p.state.velocity[1]<-1);
});

import { readings } from '../.test-build/aircraft/instruments.js';
import { axis, qm } from '../.test-build/physics/math.js';
test('pilot instruments reflect heading, pitch, bank, speed, altitude and climb',()=>{
    const s=new FlightPhysics(terrain,undefined,undefined,true).state;
    s.orientation=qm(axis([0,1,0],-Math.PI/2),qm(axis([1,0,0],.15),axis([0,0,1],-.32)));
    s.velocity=[30,2,0];
    s.airspeed=30;
    s.position[1]=100;
    const v=readings(s);
    assert.ok(Math.abs(v.roll+.32)<1e-6);
    assert.ok(Math.abs(v.pitch-.15)<1e-6);
    assert.equal(Math.round(v.heading),90);
    assert.equal(Math.round(v.knots),58);
    assert.equal(Math.round(v.feet),328);
    assert.equal(Math.round(v.rate),394);
});

test('LEIS fleet keeps individual stands and allows sequential manual extraction',()=>{
    const stands=fleet();
    const obstacles=new BuildingCollisions(buildFootprints(terrain));
    function board(id){
        const sim=new FlightPhysics(terrain,undefined,obstacles,id!=='bush');
        obstacles.parked=Object.entries(stands).filter(([key])=>key!==id).map(([key,spot])=>{
            const parked=new FlightPhysics(terrain,undefined,undefined,key!=='bush');
            parked.reset(spot,true);
            return {...spot,y:parked.state.position[1],bush:key==='bush'};
        });
        sim.reset(stands[id],true);
        assert.equal(obstacles.hits(sim.state.position,sim.state.orientation,sim.noseWheel),false,id);
        return sim;
    }
    function move(sim,steps,controls){
        for(let i=0;i<steps;i++) sim.step(1/120,{...neutral(),...controls});
        assert.notEqual(sim.state.status,'CRASHED');
        const [x,,z]=sim.state.position;
        return local(x,z);
    }
    for(const id of ['gy4','bush']){
        const sim=board(id);
        const pos=move(sim,480,{tow:1});
        assert.ok(pos.d>5);
        assert.equal(sim.state.status,'READY');
    }
    for(const id of ['gt7','gy4','bush']){
        const sim=board(id);
        if(id==='bush'){
            move(sim,500,{tow:1});
            move(sim,100,{brake:true});
            move(sim,472,{brake:true,yaw:-1});
            move(sim,100,{brake:true});
        }
        const pos=move(sim,id==='bush'?2000:2800,{tow:1});
        assert.ok(pos.d< -6,id+' depth '+pos.d);
        const [x,,z]=sim.state.position;
        const [fx,,fz]=rotate(sim.state.orientation,[0,0,-1]);
        stands[id]={x,z,heading:Math.atan2(fx,-fz)};
    }
});
