import { neutral, type Controls } from '../physics/flight';

export class InputManager {
    keys = new Set<string>();
    controls = neutral();
    private held = new Map<string, string>();
    constructor(action: (key: string) => void) {
        const allowed = new Set(['Space','PageUp','PageDown','KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','PowerUp','PowerDown','KeyF','KeyM','KeyC','KeyB','KeyG','Escape','F3']);
        window.addEventListener('keydown', e => {
            if ((e.target as HTMLElement)?.matches('input,select,button,textarea,[contenteditable=true]')) return;
            const code = e.key === '+' || ['Equal','NumpadAdd'].includes(e.code) ? 'PowerUp' :
                e.key === '-' || ['Minus','NumpadSubtract'].includes(e.code) ? 'PowerDown' : e.code;
            if (!allowed.has(code)) return;
            e.preventDefault();
            this.held.set(e.code, code);
            this.keys.add(code);
            if (!e.repeat) action(code);
        });
        window.addEventListener('keyup', e => {
            const code = this.held.get(e.code) ?? e.code;
            this.held.delete(e.code);
            if (![...this.held.values()].includes(code)) this.keys.delete(code);
        });
        window.addEventListener('blur', () => this.clear());
    }
    read(dt: number): Controls {
        const k = (s: string) => Number(this.keys.has(s));
        const c = this.controls;
        c.tow = k('KeyG') - k('KeyB');
        c.pitch = k('KeyS') - k('KeyW');
        c.roll = k('KeyD') - k('KeyA');
        c.yaw = k('KeyE') - k('KeyQ');
        c.power = Math.max(0, Math.min(1, c.power + dt * .35 * (Math.max(k('PowerUp'), k('PageUp')) - Math.max(k('PowerDown'), k('PageDown')))));
        c.brake = !!k('Space');
        return c;
    }
    clear() { this.keys.clear(); this.held.clear(); }
    reset() { this.clear(); this.controls = neutral(); }
}
