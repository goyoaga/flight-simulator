import type { FlightState } from '../physics/flight.js';
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function soundTargets(s: FlightState, paused: boolean, motor: number, ambient: number) {
    const rpm = Math.max(0, s.rpm), power = clamp(s.power);
    const active = !paused && s.status !== 'CRASHED';
    const gain = active ? 1 : 0;
    const grass = s.surface === 'grass', rock = s.surface === 'rock';
    return { rollHz: grass ? 340 : rock ? 580 : 190, firingHz: Math.max(1, rpm / 30), propHz: Math.max(1, rpm / 30),
        engine: gain * Number(rpm>0) * clamp(motor) * (.045 + .075 * power),
        prop: gain * Number(rpm>0) * clamp(motor) * (.012 + .035 * power),
        wind: 0 // Wind muted by design following pilot feedback.
        ,
        roll: gain * clamp(ambient) * (s.contact ? clamp(Math.hypot(s.velocity[0], s.velocity[2]) / 12) * (grass ? .65 : rock ? .75 : .40) : 0),
        stall: gain * clamp(ambient) * (s.stall ? .045 : 0) };
}
