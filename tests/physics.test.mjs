import test from 'node:test';import assert from 'node:assert/strict';import {FlightPhysics,neutral,coefficients} from '../.test-build/physics/flight.js';import {ProceduralTerrainProvider} from '../.test-build/world/terrain.js';import {FixedClock} from '../.test-build/core/clock.js';
const terrain=new ProceduralTerrainProvider();const run=(p,c,t)=>{for(let i=0;i<120*t;i++)p.step(1/120,c)};
test('terrain deterministic, runway flat and lake wet',()=>{assert.equal(terrain.height(-1050,650),52);assert.equal(terrain.surface(-1050,650),'runway');assert.equal(terrain.surface(0,-450),'water');assert.equal(terrain.height(1300,400),new ProceduralTerrainProvider().height(1300,400))});
test('idle remains finite and stationary',()=>{const p=new FlightPhysics(terrain);run(p,neutral(),10);assert.ok(p.state.position.every(Number.isFinite));assert.equal(p.state.status,'READY');assert.equal(p.state.airspeed,0)});
test('post-stall lift decreases',()=>assert.ok(coefficients(.8,0).cl<coefficients(.28,0).cl));
test('accelerate and take off with physical forces',()=>{const p=new FlightPhysics(terrain);const c={...neutral(),power:1,flaps:1};run(p,c,5);c.pitch=.55;let airborne=false;for(let i=0;i<120*15;i++){p.step(1/120,c);if(p.state.status==='AIRBORNE'){airborne=true;break}}assert.ok(airborne,JSON.stringify(p.state));assert.ok(p.state.airspeed>10);assert.ok(p.state.position[2]<terrain.runway.z+175)});
test('water contact and restart',()=>{const p=new FlightPhysics(terrain);p.state.position=[0,35,-450];p.state.velocity=[0,-2,0];p.state.contact=false;run(p,neutral(),1);assert.equal(p.state.status,'CRASHED');p.reset();assert.equal(p.state.status,'READY')});
test('fixed clock independent of render frequency',()=>{const sim=fps=>{const p=new FlightPhysics(terrain),clock=new FixedClock();for(let i=0;i<fps*8;i++)clock.advance(1/fps,dt=>p.step(dt,{...neutral(),power:1,pitch:.3}));return p.state.position};assert.deepEqual(sim(30),sim(60))});
test('gentle contact on runway and braking from seeded approach',()=>{const p=new FlightPhysics(terrain);p.state.position=[-1050,53.35,790];p.state.velocity=[0,-.8,-18];p.state.contact=false;p.state.status='AIRBORNE';let landed=false;for(let i=0;i<120*2;i++){p.step(1/120,{...neutral(),brake:true});if(p.state.contact){landed=true;break}}assert.ok(landed);assert.notEqual(p.state.status,'CRASHED');run(p,{...neutral(),brake:true},8);assert.ok(p.state.airspeed<1,JSON.stringify(p.state));});
test('ten resets restore complete physical state',()=>{const p=new FlightPhysics(terrain),initial=structuredClone(p.state);for(let i=0;i<10;i++){run(p,{...neutral(),power:1,pitch:1,flaps:2},2);p.reset();assert.deepEqual(p.state,initial)}});
test('invalid configuration rejected',async()=>{const {validateAircraft,defaults}=await import('../.test-build/physics/config.js');assert.throws(()=>validateAircraft({...defaults,mass:-1}));assert.throws(()=>validateAircraft({...defaults,wind:[0,Infinity,0]}));});
test('saturating commands prevents invalid power and flaps',()=>{const p=new FlightPhysics(terrain);run(p,{pitch:9,roll:9,yaw:-9,power:4,flaps:8,brake:false},1);assert.ok(p.state.power>=0&&p.state.power<=1);assert.equal(p.state.flaps,2);assert.ok(p.state.orientation.every(Number.isFinite));});

