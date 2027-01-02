import { initialSystems, operate, stepSystems, type PanelAction, type Systems } from './systems.js';
import a22 from './a22.json' with {type:'json'};
import { gear, noseGear } from './gear.js';
import { halfSpan } from './dimensions.js';
import { add, mul, dot, cross, len, unit, clamp, qm, rotate, axis, normalizeQ, type V, type Q } from './math.js';
import { restingPitch, supportHeight } from './gear.js';
interface Obstacles {
    readonly reason?:string;
    readonly stopOnContact?:boolean;
    hits(position:V,orientation:Q,noseWheel?:boolean):boolean;
}
export interface Spawn { x:number; z:number; heading:number }
import type { Surface, TerrainProvider } from '../world/terrain.js';
export interface Controls {
    tow?: number;
    pitch: number;
    roll: number;
    yaw: number;
    power: number;
    brake: boolean;
    flaps: number;
}
export const neutral = (): Controls => ({ pitch: 0, roll: 0, yaw: 0, power: 0, brake: false, flaps: 0 });
export interface FlightState {
    systems: Systems;
    position: V;
    velocity: V;
    orientation: Q;
    angular: V;
    power: number;
    rpm: number;
    flaps: number;
    brake: boolean;
    status: 'READY' | 'GROUND' | 'AIRBORNE' | 'CRASHED';
    airspeed: number;
    aoa: number;
    stall: boolean;
    contact: boolean;
    reason: string;
    surface: Surface;
    touchdownCount: number;
    touchdownSpeed: number;
}
import { defaults, type AircraftParameters } from './config.js';
export { defaults, type AircraftParameters };
export function coefficients(aoa: number, flaps: number) { const a = aoa + 0.035 * flaps; const critical = .28; const magnitude = Math.abs(a); const attached = clamp(.24 + 4.8 * a, -1.15, 1.65); const blend = clamp((magnitude - critical) / .48, 0, 1); const cl = attached * (1 - blend) + .45 * Math.sin(2 * a) * blend; return { cl, cd: .036 + .065 * cl * cl + .16 * blend + .034 * flaps }; }
export class FlightPhysics {
    state: FlightState;
    constructor(readonly terrain: TerrainProvider, readonly p: AircraftParameters = defaults, readonly obstacles?: Obstacles, readonly noseWheel=false) {
        if(noseWheel) this.p={...p,mass:a22.mass,wingArea:a22.wingArea};
        this.state=this.initial();
    }
    private get wheels(){return this.noseWheel ? noseGear : gear;}
    private get rest(){return this.noseWheel ? 0 : restingPitch;}
    private initial(spawn?:Spawn): FlightState {
        const r = this.terrain.runway, heading = spawn?.heading ?? r.heading ?? 0;
        const pitch = axis([1,0,0], this.rest);
        const orientation = heading ? qm(axis([0,1,0], -heading), pitch) : pitch;
        const fromCenter = r.length / 2 - 18;
        const position: V = spawn ? [spawn.x,0,spawn.z] : [r.x - Math.sin(heading)*fromCenter, 0, r.z + Math.cos(heading)*fromCenter];
        position[1] = supportHeight(this.terrain, position, orientation, this.p.clearance,this.wheels).height;
        return { systems:initialSystems(true), position, velocity: [0, 0, 0], orientation, angular: [0, 0, 0], power: 0, rpm: 800, flaps: 0, brake: false, status: 'READY', airspeed: 0, aoa: 0, stall: false, contact: true, reason: '', surface: spawn ? this.terrain.surface(spawn.x,spawn.z) : 'runway', touchdownCount: 0, touchdownSpeed: 0 };
    }
    reset(spawn?:Spawn,cold=false) {
        this.state=this.initial(spawn);
        if(cold){
            this.state.systems=initialSystems(false);
            this.state.rpm=0;
        }
    }
    switchPanel(action:PanelAction){
        const s=this.state;
        if(s.status==='CRASHED') return;
        operate(s.systems,action);
        if(!s.systems.running) s.power=0;
        s.rpm=stepSystems(s.systems,0,s.power,s.airspeed);
    }
    step(dt: number, input: Controls) {
        const s = this.state, p = this.p;
        if (s.status === 'CRASHED')
            return;
        const previousOrientation=s.orientation;
        const previousPosition: V = [...s.position];
        const c = { pitch: clamp(input.pitch, -1, 1), roll: clamp(input.roll, -1, 1), yaw: clamp(input.yaw, -1, 1), power: clamp(input.power, 0, 1), brake: input.brake, flaps: clamp(input.flaps, 0, 2) };
        if(!s.systems.running) c.power=0;
        s.power += (c.power - s.power) * Math.min(1, dt * 2);
        s.rpm=stepSystems(s.systems,dt,s.power,s.airspeed);
        s.flaps = c.flaps;
        s.brake = c.brake;
        const f = rotate(s.orientation, [0, 0, -1]), up = rotate(s.orientation, [0, 1, 0]), right = rotate(s.orientation, [1, 0, 0]);
        const air = add(s.velocity, mul(p.wind, -1));
        const speed = len(air);
        const aoa = speed > .5 ? Math.atan2(-dot(air, up), Math.max(.1, dot(air, f))) : 0;
        const { cl, cd } = coefficients(aoa, s.flaps);
        const pressure = .5 * p.density * speed * speed;
        const airflow = unit(air);
        const lift = unit(cross(right, airflow));
        // Simulated propeller thrust falls as forward speed rises.
        const thrust=this.noseWheel ? p.thrust / (1 + Math.max(0,speed-31)*.085) : p.thrust;
        let force = add(add(mul(f, thrust * s.power), [0, -p.mass * p.gravity, 0]), add(mul(lift, pressure * p.wingArea * cl), mul(airflow, -pressure * p.wingArea * cd)));
        force = add(force, mul(right, -dot(air, right) * Math.max(20, speed * 8)));
        const authority = clamp(speed / 23, 0, 1.4);
        const bank = right[1];
        const target: V = [c.pitch * .68 * authority - aoa * .9 * authority, -c.yaw * .45 * authority + bank * .35 * authority, -c.roll * .85 * authority - bank * .25];
        if(this.noseWheel && !s.contact){
            const trim=clamp((p.mass*p.gravity/(Math.max(1,pressure)*p.wingArea)-.24)/4.8-.035*c.flaps,-.12,.15);
            const path=Math.atan2(air[1],Math.hypot(air[0],air[2]));
            target[0]=authority*(.62*c.pitch+1.6*(trim-aoa)-.65*(path+.085*Math.max(0,1-s.power/.3)));
        }
        if (s.contact) {
            const rollingSpeed = dot(s.velocity, f);
            const wheelbase = this.noseWheel ? a22.wheelbase : 3.85;
            target[1] = -clamp(rollingSpeed * Math.tan(c.yaw * Math.PI / 6) / wheelbase, -.65, .65);
            // Manual handling with the tail lifted and the main wheels braked.
            if(!this.noseWheel && c.brake && !s.systems.running && speed<.15)
                target[1]=-c.yaw*.4;
            target[2] = 0;
            target[0] = clamp(target[0], -.15, .32);
            // As speed decays, the tail settles rather than retaining the airborne attitude.
            const pitch = Math.asin(clamp(f[1], -1, 1));
            const groundNormal = this.terrain.normal(s.position[0],s.position[2]);
            const grade = Math.atan2(-dot(groundNormal,[f[0],0,f[2]]),groundNormal[1]);
            const desiredPitch = clamp(this.rest+grade,-.40,.48);
            const settle = 1 - clamp(speed / 18, 0, 1);
            target[0] = target[0] * (1-settle) + clamp((desiredPitch-pitch)*3, -.3,.3)*settle;
            const desiredBank = clamp(-dot(groundNormal,[right[0],0,right[2]]) / Math.max(.3,groundNormal[1]),-.4,.4);
            target[2] = clamp((desiredBank-bank)*2, -.6,.6);
            // Avoid integrating pitch indefinitely when rolling backwards or stopped.
            if(pitch > desiredPitch+.26) target[0]=Math.min(target[0],-.15);
            if(pitch < desiredPitch-.32) target[0]=Math.max(target[0],.15);
        }
        s.angular = add(s.angular, mul(add(target, mul(s.angular, -1)), Math.min(1, dt * 3)));
        const omega = len(s.angular);
        if (omega > 1e-8)
            s.orientation = normalizeQ(qm(s.orientation, axis(unit(s.angular), omega * dt)));
        if (s.contact) {
            const normal = this.terrain.normal(s.position[0], s.position[2]);
            const load = Math.max(0, -dot(force, normal));
            force = add(force, mul(normal, load));
            const tangent = add(s.velocity,mul(normal,-dot(s.velocity,normal)));
            const hs=len(tangent);
            const surface=this.terrain.surface(s.position[0],s.position[2]);
            const rolling=surface==='runway'?.025:surface==='grass'?.065:.12;
            const grip=c.brake?(surface==='runway'?.75:surface==='grass'?.62:.48):rolling;
            const tangentialForce=add(force,mul(normal,-dot(force,normal)));
            // Static brake holds on slopes within available grip. Dynamic friction never overshoots zero.
            const stopForce=add(mul(tangent,-p.mass/dt),mul(tangentialForce,-1));
            const friction=mul(unit(stopForce),Math.min(len(stopForce),load*grip));
            force=add(force,friction);
            const lateral=unit(add(right,mul(normal,-dot(right,normal))));
            if(hs>.05) force=add(force,mul(lateral,-dot(tangent,lateral)*p.mass*3));
        }
        // Manual ground handling at idle, limited to walking speed.
        if(s.contact && input.tow && !c.brake && c.power===0 && s.power<.02 && len(s.velocity)<1.6){
            const normal=this.terrain.normal(s.position[0],s.position[2]);
            const direction=unit(add(f,mul(normal,-dot(f,normal))));
            const desired=mul(direction,clamp(input.tow,-1,1)*1.15);
            force=mul(add(desired,mul(s.velocity,-1)),p.mass*4);
        }
        const was = s.contact;
        s.velocity = add(s.velocity, mul(force, dt / p.mass));
        s.position = add(s.position, mul(s.velocity, dt));
        const support = supportHeight(this.terrain, s.position, s.orientation, p.clearance,this.wheels);
        const ground = support.height;
        // Follow changes in support height during ground rotation/rolling without
        // converting them into a fictitious airborne jump.
        if (was) {
            // Ground height follows actual terrain displacement, not the vertical component
            // of tangent velocity a second time. Release only with upward net force.
            const normal=this.terrain.normal(previousPosition[0],previousPosition[2]);
            const separating=dot(force,normal)>p.mass*.15 && dot(s.velocity,normal)>0;
            if(!separating){s.position[1]=ground; const n=this.terrain.normal(s.position[0],s.position[2]); s.velocity=add(s.velocity,mul(n,-dot(s.velocity,n)));}
        }
        const y = s.position[1];
        s.contact = y <= ground + .015;
        if (s.contact) {
            const impact = -s.velocity[1];
            if (support.water || (!was && impact > 5) || Math.abs(rotate(s.orientation, [1, 0, 0])[1]) > .65 || rotate(s.orientation, [0, 1, 0])[1] < .65 || Math.abs(rotate(s.orientation,[0,0,-1])[1])>.72) {
                s.status = 'CRASHED';
                s.reason = support.water ? 'Contacto con el agua' : 'Impacto fuerte';
            }
            else {
                s.position[1] = ground;
                s.surface=this.terrain.surface(s.position[0],s.position[2]);
                if(!was){s.touchdownCount++;s.touchdownSpeed=Math.max(.15,impact);}
                s.velocity[1] = !was && impact > 2 ? impact * .16 : Math.max(0, s.velocity[1]);
                s.status = s.power > .02 || len(s.velocity) > .1 ? 'GROUND' : 'READY';
                if (!was)
                    s.angular = mul(s.angular, .4);
            }
        }
        else {
            s.status = 'AIRBORNE';
        }
        // Detect body/wing ground strikes even when the wheels cannot support the attitude.
        if(s.status!=='CRASHED') for(const local of [[0,-.55,this.noseWheel?-1.75:-2.3],[0,this.noseWheel?.04:-.25,this.noseWheel?4.1:3.8],[-halfSpan,.85,0],[halfSpan,.85,0]] as V[]){
            const o=rotate(s.orientation,local), x=s.position[0]+o[0],z=s.position[2]+o[2];
            if(s.position[1]+o[1]<this.terrain.height(x,z)-.06){s.status='CRASHED';s.reason='Impacto de fuselaje o ala con el terreno';break;}
        }
        if(s.status!=='CRASHED'&&this.obstacles?.hits(s.position,s.orientation,this.noseWheel)){
            if(was && s.contact && speed<1.6 && s.power<.02 && this.obstacles.stopOnContact){
                s.position=previousPosition;
                s.orientation=previousOrientation;
                s.velocity=[0,0,0];
                s.angular=[0,0,0];
                s.status='READY';
            }else{
                s.status='CRASHED';
                s.reason=this.obstacles.reason ?? 'Impacto con un árbol';
            }
        }
        if(s.status==='CRASHED'){s.velocity=[0,0,0];s.angular=[0,0,0];}
        s.airspeed = len(add(s.velocity, mul(p.wind, -1)));
        s.aoa = aoa;
        s.stall = !s.contact && Math.abs(aoa) > .28;
    }
}
