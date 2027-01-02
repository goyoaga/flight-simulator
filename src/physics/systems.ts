export const switches=['master','pump','lights','nav','strobe'] as const;
export type PanelAction=typeof switches[number] | 'engine';

export function initialSystems(running:boolean){
    return {
        master:running,pump:running,lights:false,nav:false,strobe:false,
        running,starter:0,oil:running?2.6:0,temperature:running?65:20,
        volts:running?13.8:0,elapsed:0
    };
}
export type Systems=ReturnType<typeof initialSystems>;

export function operate(a:Systems,action:PanelAction){
    if(action==='engine'){
        if(a.running || a.starter>0){
            a.running=false;
            a.starter=0;
        }else if(a.master && a.pump) a.starter=1.4;
        return;
    }
    a[action]=!a[action];
    if(!a.master){
        a.starter=0;
        a.running=false;
        a.volts=0;
    }
    if(!a.pump) a.starter=0;
}

// Recreational approximations. The electric pump primes the starter.
// After ignition the mechanical pump supplies the engine.
export function stepSystems(a:Systems,dt:number,power:number,airspeed:number){
    a.elapsed+=dt;
    if(a.starter>0){
        a.starter=Math.max(0,a.starter-dt);
        if(!a.starter) a.running=true;
    }
    const rpm=a.running?800+1900*power:a.starter?260:0;
    const target=a.running?76+30*power-Math.min(14,airspeed*.28):20;
    a.temperature+=(target-a.temperature)*(1-Math.exp(-dt/(a.running?55:155)));
    const pressure=a.running?2.6+1.9*power+(65-a.temperature)*.012:a.starter?.5:0;
    a.oil+=(pressure-a.oil)*(1-Math.exp(-dt*2));
    const load=Number(a.pump)*.12+Number(a.lights)*.22+Number(a.nav)*.08+Number(a.strobe)*.06;
    a.volts=a.master?(a.starter?10.6:a.running?13.9+.3*power:12.6)-load:0;
    return rpm;
}
