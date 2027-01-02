import * as T from 'three';
import type { FlightState } from '../physics/flight';
import type { TerrainProvider } from '../world/terrain';
export class FlightCamera {
    first = false;
    private ready = false;
    orbit = 0;
    tilt = 0;
    distance = 15;
    constructor(readonly camera: T.PerspectiveCamera, readonly terrain: TerrainProvider, canvas: HTMLCanvasElement) { let drag = false; canvas.addEventListener('pointerdown', e => { drag = true; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointerup', () => drag = false); canvas.addEventListener('pointercancel', () => drag = false); canvas.addEventListener('pointermove', e => { if (drag) {
        this.orbit -= e.movementX * .004;
        this.tilt = T.MathUtils.clamp(this.tilt + e.movementY * .004, -.55, .65);
    } }); canvas.addEventListener('wheel', e => { e.preventDefault(); this.distance = T.MathUtils.clamp(this.distance + e.deltaY * .025, 8, 35); }, { passive: false }); }
    toggle() { this.first = !this.first; this.reset(); }
    reset() { this.ready = false; this.orbit = this.tilt = 0; }
    update(s: FlightState, dt: number) { const p = new T.Vector3(...s.position), q = new T.Quaternion(...s.orientation); const offset = this.first ? new T.Vector3(-.16, .55, .08) : new T.Vector3(Math.sin(this.orbit) * this.distance, 4 + Math.sin(this.tilt) * this.distance, Math.cos(this.orbit) * this.distance); const desired = offset.applyQuaternion(q).add(p); desired.y = Math.max(desired.y, this.terrain.height(desired.x, desired.z) + .6); if (!this.ready || this.first)
        this.camera.position.copy(desired);
    else
        this.camera.position.lerp(desired, 1 - Math.exp(-dt * 5)); this.ready = true; const look = this.first ? new T.Vector3(Math.sin(this.orbit), this.tilt-.17, -Math.cos(this.orbit)).applyQuaternion(q).add(desired) : p.clone().add(new T.Vector3(0, .9, -6).applyQuaternion(q)); this.camera.up.set(0, 1, 0); if (this.first)
        this.camera.up.applyQuaternion(q); this.camera.lookAt(look); }
}