test('wheel support follows tail-down and banked attitudes on runway and grass', async()=>{
 const {supportHeight,gear}=await import('../.test-build/physics/gear.js');
 const {axis,rotate,qm}=await import('../.test-build/physics/math.js');
 for(const x of [-1050,-1080]) for(const pitch of [0,.13,.35]) for(const bank of [-.2,0,.2]) {
  const orientation=qm(axis([1,0,0],pitch),axis([0,0,1],bank));
  const pos=[x,0,650]; pos[1]=supportHeight(terrain,pos,orientation).height;
  const axle=rotate(orientation,[1,0,0]);
  for(const g of gear){const off=rotate(orientation,g.center), wx=x+off[0],wz=650+off[2];const extent=g.radius*Math.sqrt(1-axle[1]**2)+g.halfWidth*Math.abs(axle[1]);const h=terrain.height(wx,wz)+(terrain.surface(wx,wz)==='runway'?.04:0); assert.ok(pos[1]+off[1]-extent>=h-1e-8);}
 }
});
test('tail settles after touchdown without sinking on grass', async()=>{
 const {supportHeight,restingPitch}=await import('../.test-build/physics/gear.js');const {axis,rotate}=await import('../.test-build/physics/math.js');
 const p=new FlightPhysics(terrain); p.state.position=[-1080,55,790]; p.state.orientation=axis([1,0,0],.25);p.state.velocity=[0,-1,-15];p.state.contact=false;p.state.status='AIRBORNE';
 for(let i=0;i<120*12;i++){p.step(1/120,{...neutral(),brake:true});assert.notEqual(p.state.status,'CRASHED');assert.ok(p.state.position[1]>=supportHeight(terrain,p.state.position,p.state.orientation).height-1e-7);}
 assert.ok(p.state.contact);assert.ok(Math.abs(Math.asin(rotate(p.state.orientation,[0,0,-1])[1])-restingPitch)<.03);assert.ok(p.state.airspeed<1);
});

test('brake holds on a 15 degree grassy slope facing uphill for 25 seconds',async()=>{
 const {axis,rotate}=await import('../.test-build/physics/math.js');const {supportHeight,restingPitch}=await import('../.test-build/physics/gear.js');
 const grade=Math.PI/12;const slope={...terrain,runway:terrain.runway,lakeLevel:terrain.lakeLevel,height:(x,z)=>52-z*Math.tan(grade),normal:()=>[0,Math.cos(grade),Math.sin(grade)],surface:()=> 'grass'};
 const p=new FlightPhysics(slope);p.state.position=[0,0,0];p.state.orientation=axis([1,0,0],restingPitch+grade);p.state.position[1]=supportHeight(slope,p.state.position,p.state.orientation).height;p.state.velocity=[0,0,0];
 run(p,{...neutral(),brake:true},25);assert.notEqual(p.state.status,'CRASHED');assert.ok(p.state.contact);assert.ok(Math.hypot(...p.state.velocity)<.1);assert.ok(rotate(p.state.orientation,[0,1,0])[1]>.8);
});
test('tree collision shares deterministic rendered placement and stops flight',async()=>{
 const {generateTrees,TreeCollisions}=await import('../.test-build/world/trees.js');const trees=generateTrees(terrain);assert.equal(trees.length,5500);assert.deepEqual(trees,generateTrees(terrain));const t=trees[0];const collisions=new TreeCollisions(trees);const p=new FlightPhysics(terrain,undefined,collisions);
 p.state.position=[t.x,t.y+4*t.s,t.z];p.state.velocity=[0,0,-12];p.state.contact=false;p.state.status='AIRBORNE';p.step(1/120,neutral());assert.equal(p.state.reason,'Impacto con un árbol');assert.equal(p.state.status,'CRASHED');assert.deepEqual(p.state.velocity,[0,0,0]);assert.equal(collisions.hits([t.x,t.y+30,t.z],[0,0,0,1]),false);
});
test('grass and runway have different rolling resistance',()=>{const make=x=>{const p=new FlightPhysics(terrain);p.state.position=[x,53.35,650];p.state.velocity=[0,0,-12];return p};const a=make(-1050),b=make(-1080);run(a,neutral(),2);run(b,neutral(),2);assert.equal(a.state.surface,'runway');assert.equal(b.state.surface,'grass');assert.ok(a.state.airspeed>b.state.airspeed);});
test('touchdown counter persists across physics steps and resets',()=>{const p=new FlightPhysics(terrain);p.state.position=[-1050,54,790];p.state.velocity=[0,-1,-15];p.state.contact=false;p.state.status='AIRBORNE';run(p,neutral(),1);assert.ok(p.state.touchdownCount>=1);assert.ok(p.state.touchdownSpeed>0);p.reset();assert.equal(p.state.touchdownCount,0);});

test('tailwheel steers both ways while rolling and holds heading at rest',()=>{
    for(const yaw of [-1,1]){
        const aircraft=new FlightPhysics(terrain);
        const initialX=aircraft.state.position[0];
        run(aircraft,{...neutral(),yaw},2);
        assert.equal(aircraft.state.angular[1],0);
        run(aircraft,{...neutral(),yaw,power:.35},4);
        assert.ok(yaw*(aircraft.state.position[0]-initialX)>.5);
        assert.equal(aircraft.state.contact,true);
    }
});
